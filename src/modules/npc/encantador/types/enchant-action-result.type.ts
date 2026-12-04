import type { CharacterPersistence } from 'netim2-shared';
import type { EnchantItemResponse } from './shared.types';

/** Inventario completo a persistir junto con la respuesta pública. */
export interface EnchantActionResult {
    changes: Pick<CharacterPersistence, 'inventario'>;
    response: EnchantItemResponse;
}
