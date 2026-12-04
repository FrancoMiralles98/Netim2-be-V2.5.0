import type { InventoryChangeResult, InventoryItem } from 'netim2-shared';

/** Contrato provisional para netim2-shared: identifica la instancia de equipo en inventario. */
export interface EnchantItemRequest {
    itemId: string;
}

/** Operación completada, para distinguir la acción en el frontend. */
export type EnchantOperation = 'add_explicit' | 'add_fifth' | 'add_6_7' | 'change_explicit' | 'change_6_7';

/** Un fallo de adición consume el material, pero conserva todos los bonus del equipo. */
export type EnchantOutcome = 'success' | 'failed';

/** Equipo final, consumo y resultado para el frontend. Añadir explícitos o 6/7 puede fallar; cambiarlos siempre tiene éxito. */
export interface EnchantItemResponse {
    item: Extract<InventoryItem, { type: 'equip' }>;
    updatedItems: InventoryChangeResult[];
    operation: EnchantOperation;
    outcome: EnchantOutcome;
}
