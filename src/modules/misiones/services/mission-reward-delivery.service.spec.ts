import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { IdItem, IdMissionsList, IdMob, type CharacterPersistence, type MissionDefinition } from 'netim2-shared';
import { BadRequestException } from '@nestjs/common';
import { LimitBonusService } from '../../bonus/services/limit-bonus.service';
import { GENERAL_CHARACTER } from '../../character/const/general-character.const';
import { ATTRIBUTE_BASE_BY_RACE } from '../../character/const/statsProgress/attribute-base-by-race.const';
import { CharacterMapper } from '../../character/mapper/character-mapper';
import { CharacterRepository } from '../../character/repository/character-repository';
import { CharacterBuffService } from '../../character/services/item-use/character-buff.service';
import { CharacterEquipOrchestratorService } from '../../character/services/equip/character-equip-orchestrator.service';
import { CharacterEquipService } from '../../character/services/equip/character-equip.service';
import { CharacterHistorialOrchestratorService } from '../../character/services/historial/character-historial-orchestrator.service';
import { CharacterHistorialService } from '../../character/services/historial/character-historial.service';
import { HistorialService } from '../../historial/historial.service';
import { UpdateStatsService } from '../../character/services/stats/update-stats.service';
import { CharacterLevelScalingService } from '../../character/services/stats/calculator/character-level-scaling.service';
import { CharacterAttributesService } from '../../character/services/stats/calculator/character-attributes.service';
import { EquipStatsCalculatorService } from '../../character/services/stats/calculator/equip-stats-calculator.service';
import { BuffStatsCalculatorService } from '../../character/services/stats/calculator/buff-stats-calculator.service';
import { ITEM_LIST } from '../../item/const/items.const';
import { ItemModule } from '../../item/item.module';
import { ItemService } from '../../item/item.service';
import { MobService } from '../../mob/mob.service';
import { MISSIONS_BY_ID } from '../const';
import { MisionesService } from '../misiones.service';
import { MissionCatalogService } from './mission-catalog.service';
import { MissionOrchestratorService } from './mission-orchestrator.service';
import { MissionProgressService } from './mission-progress.service';
import { MissionRewardService } from './mission-reward.service';
import { MissionRewardDeliveryService } from './mission-reward-delivery.service';
import { OrfebreOrchestratorService } from '../../npc/orfebre/servicios/orfebre-orchestrator.service';
import { OrfebreActionsService } from '../../npc/orfebre/servicios/orfebre-actions.service';

describe('Recompensas de aceptación, pasos y equipo por raza', () => {
    let module: TestingModule;
    let delivery: MissionRewardDeliveryService;
    let rewards: MissionRewardService;
    let progress: MissionProgressService;
    let orchestrator: MissionOrchestratorService;
    let stored: CharacterPersistence;
    let definition: MissionDefinition;
    const id = IdMissionsList.NOMBRE_TUTORIAL_1;
    const now = new Date('2026-12-19T12:00:00Z');
    const session = { withTransaction: async <T>(fn: () => Promise<T>) => fn(), endSession: jest.fn() };
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const equips = { equipItem: jest.fn() };
    const orfebreActions = { insertStone: jest.fn() };
    const histories = { prepareRewards: jest.fn(), confirmRewards: jest.fn(async () => ({})) };

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule], providers: [
            MissionRewardDeliveryService, MissionRewardService, MissionProgressService, MissionCatalogService,
            MissionOrchestratorService, MisionesService, CharacterMapper, CharacterBuffService,
            CharacterHistorialOrchestratorService, CharacterHistorialService,
            { provide: HistorialService, useValue: histories },
            CharacterEquipOrchestratorService, UpdateStatsService, CharacterLevelScalingService, CharacterAttributesService,
            OrfebreOrchestratorService,
            { provide: OrfebreActionsService, useValue: orfebreActions },
            EquipStatsCalculatorService, BuffStatsCalculatorService, LimitBonusService,
            { provide: MobService, useValue: { getMobsByIdMobs: async () => [] } },
            { provide: CharacterEquipService, useValue: equips },
            { provide: CharacterRepository, useValue: repository },
            { provide: getConnectionToken(), useValue: { startSession: async () => session } },
        ] }).compile();
        delivery = module.get(MissionRewardDeliveryService);
        rewards = module.get(MissionRewardService);
        progress = module.get(MissionProgressService);
        orchestrator = module.get(MissionOrchestratorService);
    });
    afterAll(async () => { await module.close(); });
    afterEach(() => jest.restoreAllMocks());
    beforeEach(() => {
        jest.clearAllMocks();
        stored = structuredClone(GENERAL_CHARACTER);
        stored.raza = 'guerrero';
        for (const key of ['STR', 'DEX', 'VIT', 'INT'] as const) stored.atributos[key].lvPoints = ATTRIBUTE_BASE_BY_RACE.guerrero[key];
        definition = { id, name: 'Entrega', description: '', owner: 'capitan', category: 'tutorial', rewards: [],
            steps: [{ id: 1, objectives: [{ id: 1, type: 'action', action: { event: 'item_equipped' }, quantity: 1 }] }] };
        const originalGet = MISSIONS_BY_ID.get.bind(MISSIONS_BY_ID);
        jest.spyOn(MISSIONS_BY_ID, 'get').mockImplementation(key => key === id ? definition : originalGet(key));
        repository.getCharacterById.mockImplementation(async () => ({ ...structuredClone(stored), user_owner: 'owner' }));
        repository.updateCharacterById.mockImplementation(async (_id, changes) => { stored = { ...stored, ...structuredClone(changes) }; });
    });

    function start() {
        return module.get(MisionesService).accept(stored, id, now);
    }

    it('entrega recompensas al aceptar, devuelve los cambios y no permite aceptar dos veces', async () => {
        definition.acceptRewards = [{ type: 'yang', amount: 25 }, { type: 'item', itemId: IdItem.POCION_ROJA_P,
            rewardOptions: { type: 'generic_utility', cantidad: 3 } }];
        const initialYang = stored.yang;
        const result = await orchestrator.accept('character', 'owner', { missionId: id });
        expect(stored.yang).toBe(initialYang + 25);
        expect(stored.inventario[0]).toMatchObject({ idItem: IdItem.POCION_ROJA_P, cantidad: 3 });
        expect(result.mission.progress?.rewardDelivery?.acceptRewardsGranted).toBe(true);
        expect(result.missionUpdates?.changes).toMatchObject({ yang: initialYang + 25, inventario: stored.inventario });
        await expect(orchestrator.accept('character', 'owner', { missionId: id })).rejects.toThrow('no está disponible');
        expect(repository.updateCharacterById).toHaveBeenCalledTimes(1);
        expect(delivery.settle(stored).updates).toBeUndefined();
    });

    it.each(['guerrero', 'ninja', 'sura', 'chaman'] as const)('selecciona todas las armas compatibles de %s y respeta el momento de entrega', race => {
        stored.raza = race;
        definition.raceEquipmentReward = [{ equipmentType: 'arma', lvReq: 1, grantOn: 'accept',
            rewardOptions: { type: 'equip', superficial: { upgradeLv: 3, slot: 2 } } }];
        const matches = ITEM_LIST.filter(item => item.type === 'equip' && item.sub_type_equip === 'arma' &&
            item.lvReq === 1 && item.restricted.includes(race));
        expect(matches.length).toBeGreaterThan(0);
        expect(rewards.raceEquipmentRewards(definition, race, 'claim')).toEqual([]);
        const result = delivery.settle(start(), now).character;
        expect(result.inventario.map(item => item.idItem)).toEqual(matches.map(item => item.idItem));
        expect(result.inventario.every(item => item.type === 'equip' && item.upgradeLv === 3 &&
            item.slot === 2 && item.rarity === 'Comun' && item.weight === 0 && item.price > 0)).toBe(true);
    });

    it.each(['armadura', 'casco'] as const)('también resuelve %s por raza y nivel', equipmentType => {
        definition.raceEquipmentReward = [{ equipmentType, lvReq: 1, grantOn: 'claim' }];
        const expected = ITEM_LIST.filter(item => item.type === 'equip' && item.sub_type_equip === equipmentType &&
            item.lvReq === 1 && item.restricted.includes(stored.raza));
        expect(rewards.raceEquipmentRewards(definition, stored.raza, 'claim').map(reward => reward.type === 'item' && reward.itemId))
            .toEqual(expected.map(item => item.idItem));
    });

    it('enriquece recompensas iniciales, de pasos y equipo por raza para el NPC y el diario', async () => {
        definition.acceptRewards = [{ type: 'item', itemId: IdItem.POCION_ROJA_P }];
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'item', itemId: IdItem.ESPADA }] }];
        definition.raceEquipmentReward = [{ equipmentType: 'arma', lvReq: 1, grantOn: 'accept' }];
        const detail = await module.get(MissionCatalogService).describe(definition, stored, now);
        expect(detail?.acceptRewards?.[0]).toMatchObject({ item: { idItem: IdItem.POCION_ROJA_P, name: expect.any(String) } });
        expect(detail?.steps[0].rewards?.[0]).toMatchObject({ item: { idItem: IdItem.ESPADA, rarity: 'Comun' } });
        expect(detail?.resolvedRaceEquipmentRewards?.[0].rewards.length).toBeGreaterThan(0);
    });

    it('encadena recompensas y objetivos nuevos sin repetir el evento que completó el primer paso', () => {
        definition.sequentialSteps = true;
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'action', action: { event: 'item_equipped' }, quantity: 1 }],
            rewards: [{ type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 3 } }] },
        { id: 2, objectives: [{ id: 2, type: 'collect', mode: 'obtained', itemId: IdItem.POCION_ROJA_P, quantity: 3 }],
            rewards: [{ type: 'yang', amount: 50 }] },
        { id: 3, objectives: [{ id: 3, type: 'action', action: { event: 'item_equipped' }, quantity: 1 }] }];
        const character = start();
        character.mission_option = progress.register(character, [{ type: 'action', action: { event: 'item_equipped' } }], now)!;
        const result = delivery.settle(character, now);
        expect(result.character.yang).toBe(character.yang + 50);
        expect(result.character.mission_option.missionsInProgress[0]).toMatchObject({ activeStepId: 3,
            objectivesProgress: [{ objectiveId: 1, count: 1 }, { objectiveId: 2, count: 3 }],
            rewardDelivery: { rewardedStepIds: [1, 2] } });
        expect(result.character.mission_option.missionsInProgress[0].completedAt).toBeUndefined();
        expect(delivery.settle(result.character, now).character).toEqual(result.character);
    });

    it('entrega pasos independientes una vez y recalcula niveles y estadísticas cuando hay EXP', () => {
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'hunt', target: { mobIds: [IdMob.PERRO_SALVAJE] }, quantity: 1 }],
            rewards: [{ type: 'exp', amount: stored.exp_next_lv }] },
        { id: 2, objectives: [{ id: 2, type: 'action', action: { event: 'item_equipped' }, quantity: 1 }], rewards: [{ type: 'yang', amount: 10 }] }];
        const character = start();
        character.mission_option = progress.register(character, [{ type: 'hunt', mobId: IdMob.PERRO_SALVAJE, quantity: 1 },
            { type: 'action', action: { event: 'item_equipped' } }], now)!;
        const result = delivery.settle(character, now);
        expect(result.character.lv).toBe(character.lv + 1);
        expect(result.character.stats.general.hp.max).toBeGreaterThan(0);
        expect(result.character.mission_option.missionsInProgress[0].rewardDelivery?.rewardedStepIds).toEqual([1, 2]);
        expect(delivery.settle(result.character, now).character).toEqual(result.character);
    });

    it('la acción de equiparse confirma su recompensa de paso en la misma transacción', async () => {
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'yang', amount: 30 }] }];
        stored = start();
        const equipment = module.get(ItemService).getCoreItemInfoByIdItem(IdItem.ESPADA);
        if (equipment.type !== 'equip') throw new Error('Equipo inválido');
        const updated = structuredClone(stored);
        const initialYang = stored.yang;
        updated.equipo_1 = [Object.assign(equipment, { id: 'equipped' })];
        equips.equipItem.mockReturnValue({ character: updated, newItems: [] });
        const response = await module.get(CharacterEquipOrchestratorService).equipItem('character', 'owner', 'equipped');
        expect(stored.yang).toBe(initialYang + 30);
        expect(stored.mission_option.missionsInProgress[0].rewardDelivery?.rewardedStepIds).toEqual([1]);
        expect(repository.updateCharacterById).toHaveBeenCalledTimes(1);
        expect(repository.updateCharacterById.mock.calls[0][2]).toBe(session);
        expect(response).toHaveProperty('missionUpdates.changes.yang', stored.yang);
    });

    it('reclama las recompensas finales y por raza sin repetir las de aceptación o pasos', async () => {
        definition.acceptRewards = [{ type: 'yang', amount: 5 }];
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'yang', amount: 7 }] }];
        definition.rewards = [{ type: 'yang', amount: 11 }];
        definition.raceEquipmentReward = [{ equipmentType: 'arma', lvReq: 1, grantOn: 'claim' }];
        const initial = stored.yang;
        await orchestrator.accept('character', 'owner', { missionId: id });
        stored.mission_option = progress.register(stored, [{ type: 'action', action: { event: 'item_equipped' } }])!;
        const attemptId = stored.mission_option.missionsInProgress[0].attemptId;
        await orchestrator.claim('character', 'owner', { missionId: id, attemptId });
        expect(stored.yang).toBe(initial + 5 + 7 + 11);
        expect(stored.inventario.length).toBeGreaterThan(0);
        const previous = structuredClone(stored);
        await expect(orchestrator.claim('character', 'owner', { missionId: id, attemptId })).rejects.toThrow();
        expect(stored).toEqual(previous);
    });

    it('recoger un drop del historial completa recolección y entrega el paso en la misma escritura', async () => {
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'collect', mode: 'obtained',
            itemId: IdItem.POCION_ROJA_P, quantity: 1 }], rewards: [{ type: 'yang', amount: 13 }] }];
        stored = start();
        const initialYang = stored.yang;
        histories.prepareRewards.mockResolvedValue({ rewards: [{ item: module.get(ItemService).getCoreItemInfoByIdItem(IdItem.POCION_ROJA_P) }] });
        await module.get(CharacterHistorialOrchestratorService).claimRewards('character', 'owner', { historialId: 'history', rewardIds: ['reward'] });
        expect(stored.yang).toBe(initialYang + 13);
        expect(stored.mission_option.missionsInProgress[0].rewardDelivery?.rewardedStepIds).toEqual([1]);
        expect(repository.updateCharacterById).toHaveBeenCalledTimes(1);
        expect(repository.updateCharacterById.mock.calls[0][2]).toBe(session);
    });

    it('rechaza equipos sin candidatos y configuraciones con niveles inválidos', () => {
        definition.raceEquipmentReward = [{ equipmentType: 'arma', lvReq: 999, grantOn: 'accept' }];
        expect(() => rewards.raceEquipmentRewards(definition, stored.raza, 'accept')).toThrow('No hay equipo');
        definition.raceEquipmentReward = [{ equipmentType: 'arma', lvReq: -1, grantOn: 'accept' }];
        expect(() => rewards.raceEquipmentRewards(definition, stored.raza, 'accept')).toThrow('inválida');
    });

    it('respeta la marca de recompensa final de un intento sin volver a entregar recursos', () => {
        definition.acceptRewards = [{ type: 'yang', amount: 25 }];
        const character = start();
        const attempt = character.mission_option.missionsInProgress[0];
        attempt.completedAt = now;
        attempt.rewardDelivery = { finalRewardsClaimed: true };
        expect(delivery.settle(character, now).character.yang).toBe(character.yang);
        expect(() => module.get(MisionesService).prepareClaim(character, { missionId: id, attemptId: attempt.attemptId }, now))
            .toThrow('ya fue reclamada');
    });

    it('no cuenta dos veces los puntos ganados por EXP de pasos al reclamar la recompensa final', async () => {
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'exp', amount: stored.exp_next_lv }] }];
        const observerId = IdMissionsList.UN_FAVOR_DEL_HERRERO;
        const previous = MISSIONS_BY_ID.get(observerId)!;
        MISSIONS_BY_ID.set(observerId, { ...definition, id: observerId, steps: [{ id: 1, objectives: [{ id: 10,
            type: 'action', action: { event: 'attribute_point_gained' }, quantity: 100 }] }] });
        try {
            stored = start();
            stored.mission_option.missionsInProgress.push({ missionId: observerId, attemptId: 'observer',
                startedAt: new Date(), objectivesProgress: [] });
            stored.mission_option = progress.register(stored, [{ type: 'action', action: { event: 'item_equipped' } }])!;
            const initialPoints = stored.puntos_atributos;
            const attemptId = stored.mission_option.missionsInProgress.find(attempt => attempt.missionId === id)!.attemptId;
            await orchestrator.claim('character', 'owner', { missionId: id, attemptId });
            expect(stored.puntos_atributos).toBeGreaterThan(initialPoints);
            expect(stored.mission_option.missionsInProgress.find(attempt => attempt.missionId === observerId)?.objectivesProgress)
                .toEqual([{ objectiveId: 10, count: stored.puntos_atributos - initialPoints }]);
        } finally { MISSIONS_BY_ID.set(observerId, previous); }
    });

    it('rechaza una aceptación sin espacio sin guardar intento, recursos o marcas de entrega', async () => {
        definition.acceptRewards = [{ type: 'yang', amount: 50 }, { type: 'item', itemId: IdItem.ESPADA }];
        const item = module.get(ItemService).getCoreItemInfoByIdItem(IdItem.POCION_ROJA_P);
        if (item.type !== 'utility') throw new Error('Utilidad inválida');
        for (let row = 0; row < 6; row++) for (let col = 0; col < 19; col++) stored.inventario.push({ ...item,
            id: `occupied-${row}-${col}`, position: { row, col }, size: { rows: 1, cols: 1 }, cantidad: item.maxCantidad });
        const original = structuredClone(stored);
        await expect(orchestrator.accept('character', 'owner', { missionId: id })).rejects.toThrow('espacio');
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(stored).toEqual(original);
    });

    it.each(['stone_inserted', 'stone_insert_failed'] as const)('el orfebre recompensa la inserción solo si tuvo éxito: %s', async type => {
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'action', action: {
            event: 'equipment_stone_added', itemId: IdItem.ESPADA, stoneId: IdItem.PIEDRA_DE_IRA,
        }, quantity: 1 }], rewards: [{ type: 'yang', amount: 40 }] }];
        stored = start();
        const equipment = module.get(ItemService).getCoreItemInfoByIdItem(IdItem.ESPADA);
        const initialYang = stored.yang;
        orfebreActions.insertStone.mockReturnValue({ changes: { inventario: [] }, response: {
            item: equipment, updatedItems: [], event: { type, consumedStone: { idItem: IdItem.PIEDRA_DE_IRA } },
        } });
        const service = module.get(OrfebreOrchestratorService);
        const response = await service.insertStone('character', 'owner', { equipmentItemId: 'equipment', stoneItemId: 'stone' });
        expect(stored.yang).toBe(initialYang + (type === 'stone_inserted' ? 40 : 0));
        expect(repository.updateCharacterById.mock.calls[0][2]).toBe(session);
        expect(response).toHaveProperty('event.type', type);
        if (type === 'stone_inserted') {
            expect(response).toHaveProperty('missionUpdates.changes.yang', stored.yang);
            expect(stored.mission_option.missionsInProgress[0].rewardDelivery?.rewardedStepIds).toEqual([1]);
            await service.insertStone('character', 'owner', { equipmentItemId: 'equipment', stoneItemId: 'stone' });
            expect(stored.yang).toBe(initialYang + 40);
        } else expect(stored.mission_option.missionsInProgress[0].rewardDelivery).toBeUndefined();
    });

    it.each(['stone_inserted', 'stone_insert_failed'] as const)('cuenta el intento y entrega el paso tanto en éxito como en fallo: %s', async type => {
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'action', action: {
            event: 'try_equipment_stone_added', itemId: IdItem.ESPADA, stoneId: IdItem.PIEDRA_DE_IRA,
        }, quantity: 2 }], rewards: [{ type: 'yang', amount: 40 }] }];
        stored = start();
        const detail = await module.get(MissionCatalogService).describe(definition, stored, now);
        expect(detail?.steps[0].objectives[0]).toMatchObject({ action: { event: 'try_equipment_stone_added' } });
        const equipment = module.get(ItemService).getCoreItemInfoByIdItem(IdItem.ESPADA);
        const initialYang = stored.yang;
        orfebreActions.insertStone.mockReturnValue({ changes: { inventario: [] }, response: {
            item: equipment, updatedItems: [], event: { type, consumedStone: { idItem: IdItem.PIEDRA_DE_IRA } },
        } });
        const service = module.get(OrfebreOrchestratorService);
        const request = { equipmentItemId: 'equipment', stoneItemId: 'stone' };
        await service.insertStone('character', 'owner', request);
        expect(stored.mission_option.missionsInProgress[0].objectivesProgress).toEqual([{ objectiveId: 1, count: 1 }]);
        expect(stored.yang).toBe(initialYang);
        const response = await service.insertStone('character', 'owner', request);
        expect(stored.mission_option.missionsInProgress[0].objectivesProgress).toEqual([{ objectiveId: 1, count: 2 }]);
        expect(stored.mission_option.missionsInProgress[0].rewardDelivery?.rewardedStepIds).toEqual([1]);
        expect(stored.yang).toBe(initialYang + 40);
        expect(response).toHaveProperty('missionUpdates.changes.yang', initialYang + 40);
        expect(repository.updateCharacterById.mock.calls[1][2]).toBe(session);
        await service.insertStone('character', 'owner', request);
        expect(stored.yang).toBe(initialYang + 40);
    });

    it.each(['equipment', 'stone'] as const)('respeta el filtro de %s en los objetivos de intento', async filter => {
        definition.steps = [{ id: 1, objectives: [{ id: 1, type: 'action', action: {
            event: 'try_equipment_stone_added',
            itemId: filter === 'equipment' ? IdItem.DAGA : IdItem.ESPADA,
            stoneId: filter === 'stone' ? IdItem.PIEDRA_ROTA : IdItem.PIEDRA_DE_IRA,
        }, quantity: 1 }], rewards: [{ type: 'yang', amount: 40 }] }];
        stored = start();
        const before = structuredClone(stored.mission_option);
        const initialYang = stored.yang;
        orfebreActions.insertStone.mockReturnValue({ changes: { inventario: [] }, response: {
            item: module.get(ItemService).getCoreItemInfoByIdItem(IdItem.ESPADA), updatedItems: [],
            event: { type: 'stone_insert_failed', consumedStone: { idItem: IdItem.PIEDRA_DE_IRA } },
        } });
        await module.get(OrfebreOrchestratorService).insertStone('character', 'owner', { equipmentItemId: 'equipment', stoneItemId: 'stone' });
        expect(stored.mission_option).toEqual(before);
        expect(stored.yang).toBe(initialYang);
    });

    it('no registra intentos cuando las validaciones de inserción rechazan la acción', async () => {
        const register = jest.spyOn(progress, 'register');
        const settle = jest.spyOn(delivery, 'settle');
        orfebreActions.insertStone.mockImplementationOnce(() => { throw new BadRequestException('No hay slots'); });
        await expect(module.get(OrfebreOrchestratorService).insertStone('character', 'owner', {
            equipmentItemId: 'equipment', stoneItemId: 'stone',
        })).rejects.toThrow('No hay slots');
        expect(register).not.toHaveBeenCalled();
        expect(settle).not.toHaveBeenCalled();
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });

    it('conserva las marcas de entrega al recargar el documento y no vuelve a premiar el intento', () => {
        definition.acceptRewards = [{ type: 'yang', amount: 5 }];
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'yang', amount: 7 }] }];
        const source = start();
        source.mission_option = progress.register(source, [{ type: 'action', action: { event: 'item_equipped' } }], now)!;
        const granted = delivery.settle(source, now).character;
        const reloaded = module.get(CharacterMapper).fromDb(structuredClone(granted) as never);
        expect(reloaded.mission_option.missionsInProgress[0].rewardDelivery).toEqual({ acceptRewardsGranted: true, rewardedStepIds: [1] });
        expect(delivery.settle(reloaded, now).updates).toBeUndefined();
        expect(delivery.settle(reloaded, now).character.yang).toBe(source.yang + 12);
    });

    it('un reintento de transacción descartada no duplica la recompensa de aceptación', async () => {
        definition.acceptRewards = [{ type: 'yang', amount: 25 }];
        const before = structuredClone(stored);
        jest.spyOn(session, 'withTransaction').mockImplementation(async callback => {
            await callback();
            stored = structuredClone(before); // La primera transacción fue abortada antes de confirmar.
            return callback();
        });
        const result = await orchestrator.accept('character', 'owner', { missionId: id });
        expect(stored.yang).toBe(before.yang + 25);
        expect(stored.mission_option.missionsInProgress).toHaveLength(1);
        expect(result.mission.progress?.attemptId).toBe(stored.mission_option.missionsInProgress[0].attemptId);
        expect(delivery.settle(stored).updates).toBeUndefined();
    });

    it('rechaza entregas si la finalización ocurrió al vencer, pero conserva las completadas antes del límite', () => {
        definition.timeLimitSeconds = 1;
        definition.steps = [{ ...definition.steps[0], rewards: [{ type: 'yang', amount: 10 }] }];
        const source = start();
        source.mission_option.missionsInProgress[0].completedAt = new Date(now.getTime() + 1000);
        expect(delivery.settle(source, new Date(now.getTime() + 1000)).character.yang).toBe(source.yang);
        source.mission_option.missionsInProgress[0].completedAt = new Date(now.getTime() + 999);
        expect(delivery.settle(source, new Date(now.getTime() + 2000)).character.yang).toBe(source.yang + 10);
    });

    it('no entrega en intentos vencidos ni modifica la entrada ante opciones de recompensa inválidas', () => {
        definition.timeLimitSeconds = 1;
        definition.acceptRewards = [{ type: 'yang', amount: 20 }];
        const character = start();
        expect(delivery.settle(character, new Date(now.getTime() + 1000)).character.yang).toBe(character.yang);
        definition.acceptRewards = [{ type: 'item', itemId: IdItem.ESPADA,
            rewardOptions: { type: 'equip', superficial: { slot: 4 } } }];
        const original = structuredClone(character);
        expect(() => delivery.settle(character, now)).toThrow();
        expect(character).toEqual(original);
    });
});
