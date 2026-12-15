import { randomUUID } from 'node:crypto';
import type { CleanStonesRequest, CleanStonesResponse, ExtractStoneRequest, ExtractStoneResponse, CharacterPersistence, PiedrasInItem, UpgradeLv, InsertStoneRequest, InventoryItem, IdItemList, RerollStoneSlotsRequest, RerollStoneSlotsResponse } from 'netim2-shared';
import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { IdItem } from 'netim2-shared';
import { Inventory } from '../../../inventory/entities/inventory.entity';
import { Equip } from '../../../item/entities/equip.entity';
import { ItemService } from '../../../item/item.service';
import { isPiedraItem } from '../../../item/types/item-type-guard.type';
import { RngService } from '../../../shared/services/rng.service';
import { STONE_INSERTION_SUCCESS_CHANCE } from '../config/stone-insertion.config';
import { STONE_EXTRACTION_REQUIRED_ITEM_ID } from '../config/stone-extraction.config';
import { STONE_CLEANING_REQUIRED_ITEM_ID } from '../config/stone-cleaning.config';
import { STONE_SLOTS_REROLL_REQUIRED_ITEM_ID, STONE_SLOTS_REROLL_WEIGHTS } from '../config/stone-slots-reroll.config';
import type { OrfebreActionResult } from '../types/orfebre-action-result.type';

/** Ejecuta las acciones del orfebre sobre copias, sin guardar cambios en MongoDB. */
@Injectable()
export class OrfebreActionsService {
    constructor(private readonly items: ItemService, private readonly rng: RngService) {}

    /** Sortea los slots sin piedras engarzadas y consume una unidad del material seleccionado. */
    rerollStoneSlots(character: CharacterPersistence, request: RerollStoneSlotsRequest): OrfebreActionResult<RerollStoneSlotsResponse> {
        const equipment = this.getEquipment(character, request.equipmentItemId);
        if (equipment.piedras.length > 0) throw new BadRequestException('Debes quitar todas las piedras antes de cambiar los slots');
        if (!Number.isSafeInteger(equipment.maxSlots) || equipment.maxSlots <= 0) {
            throw new BadRequestException('El equipo no admite slots de piedras');
        }
        if (!Number.isSafeInteger(equipment.slot) || equipment.slot < 0 || equipment.slot > equipment.maxSlots) {
            throw new BadRequestException('Los slots actuales del equipo no son válidos');
        }
        const consumable = character.inventario.find(item => item.id === request.materialItemId);
        if (!consumable || consumable.idItem !== STONE_SLOTS_REROLL_REQUIRED_ITEM_ID || consumable.type !== 'utility'
            || !Number.isSafeInteger(consumable.cantidad) || consumable.cantidad <= 0) {
            throw new BadRequestException('El material seleccionado para cambiar los slots no es válido o no está disponible');
        }
        const previousSlots = equipment.slot;
        equipment.slot = this.rollStoneSlots(equipment.maxSlots);
        const inventory = new Inventory(structuredClone(character.inventario));
        inventory.removeItemById(consumable.id, 1);
        const inventario = inventory.getInventory().map(item => item.id === equipment.id ? equipment : item);
        return { changes: { inventario }, response: {
            item: equipment,
            updatedItems: [this.getConsumptionChange(inventario, consumable.id)],
            event: { type: 'stone_slots_rerolled', equipmentItemId: equipment.id, previousSlots, slots: equipment.slot },
        } };
    }

    /** Excluye resultados incompatibles antes del sorteo, sin recortar los valores obtenidos. */
    private rollStoneSlots(maxSlots: number): number {
        const weights: Record<string, number> = {};
        for (const [slots, weight] of Object.entries(STONE_SLOTS_REROLL_WEIGHTS)) {
            if (!Number.isSafeInteger(weight) || weight < 0) throw new InternalServerErrorException('Peso de reroll de slots inválido');
            if (Number(slots) <= maxSlots) weights[slots] = weight;
        }
        const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
        if (!Number.isSafeInteger(total) || total <= 0) throw new InternalServerErrorException('No hay pesos válidos para sortear slots');
        return Number(this.rng.pickWeightedResult(weights));
    }

    /** Limpia exclusivamente la piedra rota seleccionada por UUID. */
    cleanStones(character: CharacterPersistence, request: CleanStonesRequest): OrfebreActionResult<CleanStonesResponse> {
        const equipment = this.getEquipment(character, request.equipmentItemId);
        const slotIndex = equipment.piedras.findIndex(stone => stone.id === request.stoneId);
        if (slotIndex < 0) throw new NotFoundException('El equipo no contiene la piedra seleccionada');
        if (equipment.piedras[slotIndex].idItem !== IdItem.PIEDRA_ROTA) throw new BadRequestException('La piedra seleccionada no está rota');
        const consumable = this.getConsumable(character, STONE_CLEANING_REQUIRED_ITEM_ID);
        const inventory = new Inventory(structuredClone(character.inventario));
        inventory.removeItemById(consumable.id, 1);
        new Equip(equipment).cleanBrokenStoneById(request.stoneId);
        const inventario = inventory.getInventory().map(item => item.id === equipment.id ? equipment : item);
        return { changes: { inventario }, response: {
            item: equipment,
            updatedItems: [this.getConsumptionChange(inventario, consumable.id)],
            event: { type: 'broken_stones_cleaned', equipmentItemId: equipment.id, stoneId: request.stoneId, slotIndex },
        } };
    }

    /** Intenta recuperar una piedra por UUID; al fallar la convierte en rota y consume el ítem requerido. */
    extractStone(character: CharacterPersistence, request: ExtractStoneRequest): OrfebreActionResult<ExtractStoneResponse> {
        const equipment = this.getEquipment(character, request.equipmentItemId);
        const slotIndex = equipment.piedras.findIndex(stone => stone.id === request.stoneId);
        if (slotIndex < 0) throw new NotFoundException('El equipo no contiene la piedra seleccionada');
        const embedded = structuredClone(equipment.piedras[slotIndex]);
        if (!Number.isSafeInteger(embedded.upgradeLv) || embedded.upgradeLv < 0) throw new BadRequestException('El nivel de la piedra no es válido');
        const consumable = this.getConsumable(character, STONE_EXTRACTION_REQUIRED_ITEM_ID);
        const [base] = this.items.getItems({ items: [{ idItem: embedded.idItem as IdItemList, upgradeLv: embedded.upgradeLv as UpgradeLv }] });
        if (!isPiedraItem(base)) throw new BadRequestException('El ítem engarzado no es una piedra del catálogo');
        const recovered = { ...base, cantidad: 1, implicitBonus: structuredClone(embedded.implicitBonus),
            corruptExplicitBonus: structuredClone(embedded.corruptExplicitBonus) };
        const brokenStone = this.createBrokenStone(embedded.id);
        const inventory = new Inventory(structuredClone(character.inventario));
        inventory.removeItemById(consumable.id, 1);
        const consumedInventory = structuredClone(inventory.getInventory());
        // Se comprueba antes de la tirada que un éxito pueda entregar la piedra.
        let added: ReturnType<Inventory['addItem']>;
        try { added = inventory.addItem(recovered); }
        catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'No hay espacio para recuperar la piedra'); }
        const success = this.rollStoneAction();
        const entity = new Equip(equipment);
        if (success) entity.removeStoneById(request.stoneId);
        else entity.replaceStoneById(request.stoneId, brokenStone);
        const inventario = (success ? inventory.getInventory() : consumedInventory).map(item => item.id === equipment.id ? equipment : item);
        const eventData = { equipmentItemId: equipment.id, stoneId: request.stoneId, slotIndex };
        return { changes: { inventario }, response: {
            item: equipment, newItems: success ? added.newItems : [],
            updatedItems: [this.getConsumptionChange(inventario, consumable.id), ...(success ? added.updatedItems : [])],
            event: success ? { ...eventData, type: 'stone_extracted', extractedStone: embedded }
                : { ...eventData, type: 'stone_extraction_failed', originalStone: embedded, brokenStone: structuredClone(brokenStone) },
        } };
    }

    /** Hidrata el equipo y sus UUID antiguos sin mutar el personaje recibido. */
    private getEquipment(character: CharacterPersistence, id: string): Extract<InventoryItem, { type: 'equip' }> {
        const target = character.inventario.find(item => item.id === id);
        if (!target) throw new NotFoundException('El equipo no está en el inventario');
        if (target.type !== 'equip') throw new BadRequestException('El ítem debe ser equipo');
        if (!Array.isArray(target.piedras)) throw new BadRequestException('Las piedras del equipo no son válidas');
        return this.items.getUpdatedEquipmentItem(structuredClone(target));
    }

    /** Prioriza stacks pequeños para liberar espacio al consumir su última unidad. */
    private getConsumable(character: CharacterPersistence, idItem: IdItemList): InventoryItem {
        const consumable = character.inventario.filter(item => item.idItem === idItem && item.type === 'utility'
            && Number.isSafeInteger(item.cantidad) && item.cantidad > 0)
            .sort((a, b) => (a.type === 'utility' ? a.cantidad : 0) - (b.type === 'utility' ? b.cantidad : 0))[0];
        if (!consumable) throw new BadRequestException('No tienes unidades del consumible requerido: ' + idItem);
        return consumable;
    }

    /** Devuelve la cantidad final o la baja de la instancia consumida. */
    private getConsumptionChange(inventory: InventoryItem[], id: string): { id: string; cantidad?: number } {
        const remaining = inventory.find(item => item.id === id);
        return remaining?.type === 'utility' ? { id, cantidad: remaining.cantidad } : { id };
    }

    /** Aplica la misma probabilidad configurada para inserción y extracción. */
    private rollStoneAction(): boolean {
        if (!Number.isFinite(STONE_INSERTION_SUCCESS_CHANCE) || STONE_INSERTION_SUCCESS_CHANCE < 0 || STONE_INSERTION_SUCCESS_CHANCE > 100) {
            throw new InternalServerErrorException('Probabilidad de piedras inválida');
        }
        return this.rng.randomNumberInRange(0, 100, true) < STONE_INSERTION_SUCCESS_CHANCE;
    }

    /** Crea el estado roto sin bonus y conserva el UUID de la piedra que se rompe. */
    private createBrokenStone(id: string): PiedrasInItem {
        const [base] = this.items.getItems({ items: [{ idItem: IdItem.PIEDRA_ROTA, upgradeLv: 0 }] });
        if (!isPiedraItem(base)) throw new InternalServerErrorException('El catálogo de Piedra Rota no es válido');
        return { id, idItem: IdItem.PIEDRA_ROTA, name: base.name, upgradeLv: 0, implicitBonus: [], corruptExplicitBonus: [] };
    }

    /** Consume una piedra y ocupa un slot con ella o con una Piedra Rota según la tirada. */
    insertStone(character: CharacterPersistence, request: InsertStoneRequest): OrfebreActionResult {
        if (request.equipmentItemId === request.stoneItemId) throw new BadRequestException('Debes seleccionar dos ítems distintos');
        const target = character.inventario.find(item => item.id === request.equipmentItemId);
        const stone = character.inventario.find(item => item.id === request.stoneItemId);
        if (!target || !stone) throw new NotFoundException('El equipo y la piedra deben estar en el inventario');
        if (target.type !== 'equip') throw new BadRequestException('El destino debe ser equipo');
        if (!isPiedraItem(stone)) throw new BadRequestException('El ítem a insertar debe ser una piedra');
        if (typeof stone.idItem !== 'number' || !Number.isSafeInteger(stone.idItem)) {
            throw new BadRequestException('El identificador de catálogo de la piedra no es válido');
        }
        if (stone.idItem === IdItem.PIEDRA_ROTA) throw new BadRequestException('No se puede insertar una Piedra Rota');
        if (!Number.isSafeInteger(stone.cantidad) || stone.cantidad < 1) throw new BadRequestException('No tienes unidades de esa piedra');

        const equipment = this.items.getUpdatedEquipmentItem(structuredClone(target));
        if (!Number.isSafeInteger(equipment.slot) || equipment.slot < 0 || !Array.isArray(equipment.piedras)) {
            throw new BadRequestException('Los slots del equipo no son válidos');
        }
        const entity = new Equip(equipment);
        if (!entity.canInsertStone()) throw new BadRequestException('El equipo no admite piedras o no tiene slots disponibles');
        if (equipment.piedras.some(inserted => inserted.idItem === stone.idItem)) {
            throw new BadRequestException('El equipo ya tiene una piedra del mismo tipo');
        }
        const [stoneBase] = this.items.getItems({ items: [{ idItem: stone.idItem, upgradeLv: stone.upgradeLv }] });
        const id = randomUUID();
        const brokenStone = this.createBrokenStone(id);
        if (!isPiedraItem(stoneBase)) {
            throw new InternalServerErrorException('El catálogo de piedras no es válido');
        }
        const success = this.rollStoneAction();
        const insertedStone: PiedrasInItem = success ? {
            id, idItem: stone.idItem, name: stoneBase.name, upgradeLv: stone.upgradeLv,
            implicitBonus: structuredClone(stone.implicitBonus),
            corruptExplicitBonus: structuredClone(stone.corruptExplicitBonus),
        } : brokenStone;
        const slotIndex = equipment.piedras.length;
        entity.insertStone(insertedStone);
        const inventory = new Inventory(structuredClone(character.inventario));
        inventory.removeItemById(stone.id, 1);
        const inventario = inventory.getInventory().map(item => item.id === equipment.id ? equipment : item);
        const remaining = inventario.find(item => item.id === stone.id);
        return {
            changes: { inventario },
            response: {
                item: equipment,
                updatedItems: [remaining?.type === 'utility' ? { id: stone.id, cantidad: remaining.cantidad } : { id: stone.id }],
                event: {
                    type: success ? 'stone_inserted' : 'stone_insert_failed',
                    equipmentItemId: equipment.id,
                    consumedStone: { itemId: stone.id, idItem: stone.idItem, upgradeLv: stone.upgradeLv },
                    slotIndex, insertedStone: structuredClone(insertedStone),
                },
            },
        };
    }
}
