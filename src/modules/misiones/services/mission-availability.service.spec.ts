import type { CharacterPersistence, MissionProgress } from 'netim2-shared';
import { MISSION_LIST } from '../const';
import { MissionAvailabilityService } from './mission-availability.service';

describe('MissionAvailabilityService', () => {
    const service = new MissionAvailabilityService();
    const original = [...MISSION_LIST];
    const [first, second, third, fourth] = original;
    const now = new Date('2026-12-16T12:00:00Z');
    const definitions = [
        { ...first, prerequisites: undefined },
        { ...second, prerequisites: { minLevel: 10 } },
        { ...third, prerequisites: { claimedMissionIds: [first.id, second.id] } },
        { ...fourth, prerequisites: { specialities: ['Corporal' as const] } },
    ];
    beforeAll(() => MISSION_LIST.splice(0, MISSION_LIST.length, ...definitions));
    afterAll(() => MISSION_LIST.splice(0, MISSION_LIST.length, ...original));

    function character(): Pick<CharacterPersistence, 'lv' | 'especialidad' | 'mission_option'> {
        return { lv: 1, especialidad: undefined, mission_option: { idMissionsDone: [], missionsInProgress: [] } };
    }
    const ids = (source: ReturnType<typeof character>) => service.getAvailableMissions(source, now).map(mission => mission.id);

    it('exige el nivel mínimo y habilita la misión al alcanzarlo', () => {
        const source = character();
        source.lv = 9;
        expect(ids(source)).toEqual([first.id]);
        source.lv = 10;
        expect(ids(source)).toEqual([first.id, second.id]);
    });

    it('exige todas las misiones reclamadas y excluye las ya realizadas', () => {
        const source = character();
        source.lv = 10;
        source.mission_option.idMissionsDone = [first.id];
        expect(ids(source)).toEqual([second.id]);
        source.mission_option.idMissionsDone.push(second.id);
        expect(ids(source)).toEqual([third.id]);
    });

    it('respeta la especialidad requerida', () => {
        const source = character();
        source.especialidad = 'Mental';
        expect(ids(source)).toEqual([first.id]);
        source.especialidad = 'Corporal';
        expect(ids(source)).toEqual([first.id, fourth.id]);
    });

    it.each(['in_progress', 'failed', 'ready_to_claim'] as const)('no devuelve un intento %s como disponible', status => {
        const source = character();
        const progress: MissionProgress = { missionId: first.id, attemptId: 'attempt',
            startedAt: new Date(now.getTime() - 10000), objectivesProgress: [],
            ...(first.sequentialSteps ? { activeStepId: first.steps[0].id } : {}),
            ...(status === 'failed' ? { expiresAt: new Date(now.getTime() - 1) } : {}),
            ...(status === 'ready_to_claim' ? { completedAt: new Date(now.getTime() - 1) } : {}),
        };
        source.mission_option.missionsInProgress = [progress];
        const before = structuredClone(source);
        expect(ids(source)).toEqual([]);
        expect(source).toEqual(before);
    });

    it('devuelve únicamente id, owner y category sobre copias independientes', () => {
        const source = character();
        const result = service.getAvailableMissions(source, now);
        expect(result).toEqual([{ id: first.id, owner: first.owner, category: first.category }]);
        result[0].owner = 'herrero';
        expect(service.getAvailableMissions(source, now)[0].owner).toBe(first.owner);
    });
});
