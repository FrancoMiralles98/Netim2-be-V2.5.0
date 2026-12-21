import { BadRequestException } from '@nestjs/common';
import type { InventoryItem } from 'netim2-shared';
import { Inventory } from '../../inventory/entities/inventory.entity';
import type { CharacterResetMaterial } from 'netim2-shared';

/** Consume sobre una copia; un error nunca modifica el inventario recibido. */
export function consumeResetMaterial(items: InventoryItem[], material: CharacterResetMaterial) {
    const matches = items.filter(item => item.idItem === material.idItem);
    if (!matches.length || matches.some(item => item.type !== 'utility' ||
        !Number.isSafeInteger(item.cantidad) || item.cantidad < 1)) {
        throw new BadRequestException(`Se requiere el material ${material.idItem} para realizar el reseteo`);
    }
    const inventory = new Inventory(structuredClone(items));
    try {
        const updatedItems = inventory.consumeItems([{ idItem: material.idItem, cantidad: material.quantity }]);
        return { inventario: inventory.getInventory(), updatedItems };
    } catch {
        throw new BadRequestException(`No hay suficiente material ${material.idItem} para realizar el reseteo`);
    }
}
