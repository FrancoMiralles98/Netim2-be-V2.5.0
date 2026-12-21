import { stubMissionRewardDelivery } from '../misiones/testing/mission-reward-delivery.stub';
import { BadRequestException } from '@nestjs/common';
import type { Connection } from 'mongoose';
import { IdItem, IdMissionsList, type MissionAction, type MissionDefinition } from 'netim2-shared';
import { GENERAL_CHARACTER } from '../character/const/general-character.const';
import { CharacterMapper } from '../character/mapper/character-mapper';
import { CharacterRepository } from '../character/repository/character-repository';
import { ESPADA_LIST } from '../item/const/equip/weapons/espada-list.const';
import { MISSIONS_BY_ID } from '../misiones/const';
import { MissionProgressService } from '../misiones/services/mission-progress.service';
import { ForgeActionsService } from './herrero/servicios/forge-actions.service';
import { ForgeOrchestratorService } from './herrero/servicios/forge-orchestrator.service';
import { EnchantActionsService } from './encantador/servicios/enchant-actions.service';
import { EnchantOrchestratorService } from './encantador/servicios/enchant-orchestrator.service';
import { ShopActionsService } from './tiendas/servicios/shop-actions.service';
import { ShopCatalogService } from './tiendas/servicios/shop-catalog.service';
import { ShopOrchestratorService } from './tiendas/servicios/shop-orchestrator.service';

describe('Progreso confirmado por los NPC', () => {
    const id = IdMissionsList.NOMBRE_TUTORIAL_1;
    const mapper = new CharacterMapper();
    const progress = new MissionProgressService();
    let source: typeof GENERAL_CHARACTER;
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const session = { withTransaction: async <T>(action: () => Promise<T>) => action(), endSession: jest.fn() };
    const connection = { startSession: async () => session } as unknown as Connection;
    const equipment = { ...structuredClone(ESPADA_LIST[0]), id: 'sword', position: { row: 0, col: 0 } };

    function track(action: MissionAction) {
        const definition: MissionDefinition = { id, name: 'Prueba', description: '', category: 'tutorial', owner: 'capitan',
            rewards: [], steps: [{ id: 1, objectives: [{ id: 1, type: 'action',
                action: { ...action, shortDescription: 'Texto visible, no un filtro del evento' }, quantity: 10 }] }] };
        jest.spyOn(MISSIONS_BY_ID, 'get').mockReturnValue(definition);
        source.mission_option = { idMissionsDone: [], missionsInProgress: [{ missionId: id,
            attemptId: 'attempt', startedAt: new Date(), objectivesProgress: [] }] };
    }

    function expectCount(count: number) {
        const [, changes, savedSession] = repository.updateCharacterById.mock.calls[0];
        expect(savedSession).toBe(session);
        expect(changes.mission_option?.missionsInProgress[0].objectivesProgress ?? [])
            .toEqual(count ? [{ objectiveId: 1, count }] : []);
    }

    beforeEach(() => {
        jest.clearAllMocks();
        source = structuredClone(GENERAL_CHARACTER);
        source.inventario = [structuredClone(equipment)];
        repository.getCharacterById.mockImplementation(async () => ({ ...structuredClone(source), user_owner: 'owner' }));
    });
    afterEach(() => jest.restoreAllMocks());

    it.each(['success', 'durability_loss', 'destroyed'] as const)('herrero cuenta únicamente mejoras exitosas: %s', async outcome => {
        track({ event: 'equipment_upgraded', itemId: IdItem.ESPADA });
        const result = { changes: { inventario: outcome === 'destroyed' ? [] : [equipment], yang: 0 },
            response: { outcome, item: outcome === 'destroyed' ? undefined : equipment } };
        const actions = { upgradeItem: jest.fn(() => result) };
        const service = new ForgeOrchestratorService(actions as unknown as ForgeActionsService,
            repository as unknown as CharacterRepository, mapper, connection, progress, stubMissionRewardDelivery());
        await service.upgradeItem('character', 'owner', { itemId: 'sword' });
        expectCount(outcome === 'success' ? 1 : 0);
    });

    it.each([
        ['addExplicitBonus', 'add_explicit', 'equipment_bonus_added'],
        ['addFifthBonus', 'add_fifth', 'equipment_bonus_added'],
        ['addBonus6_7', 'add_6_7', 'equipment_bonus_added'],
        ['changeExplicitBonuses', 'change_explicit', 'equipment_bonus_changed'],
        ['changeBonuses6_7', 'change_6_7', 'equipment_bonus_changed'],
        ['changeRandomImplicitBonuses', 'change_random_implicit', 'equipment_bonus_changed'],
    ] as const)('encantador registra %s y conserva el inventario en la misma escritura', async (method, operation, event) => {
        track({ event, itemId: IdItem.ESPADA });
        const result = { changes: { inventario: [equipment] }, response: { operation, outcome: 'success', item: equipment } };
        const actions = { [method]: jest.fn(() => result) };
        const service = new EnchantOrchestratorService(actions as unknown as EnchantActionsService,
            repository as unknown as CharacterRepository, mapper, connection, progress, stubMissionRewardDelivery());
        await service[method]('character', 'owner', { itemId: 'sword' });
        expectCount(1);
        expect(repository.updateCharacterById.mock.calls[0][1].inventario).toEqual([equipment]);
    });

    it('un intento fallido de añadir bonus no suma progreso', async () => {
        track({ event: 'equipment_bonus_added' });
        const actions = { addExplicitBonus: () => ({ changes: { inventario: [equipment] },
            response: { operation: 'add_explicit', outcome: 'failed', item: equipment } }) };
        const service = new EnchantOrchestratorService(actions as unknown as EnchantActionsService,
            repository as unknown as CharacterRepository, mapper, connection, progress, stubMissionRewardDelivery());
        await service.addExplicitBonus('character', 'owner', { itemId: 'sword' });
        expectCount(0);
    });

    it('la compra suma unidades y respeta el filtro de idItem', async () => {
        track({ event: 'item_purchased', idItem: IdItem.ESPADA });
        const actions = { buyItem: () => ({ changes: { inventario: [equipment], yang: 10 },
            response: { idItem: IdItem.ESPADA, quantity: 3 } }) };
        const service = new ShopOrchestratorService({} as ShopCatalogService, actions as unknown as ShopActionsService,
            repository as unknown as CharacterRepository, mapper, connection, progress, stubMissionRewardDelivery());
        await service.buyItem('character', 'owner', 'general', { idItem: IdItem.ESPADA, quantity: 3 });
        expectCount(3);
    });

    it('una compra rechazada no guarda progreso ni inventario', async () => {
        track({ event: 'item_purchased' });
        const actions = { buyItem: () => { throw new BadRequestException('Sin fondos'); } };
        const service = new ShopOrchestratorService({} as ShopCatalogService, actions as unknown as ShopActionsService,
            repository as unknown as CharacterRepository, mapper, connection, progress, stubMissionRewardDelivery());
        await expect(service.buyItem('character', 'owner', 'general', { idItem: IdItem.ESPADA }))
            .rejects.toThrow('Sin fondos');
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });
});
