import { MissionRewardDeliveryService } from '../../misiones/services/mission-reward-delivery.service';
import { stubMissionRewardDelivery } from '../../misiones/testing/mission-reward-delivery.stub';
import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import type { ClientSession, Model } from 'mongoose';
import request = require('supertest');
import { IdItem, type AttributesRefKeys, type CharacterPersistence, type CharacterRace, type IdItemList, type SkillType } from 'netim2-shared';
import { AccessTokenGuard } from '../../auth/guards/access-token.guard';
import { LimitBonusService } from '../../bonus/services/limit-bonus.service';
import { ItemModule } from '../../item/item.module';
import { ItemService } from '../../item/item.service';
import { MissionProgressService } from '../../misiones/services/mission-progress.service';
import { SkillModule } from '../../skill/skill.module';
import { SkillService } from '../../skill/skill.service';
import { CHARACTER_ATTRIBUTE_RESET_CONFIG, CHARACTER_SPECIALITY_RESET_CONFIG } from '../config/character-reset.config';
import { GENERAL_CHARACTER } from '../const/general-character.const';
import { ATTRIBUTE_BASE_BY_RACE } from '../const/statsProgress/attribute-base-by-race.const';
import { CharacterAttributeController } from '../controller/character-attribute.controller';
import { CharacterSkillController } from '../controller/character-skill.controller';
import { CharacterMapper } from '../mapper/character-mapper';
import { CharacterRepository } from '../repository/character-repository';
import type { CharacterDocument } from '../schema/character.schema';
import { CharacterAttributeService } from './atributos/character-attribute.service';
import { CharacterAttributeResetService } from './atributos/character-attribute-reset.service';
import { CharacterAttributeOrchestratorService } from './atributos/character-attribute-orchestrator.service';
import { CharacterSkillService } from './skill/character-skill.service';
import { CharacterSkillOrchestratorService } from './skill/character-skill-orchestrator.service';
import { UpdateStatsService } from './stats/update-stats.service';
import { CharacterLevelScalingService } from './stats/calculator/character-level-scaling.service';
import { CharacterAttributesService } from './stats/calculator/character-attributes.service';
import { EquipStatsCalculatorService } from './stats/calculator/equip-stats-calculator.service';
import { BuffStatsCalculatorService } from './stats/calculator/buff-stats-calculator.service';

describe('Reseteos de personaje', () => {
    let module: TestingModule;
    let app: INestApplication;
    let attributes: CharacterAttributeResetService;
    let skills: CharacterSkillService;
    let items: ItemService;
    let stored: CharacterPersistence;
    let accountId: string;
    const session = { withTransaction: async <T>(action: () => Promise<T>) => action(), endSession: jest.fn() };
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn(), resetSpecialityById: jest.fn() };

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule, SkillModule],
            controllers: [CharacterAttributeController, CharacterSkillController],
            providers: [{ provide: MissionRewardDeliveryService, useValue: stubMissionRewardDelivery() }, CharacterMapper, CharacterAttributeService, CharacterAttributeResetService,
                CharacterAttributeOrchestratorService, CharacterSkillService, CharacterSkillOrchestratorService,
                MissionProgressService, UpdateStatsService, CharacterLevelScalingService, CharacterAttributesService,
                EquipStatsCalculatorService, BuffStatsCalculatorService, LimitBonusService,
                { provide: CharacterRepository, useValue: repository },
                { provide: getConnectionToken(), useValue: { startSession: async () => session } }],
        }).overrideGuard(AccessTokenGuard).useValue({ canActivate(context) {
            context.switchToHttp().getRequest().user = { accountId }; return true;
        } }).compile();
        attributes = module.get(CharacterAttributeResetService);
        skills = module.get(CharacterSkillService);
        items = module.get(ItemService);
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    afterAll(async () => { await app?.close(); });
    afterEach(() => jest.restoreAllMocks());
    beforeEach(() => {
        jest.clearAllMocks();
        accountId = 'owner';
        stored = structuredClone(GENERAL_CHARACTER);
        stored.raza = 'guerrero';
        stored.lv = 40;
        stored.puntos_atributos = 2;
        stored.puntos_habilidad = 3;
        for (const attribute of Object.keys(ATTRIBUTE_BASE_BY_RACE.guerrero) as AttributesRefKeys[]) {
            stored.atributos[attribute].lvPoints = ATTRIBUTE_BASE_BY_RACE.guerrero[attribute];
        }
        repository.getCharacterById.mockImplementation(async () => ({ ...structuredClone(stored), user_owner: 'owner' }));
        repository.updateCharacterById.mockImplementation(async (_id, changes) => {
            stored = { ...stored, ...structuredClone(changes) }; return stored;
        });
        repository.resetSpecialityById.mockImplementation(async (_id, changes) => {
            stored = { ...stored, ...structuredClone(changes) }; delete stored.especialidad; return stored;
        });
    });

    function material(idItem: IdItemList, cantidad = 2) {
        const item = items.getCoreItemInfoByIdItem(idItem);
        if (item.type !== 'utility') throw new Error('Material de prueba inválido');
        return { ...item, cantidad, id: 'material', position: { row: 0, col: 0 } };
    }

    function speciality(mastery: SkillType['mastery'] = 'N', lv = 0) {
        stored.especialidad = 'Corporal';
        stored.hab = module.get(SkillService).getSpecialitySkillPool('Corporal')
            .map(skill => ({ ...skill, mastery: 'N', lv: 0 }));
        stored.hab[0].mastery = mastery;
        stored.hab[0].lv = lv;
        stored.inventario = [material(CHARACTER_SPECIALITY_RESET_CONFIG.idItem)];
    }

    const cases = (['guerrero', 'sura', 'ninja', 'chaman'] as CharacterRace[])
        .flatMap(race => (['STR', 'DEX', 'INT', 'VIT'] as AttributesRefKeys[]).map(attribute => [race, attribute] as const));
    it.each(cases)('restaura %s/%s a su base racial y devuelve solo los puntos invertidos', (race, attribute) => {
        stored.raza = race;
        for (const key of Object.keys(stored.atributos) as AttributesRefKeys[]) {
            stored.atributos[key].lvPoints = ATTRIBUTE_BASE_BY_RACE[race][key] + 5;
        }
        stored.atributos[attribute].bonusPoints = 999; // No son puntos invertidos ni reintegrables.
        stored.inventario = [material(CHARACTER_ATTRIBUTE_RESET_CONFIG[attribute].idItem)];
        const original = structuredClone(stored);
        const { character, response } = attributes.resetAttribute(stored, { attribute });
        expect(response).toMatchObject({ attribute, refundedPoints: 5, puntos_atributos: 7,
            updatedItems: [{ id: 'material', cantidad: 1 }] });
        expect(character.atributos[attribute].lvPoints).toBe(ATTRIBUTE_BASE_BY_RACE[race][attribute]);
        for (const key of Object.keys(stored.atributos) as AttributesRefKeys[]) {
            if (key !== attribute) expect(character.atributos[key].lvPoints).toBe(original.atributos[key].lvPoints);
        }
        expect(character.stats.general.hp.actual).toBeLessThanOrEqual(character.stats.general.hp.max);
        expect(stored).toEqual(original);
    });

    it('rechaza un atributo sin puntos invertidos, material incorrecto y saldos corruptos sin consumir', () => {
        stored.inventario = [material(IdItem.PERGAMINO_DE_REDISTRIBUCION_DEX)];
        const original = structuredClone(stored);
        expect(() => attributes.resetAttribute(stored, { attribute: 'STR' })).toThrow(BadRequestException);
        stored.atributos.STR.lvPoints += 4;
        expect(() => attributes.resetAttribute(stored, { attribute: 'STR' })).toThrow('10033');
        stored.inventario = [material(IdItem.PERGAMINO_DE_REDISTRIBUCION_STR)];
        stored.puntos_atributos = Number.MAX_SAFE_INTEGER;
        const invalid = structuredClone(stored);
        expect(() => attributes.resetAttribute(stored, { attribute: 'STR' })).toThrow(BadRequestException);
        expect(stored).toEqual(invalid);
        expect(original.inventario[0]).toMatchObject({ cantidad: 2 });
    });

    it.each([['N', 0, 0], ['N', 3, 3], ['N', 16, 16], ['M', 1, 17], ['M', 3, 17],
        ['M', 10, 17], ['G', 5, 17], ['P', 1, 17]] as const)('devuelve los puntos correctos de %s%i: %i', (mastery, lv, refund) => {
        speciality(mastery, lv);
        const original = structuredClone(stored);
        const { character, response } = skills.resetSpeciality(stored);
        expect(character.especialidad).toBeUndefined();
        expect(character.hab).toEqual([]);
        expect(response).toMatchObject({ speciality: null, skills: [], refundedPoints: refund,
            puntos_habilidad: 3 + refund, updatedItems: [{ id: 'material', cantidad: 1 }] });
        expect(skills.selectSpeciality(character, { speciality: 'Mental' }).character.hab.every(skill => skill.lv === 0)).toBe(true);
        expect(stored).toEqual(original);
    });

    it('suma varias habilidades sin devolver libros, y elimina el material agotado', () => {
        speciality('M', 3);
        stored.hab[1].lv = 4;
        stored.inventario = [material(CHARACTER_SPECIALITY_RESET_CONFIG.idItem, 1)];
        const { character, response } = skills.resetSpeciality(stored);
        expect(response.refundedPoints).toBe(21);
        expect(character.inventario).toEqual([]);
        expect(response.updatedItems).toEqual([{ id: 'material', cantidad: 0 }]);
    });

    it('rechaza especialidad inexistente, falta de material y habilidades duplicadas sin consumir', () => {
        expect(() => skills.resetSpeciality(stored)).toThrow(BadRequestException);
        speciality('M', 3);
        stored.inventario = [];
        expect(() => skills.resetSpeciality(stored)).toThrow('10037');
        speciality('M', 3);
        stored.hab.push(structuredClone(stored.hab[0]));
        const original = structuredClone(stored);
        expect(() => skills.resetSpeciality(stored)).toThrow(BadRequestException);
        expect(stored).toEqual(original);
    });

    it('restablece atributos por HTTP y persiste material, reintegro y estadísticas juntos', async () => {
        stored.atributos.STR.lvPoints += 5;
        stored.inventario = [material(IdItem.PERGAMINO_DE_REDISTRIBUCION_STR, 1)];
        const { body } = await request(app.getHttpServer()).post('/character/id/attributes/reset')
            .send({ attribute: 'STR', refundedPoints: 999, idItem: 1 }).expect(200);
        expect(body.data).toMatchObject({ attribute: 'STR', refundedPoints: 5, puntos_atributos: 7 });
        expect(repository.updateCharacterById).toHaveBeenCalledWith('id', expect.objectContaining({
            inventario: [], puntos_atributos: 7, stats: body.data.stats, atributos: body.data.attributes,
        }), session);
        await request(app.getHttpServer()).post('/character/id/attributes/reset').send({ attribute: 'STR' }).expect(400);
        expect(repository.updateCharacterById).toHaveBeenCalledTimes(1);
    });

    it('borra la especialidad por HTTP, devuelve los puntos de M3 y no permite un segundo reintegro', async () => {
        speciality('M', 3);
        const { body } = await request(app.getHttpServer()).post('/character/id/skills/reset-speciality')
            .send({ puntos_habilidad: 999, speciality: 'Mental' }).expect(200);
        expect(body.data).toMatchObject({ speciality: null, skills: [], refundedPoints: 17, puntos_habilidad: 20 });
        expect(repository.resetSpecialityById).toHaveBeenCalledWith('id', expect.objectContaining({
            hab: [], puntos_habilidad: 20, stats: body.data.stats, atributos: body.data.attributes,
        }), session);
        await request(app.getHttpServer()).post('/character/id/skills/reset-speciality').send({}).expect(400);
        expect(repository.resetSpecialityById).toHaveBeenCalledTimes(1);
    });

    it.each([{}, { attribute: 'str' }, { attribute: ['STR'] }])('valida el DTO de atributo: %o', async body => {
        await request(app.getHttpServer()).post('/character/id/attributes/reset').send(body).expect(400);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });

    it('comprueba propiedad antes de consumir o guardar cualquiera de los reseteos', async () => {
        accountId = 'other';
        await request(app.getHttpServer()).post('/character/id/attributes/reset').send({ attribute: 'STR' }).expect(403);
        await request(app.getHttpServer()).post('/character/id/skills/reset-speciality').send({}).expect(403);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(repository.resetSpecialityById).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledTimes(2);
    });

    it('no devuelve éxito si falla la persistencia del reseteo', async () => {
        speciality('M', 3);
        const original = structuredClone(stored);
        repository.resetSpecialityById.mockRejectedValueOnce(new Error('write failed'));
        await expect(module.get(CharacterSkillOrchestratorService).resetSpeciality('id', 'owner')).rejects.toThrow('write failed');
        expect(stored).toEqual(original);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('el repositorio usa $unset para borrar especialidad junto con los cambios y la sesión', async () => {
        const model = { findByIdAndUpdate: jest.fn().mockResolvedValue({}) };
        const actual = new CharacterRepository(model as unknown as Model<CharacterDocument>, module.get(CharacterMapper));
        await actual.resetSpecialityById('id', { hab: [], puntos_habilidad: 17 }, session as unknown as ClientSession);
        expect(model.findByIdAndUpdate).toHaveBeenCalledWith('id', {
            $set: { hab: [], puntos_habilidad: 17 }, $unset: { especialidad: 1 },
        }, { new: true, session });
    });
});
