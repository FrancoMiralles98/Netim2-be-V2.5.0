import type { CharacterPersistence, EnchantItemResponse } from 'netim2-shared';

/** Inventario completo a persistir junto con la respuesta pública. */
export interface EnchantActionResult {
    changes: Pick<CharacterPersistence, 'inventario'>;
    response: EnchantItemResponse;
}
