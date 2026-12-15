import { INestApplication, UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CharacterService } from '../character/character.service';
import { CharacterMapper } from '../character/mapper/character-mapper';
import { ATTRIBUTE_RACE_CAPS } from '../character/const/statsProgress/attribute-race-caps.const';
import { ATTRIBUTE_SPECIALITY_CAPS } from '../character/const/statsProgress/attribute-speciality-caps.const';
import { GameDatasController } from './game-datas.controller';
import { GameDatasService } from './game-datas.service';
import { CHARACTER_SPECIALITYS, MIN_LV_TO_SELECT_SPECIALITY } from '../character/const/character-specialitys.const';
import { ALL_SKILLS } from '../skill/const/skills';
import { ZONES_CONFIG } from './const/zones-config.const';
import { ItemModule } from '../item/item.module';
import { BonusModule } from '../bonus/bonus.module';
import { ENCHANT_CONFIG } from '../npc/encantador/config/enchant.config';

describe('GameDatasController config HTTP', () => {
    let app: INestApplication;
    let authenticated: boolean;
    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [ItemModule, BonusModule], controllers: [GameDatasController], providers: [
            GameDatasService, CharacterMapper, { provide: CharacterService, useValue: {} },
        ] }).overrideGuard(AccessTokenGuard).useValue({ canActivate() {
            if (!authenticated) throw new UnauthorizedException();
            return true;
        } }).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    beforeEach(() => { authenticated = true; });
    afterAll(async () => { await app?.close(); });

    it('accepts the race alone and includes all enabled specialities and their skill IDs', async () => {
        const response = await request(app.getHttpServer()).get('/game-data/config').query({ race: 'ninja' }).expect(200);
        expect(response.body.data.encantador.max_locked_explicit_bonuses).toBe(1);
        expect(response.body.data.encantador.max_rarity_by_equip_type.arma).toEqual({
            Comun: 0, Magico: 0, Raro: expect.any(Number), Epico: expect.any(Number),
            Unico: expect.any(Number), Ancestral: expect.any(Number),
        });
        expect(response.body.data.character).toEqual({
            race: ATTRIBUTE_RACE_CAPS.ninja,
            min_speciality_level: MIN_LV_TO_SELECT_SPECIALITY,
            speciality: CHARACTER_SPECIALITYS.ninja.map(specialidad => ({ specialidad, caps: ATTRIBUTE_SPECIALITY_CAPS[specialidad] })),
            idSkillsSpeciality: CHARACTER_SPECIALITYS.ninja.map(specialidad => ({ specialidad, idSkills: ALL_SKILLS[specialidad].map(skill => skill.id) })),
        });
        expect(Object.keys(response.body.data.zonas).sort()).toEqual(['city1', 'city2', 'desierto', 'montaña', 'templo', 'valle']);
        expect(response.body.data.zonas).toEqual(ZONES_CONFIG);
        expect(response.body.data.encantador.actions).toMatchObject({
            lowLevelMax: ENCHANT_CONFIG.lowLevelMax,
            regularBonusLimit: ENCHANT_CONFIG.regularBonusLimit,
            additionSuccessChance: ENCHANT_CONFIG.additionSuccessChance,
            add: { low: { idItem: ENCHANT_CONFIG.add.low }, high: { idItem: ENCHANT_CONFIG.add.high } },
            change: { low: { idItem: ENCHANT_CONFIG.change.low }, high: { idItem: ENCHANT_CONFIG.change.high } },
            fifth: { idItem: ENCHANT_CONFIG.fifth },
            add6_7: { idItem: ENCHANT_CONFIG.add6_7 },
            change6_7: { idItem: ENCHANT_CONFIG.change6_7 },
            changeRandomImplicit: { low: { idItem: 10028 }, high: { idItem: 10028 } },
            rerollItemLv: { idItem: 10030 },
        });
        expect(response.body.data.orfebre.actions).toContainEqual(expect.objectContaining({
            event: 'stone_slots_rerolled', item: expect.objectContaining({ idItem: 10029 }),
        }));
    });

    it('keeps all race specialities when a valid selected speciality is supplied', async () => {
        const response = await request(app.getHttpServer()).get('/game-data/config')
            .query({ race: 'guerrero', speciality: 'Corporal' }).expect(200);
        expect(response.body.data.character.race).toEqual(ATTRIBUTE_RACE_CAPS.guerrero);
        expect(response.body.data.character.speciality).toEqual([
            { specialidad: 'Corporal', caps: ATTRIBUTE_SPECIALITY_CAPS.Corporal },
            { specialidad: 'Mental', caps: ATTRIBUTE_SPECIALITY_CAPS.Mental },
        ]);
        expect(response.body.data.character.idSkillsSpeciality.map(entry => entry.specialidad)).toEqual(['Corporal', 'Mental']);
    });

    it.each([{}, { race: 'invalid' }, { race: 'guerrero', speciality: 'invalid' },
        { race: 'guerrero', speciality: 'Luz' }, { race: 'guerrero', speciality: '' }])('rejects invalid query %o', async query => {
        await request(app.getHttpServer()).get('/game-data/config').query(query).expect(400);
    });

    it('requires authentication', async () => {
        authenticated = false;
        await request(app.getHttpServer()).get('/game-data/config').query({ race: 'guerrero' }).expect(401);
    });
});
