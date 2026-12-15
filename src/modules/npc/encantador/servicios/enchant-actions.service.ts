import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { BonusCategory, BonusInItem, CharacterPersistence, IdItemList, InventoryItem } from 'netim2-shared';
import { BonusService } from '../../../bonus/bonus.service';
import { GenerateBonusService } from '../../../bonus/services/generateBonus/generate-bonus.service';
import { Inventory } from '../../../inventory/entities/inventory.entity';
import { EQUIP_RULES } from '../../../item/config/items-rule.const';
import { Equip } from '../../../item/entities/equip.entity';
import { ENCHANT_CONFIG, MAX_LOCKED_EXPLICIT_BONUSES } from '../config/enchant.config';
import { RngService } from '../../../shared/services/rng.service';
import type { EnchantActionResult } from '../types/enchant-action-result.type';
import type { ChangeRandomImplicitRequest, ChangeRandomImplicitResponse, EnchantItemRequest, EnchantOperation, LockBonusRequest, LockBonusResponse, UnlockBonusRequest, UnlockBonusResponse, RerollItemLvRequest, RerollItemLvResponse } from 'netim2-shared';
import { ItemService } from '../../../item/item.service';

type EnchantEquipment = Extract<InventoryItem, { type: 'equip' }>;
type EnchantItemResponseForLock<T extends 'lock_bonus' | 'unlock_bonus'> = Omit<LockBonusResponse, 'operation'> & { operation: T };

/** Modifica bonus y consume materiales sobre copias; el orquestador realiza el guardado. */
@Injectable()
export class EnchantActionsService {
    constructor(private readonly bonuses: BonusService, private readonly generator: GenerateBonusService,
        private readonly rng: RngService, private readonly items: ItemService) {}

    /** Bloquea un explícito y su contraparte media/habilidad consumiendo un material. */
    lockBonus(character: CharacterPersistence, request: LockBonusRequest): EnchantActionResult<LockBonusResponse> {
        return this.setBonusBlocked(character, request, 'lock_bonus');
    }

    /** Desbloquea un explícito y su contraparte media/habilidad consumiendo un material. */
    unlockBonus(character: CharacterPersistence, request: UnlockBonusRequest): EnchantActionResult<UnlockBonusResponse> {
        return this.setBonusBlocked(character, request, 'unlock_bonus');
    }

    /** Valida el estado solicitado antes de consumir y modifica únicamente los explícitos. */
    private setBonusBlocked<T extends 'lock_bonus' | 'unlock_bonus'>(character: CharacterPersistence,
        request: LockBonusRequest, operation: T): EnchantActionResult<EnchantItemResponseForLock<T>> {
        const item = this.getEquipment(character, request.itemId);
        const bonus = item.explicitBonus.find(entry => entry.bonusRef === request.bonusRef);
        if (!bonus) throw new BadRequestException('El equipo no tiene ese bonus explícito');
        const blocked = operation === 'lock_bonus';
        if ((bonus.blocked === true) === blocked) {
            throw new BadRequestException(blocked ? 'El bonus ya está bloqueado' : 'El bonus no está bloqueado');
        }
        const targets = [bonus];
        if (bonus.bonusRef === 'media' || bonus.bonusRef === 'habilidad') {
            const counterpart = item.explicitBonus.find(entry => entry.bonusRef ===
                (bonus.bonusRef === 'media' ? 'habilidad' : 'media'));
            if (!counterpart) throw new BadRequestException('El par media/habilidad está incompleto');
            targets.push(counterpart);
        }
        if (blocked) {
            const blockedGroups = new Set([
                ...item.explicitBonus.filter(entry => entry.blocked === true), ...targets,
            ].map(entry => entry.bonusRef === 'media' || entry.bonusRef === 'habilidad' ? 'media/habilidad' : entry.bonusRef));
            if (blockedGroups.size > MAX_LOCKED_EXPLICIT_BONUSES) {
                throw new BadRequestException(`Solo puedes bloquear hasta ${MAX_LOCKED_EXPLICIT_BONUSES} bonus explícitos`);
            }
        }
        const consumable = this.getConsumable(character.inventario, this.getMaterial(item, operation));
        for (const target of targets) target.blocked = blocked;
        const inventory = new Inventory(structuredClone(character.inventario));
        const updatedItems = inventory.consumeItems([{ id: consumable.id, idItem: consumable.idItem, cantidad: 1 }]);
        const inventario = inventory.getInventory().map(entry => entry.id === item.id ? item : entry);
        return { changes: { inventario }, response: { item, updatedItems, operation, outcome: 'success' } };
    }

    /** Sortea itemLv uniformemente entre 1 y el máximo normal; puede repetir el valor actual. */
    rerollItemLv(character: CharacterPersistence, request: RerollItemLvRequest): EnchantActionResult<RerollItemLvResponse> {
        const item = this.getEquipment(character, request.itemId);
        const consumable = character.inventario.find(entry => entry.id === request.materialItemId);
        if (!consumable || consumable.idItem !== ENCHANT_CONFIG.rerollItemLv || consumable.type !== 'utility'
            || !Number.isSafeInteger(consumable.cantidad) || consumable.cantidad <= 0) {
            throw new BadRequestException('El material seleccionado para cambiar itemLv no es válido o no está disponible');
        }
        const previousItemLv = item.itemLv;
        item.itemLv = this.rng.randomNumberInRange(EQUIP_RULES.MIN_ITEM_LV, EQUIP_RULES.MAX__NORMAL_ITEM_LV);
        this.bonuses.updateItemWeightAndRarity(item);
        const inventory = new Inventory(structuredClone(character.inventario));
        const updatedItems = inventory.consumeItems([{ id: consumable.id, idItem: consumable.idItem, cantidad: 1 }]);
        const inventario = inventory.getInventory().map(entry => entry.id === item.id ? item : entry);
        return { changes: { inventario }, response: {
            item, updatedItems, previousItemLv, operation: 'reroll_itemlv', outcome: 'success',
        } };
    }

    /** Cambia los implícitos aleatorios por referencias distintas; consume una Esencia Arcana sin tirada de éxito. */
    changeRandomImplicitBonuses(character: CharacterPersistence,
        request: ChangeRandomImplicitRequest): EnchantActionResult<ChangeRandomImplicitResponse> {
        const item = this.getEquipment(character, request.itemId);
        if (item.randomImplicitBonus.length === 0) {
            throw new BadRequestException('El equipo no tiene bonus implícitos aleatorios para cambiar');
        }
        if (item.sub_type_equip !== 'arma') {
            throw new BadRequestException('Solo las armas admiten bonus implícitos aleatorios');
        }
        const consumable = this.getConsumable(character.inventario, this.getMaterial(item, 'change_random_implicit'));
        const excludedRefs = [...item.randomImplicitBonus, ...item.implicitBonus, ...item.explicitBonus]
            .map(bonus => bonus.bonusRef);
        try {
            item.randomImplicitBonus = this.items.generateRandomImplicitBonus(
                item.lvReq, item.upgradeLv, item.sub_type_equip, excludedRefs,
            );
        } catch (error) {
            throw new BadRequestException(error instanceof Error ? error.message : 'No se pudieron generar los implícitos');
        }
        this.bonuses.updateItemWeightAndRarity(item);
        const inventory = new Inventory(structuredClone(character.inventario));
        const updatedItems = inventory.consumeItems([{ id: consumable.id, idItem: consumable.idItem, cantidad: 1 }]);
        const inventario = inventory.getInventory().map(entry => entry.id === item.id ? item : entry);
        return { changes: { inventario }, response: {
            item, updatedItems, operation: 'change_random_implicit', outcome: 'success',
        } };
    }

    /** Intenta añadir explícitos hasta cuatro con la chance configurada; el par requiere dos espacios. */
    addExplicitBonus(character: CharacterPersistence, request: EnchantItemRequest): EnchantActionResult {
        return this.execute(character, request, 'add_explicit');
    }

    /** Intenta añadir el quinto con la chance configurada; exige exactamente cuatro bonus previos. */
    addFifthBonus(character: CharacterPersistence, request: EnchantItemRequest): EnchantActionResult {
        return this.execute(character, request, 'add_fifth');
    }

    /** Intenta añadir un bonus 6/7 con la misma chance que los explícitos, respetando su máximo. */
    addBonus6_7(character: CharacterPersistence, request: EnchantItemRequest): EnchantActionResult {
        return this.execute(character, request, 'add_6_7');
    }

    /** Reemplaza los explícitos libres conservando los bloqueados y la cantidad total, sin fallo de éxito. */
    changeExplicitBonuses(character: CharacterPersistence, request: EnchantItemRequest): EnchantActionResult {
        return this.execute(character, request, 'change_explicit');
    }

    /** Reemplaza todos los bonus 6/7 manteniendo su cantidad y sin fallo de éxito. */
    changeBonuses6_7(character: CharacterPersistence, request: EnchantItemRequest): EnchantActionResult {
        return this.execute(character, request, 'change_6_7');
    }

    /** Valida antes de sortear y devuelve equipo y consumo como un solo cambio de inventario. */
    private execute(character: CharacterPersistence, request: EnchantItemRequest, operation: EnchantOperation): EnchantActionResult {
        const item = this.getEquipment(character, request.itemId);
        const specialBonuses = operation === 'add_6_7' || operation === 'change_6_7';
        if (!specialBonuses && item.legendary) throw new BadRequestException('Los equipos legendarios no admiten cambios de bonus explícitos');
        const current = specialBonuses ? item.bonus6_7 : item.explicitBonus;
        const limit = specialBonuses ? EQUIP_RULES.MAX_6_7_BONUS : EQUIP_RULES.MAX_EXPLICIT_BONUS;
        if (current.length > limit) throw new BadRequestException('El equipo supera el límite de bonus');
        const changing = operation === 'change_explicit' || operation === 'change_6_7';
        if (changing && current.length === 0) throw new BadRequestException('El equipo no tiene bonus para cambiar');
        const lockedPair = !specialBonuses && current.some(bonus => bonus.blocked === true &&
            (bonus.bonusRef === 'media' || bonus.bonusRef === 'habilidad'));
        const locked = specialBonuses ? [] : current.filter(bonus => bonus.blocked === true ||
            (lockedPair && (bonus.bonusRef === 'media' || bonus.bonusRef === 'habilidad')));
        if (changing && locked.length === current.length) throw new BadRequestException('Todos los bonus están bloqueados');
        if (operation === 'add_explicit' && current.length >= ENCHANT_CONFIG.regularBonusLimit) {
            throw new BadRequestException('Para añadir el quinto bonus debes usar la acción y el material correspondientes');
        }
        if (operation === 'add_fifth' && current.length !== ENCHANT_CONFIG.regularBonusLimit) {
            throw new BadRequestException('El equipo debe tener exactamente cuatro bonus explícitos');
        }
        if (operation === 'add_6_7' && current.length >= limit) throw new BadRequestException('El equipo ya tiene el máximo de bonus 6/7');
        const consumable = this.getConsumable(character.inventario, this.getMaterial(item, operation));
        const addition = !changing;
        const chance = ENCHANT_CONFIG.additionSuccessChance;
        if (addition && (!Number.isFinite(chance) || chance < 0 || chance > 100)) {
            throw new InternalServerErrorException('Probabilidad de adición de bonus inválida');
        }
        const category: BonusCategory = specialBonuses ? { type: 'bonus6_7' } : { type: 'generic', tier: 1 };
        const exclusions = specialBonuses ? [] : [...item.implicitBonus, ...item.randomImplicitBonus];
        let generated: BonusInItem[];
        try {
            if (changing) {
                const replacements = this.bonuses.generatorBonus(category, [...exclusions, ...locked], item.itemLv, 'normal', limit,
                    'random', item.sub_type_equip, current.length - locked.length, item.especial);
                let next = 0;
                generated = current.map(bonus => locked.includes(bonus) ? bonus : replacements[next++]);
            } else {
                const additionLimit = operation === 'add_explicit' ? ENCHANT_CONFIG.regularBonusLimit : limit;
                const added = this.generator.generateBonus(category, [...exclusions, ...current], item.itemLv,
                    'normal', item.sub_type_equip, additionLimit - current.length, item.especial);
                generated = [...current, ...added];
            }
        } catch (error) {
            throw new BadRequestException(error instanceof Error ? error.message : 'No se pudieron generar los bonus');
        }
        // Se genera antes de sortear el éxito para no cobrar intentos con una configuración sin candidatos.
        const success = !addition || this.rng.rollChance(chance);
        if (success) {
            const entity = new Equip(item);
            if (specialBonuses) entity.insert6_7Bonus(generated);
            else entity.insertExplicitBonus(generated);
            this.bonuses.updateItemWeightAndRarity(item);
        }
        const inventory = new Inventory(structuredClone(character.inventario));
        const updatedItems = inventory.consumeItems([{ id: consumable.id, idItem: consumable.idItem, cantidad: 1 }]);
        const inventario = inventory.getInventory().map(entry => entry.id === item.id ? item : entry);
        return { changes: { inventario }, response: { item, updatedItems, operation, outcome: success ? 'success' : 'failed' } };
    }

    /** Solo acepta equipo en inventario y valida los datos necesarios para generar sus bonus. */
    private getEquipment(character: CharacterPersistence, id: string): EnchantEquipment {
        const item = character.inventario.find(entry => entry.id === id);
        if (!item) throw new NotFoundException('El equipo no está en el inventario');
        if (item.type !== 'equip') throw new BadRequestException('El ítem debe ser equipo');
        if (!Number.isSafeInteger(item.lvReq) || item.lvReq < 0 || !Number.isSafeInteger(item.itemLv) || item.itemLv < 0
            || !Array.isArray(item.explicitBonus) || !Array.isArray(item.bonus6_7)
            || !Array.isArray(item.implicitBonus) || !Array.isArray(item.randomImplicitBonus)) {
            throw new BadRequestException('Los datos del equipo no son válidos');
        }
        return this.bonuses.updateItemWeightAndRarity(structuredClone(item));
    }

    /** Selecciona el material por acción; nivel 15 inclusive pertenece al grupo de nivel bajo. */
    private getMaterial(item: EnchantEquipment, operation: EnchantOperation): IdItemList {
        const group = item.lvReq <= ENCHANT_CONFIG.lowLevelMax ? 'low' : 'high';
        switch (operation) {
            case 'add_explicit': return ENCHANT_CONFIG.add[group];
            case 'change_explicit': return ENCHANT_CONFIG.change[group];
            case 'add_fifth': return ENCHANT_CONFIG.fifth;
            case 'add_6_7': return ENCHANT_CONFIG.add6_7;
            case 'change_6_7': return ENCHANT_CONFIG.change6_7;
            case 'change_random_implicit': return ENCHANT_CONFIG.changeRandomImplicit[group];
            case 'reroll_itemlv': return ENCHANT_CONFIG.rerollItemLv;
            case 'lock_bonus': return ENCHANT_CONFIG.lockBonus;
            case 'unlock_bonus': return ENCHANT_CONFIG.unlockBonus;
        }
    }

    /** Busca una unidad válida, priorizando el stack más pequeño. */
    private getConsumable(inventory: InventoryItem[], idItem: IdItemList): InventoryItem {
        const item = inventory.filter(entry => entry.idItem === idItem && entry.type === 'utility'
            && Number.isSafeInteger(entry.cantidad) && entry.cantidad > 0)
            .sort((a, b) => (a.type === 'utility' ? a.cantidad : 0) - (b.type === 'utility' ? b.cantidad : 0))[0];
        if (!item) throw new BadRequestException(`No tienes el material requerido: ${idItem}`);
        return item;
    }
}
