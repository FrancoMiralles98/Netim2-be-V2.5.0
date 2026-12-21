import { IdMissionsList } from 'netim2-shared';
import { MISSION_LIST, MISSIONS_BY_ID } from './index';

describe('Identificadores de misiones', () => {
    it('el contrato compartido asigna un ID diferente a cada misión, incluso las aún no implementadas', () => {
        const ids = Object.values(IdMissionsList).filter(value => typeof value === 'number');
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('mantiene separados los tutoriales y las secundarias al cargar el catálogo', () => {
        expect(MISSIONS_BY_ID.size).toBe(MISSION_LIST.length);
        expect(MISSIONS_BY_ID.get(IdMissionsList.NOMBRE_TUTORIAL_1)?.category).toBe('tutorial');
        expect(MISSIONS_BY_ID.get(IdMissionsList.INGREDIENTE_PARA_MEDICINA)?.category).toBe('side');
        expect(IdMissionsList.INGREDIENTE_PARA_MEDICINA).toBe(1000);
    });
});
