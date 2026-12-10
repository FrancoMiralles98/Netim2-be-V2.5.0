import type { CharacterPersistence, InsertStoneResponse } from 'netim2-shared';

/** Resultado interno pendiente de persistencia; no forma parte del contrato HTTP. */
export interface OrfebreActionResult<T = InsertStoneResponse> {
    changes: Pick<CharacterPersistence, 'inventario'>;
    response: T;
}
