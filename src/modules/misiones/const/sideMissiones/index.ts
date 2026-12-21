import type { CatalogMission } from '../../types/mission-api.types';
import { HUNT_MISSIONS } from './hunt-missions.const';
import { ATUENDO_LEGENDARIO_MISSIONS } from './atuendo-legendario-missions.const';
import { PRUEBAS_DEL_JINETE_MISSIONS } from './pruebas-del-jinete-missions.const';
import { INDEPENDENT_SIDE_MISSIONS } from './independent-missions.const';

/** Agrupa las misiones secundarias y las presenta por nivel mínimo ascendente. */
export const SIDE_MISSIONS: readonly CatalogMission[] = [
    ...HUNT_MISSIONS,
    ...ATUENDO_LEGENDARIO_MISSIONS,
    ...PRUEBAS_DEL_JINETE_MISSIONS,
    ...INDEPENDENT_SIDE_MISSIONS,
].sort((a, b) => (a.prerequisites?.minLevel ?? 0) - (b.prerequisites?.minLevel ?? 0));
