import { BadRequestException, Injectable } from '@nestjs/common';
import type { BonusInItem, EquipRewardOptions, EquipType, ItemDTO, RewardOptions } from 'netim2-shared';
import { BonusService } from '../../bonus/bonus.service';
import { RANDOM_IMPLICIT_BONUS_CONFIG } from '../../item/config/equip-implicit-bonus.config';
import { MAX_EQUIPMENT_FORGE_DURABILITY } from '../../item/config/equipment-forge.config';
import { EQUIP_RULES } from '../../item/config/items-rule.const';
import { ItemService } from '../../item/item.service';

/** Aplica opciones de recompensa sobre una copia del ítem, sin crear instancias ni persistir. */
@Injectable()
export class ItemRewardService {
    constructor(private readonly items: ItemService, private readonly bonuses: BonusService) {}

    /**
     * Personaliza un ítem completo y devuelve una copia con sus datos derivados actualizados.
     * Cambiar upgradeLv recalcula los implícitos; cambiar itemLv no vuelve a escalar bonus.
     * Los equipos siempre reciben weight y rarity recalculados al finalizar.
     * @throws BadRequestException si la familia de opciones o sus límites son incompatibles.
     */
    apply<T extends ItemDTO>(item: T, options?: RewardOptions): T {
        const result = structuredClone(item);
        if (options) {
            switch (options.type) {
                case 'equip':
                    if (result.type !== 'equip') throw new BadRequestException('La recompensa requiere un equipo');
                    this.applyEquipment(result, options);
                    break;
                case 'piedra':
                    if (result.type !== 'utility' || result.type_utility !== 'piedra') {
                        throw new BadRequestException('La recompensa requiere una piedra');
                    }
                    if (options.upgradeLv !== undefined) {
                        this.assertInteger(options.upgradeLv, 0, result.upgradeMax, 'upgradeLv');
                        result.upgradeLv = options.upgradeLv;
                        this.items.getUpdatedImplicitBonus(result);
                    }
                    break;
                case 'generic_utility':
                    if (result.type !== 'utility' || result.type_utility === 'piedra') {
                        throw new BadRequestException('La recompensa requiere una utilidad que no sea piedra');
                    }
                    if (options.cantidad !== undefined) {
                        this.assertInteger(options.cantidad, 1, result.maxCantidad, 'cantidad');
                        result.cantidad = options.cantidad;
                    }
                    break;
                default:
                    throw new BadRequestException('Tipo de opciones de recompensa inválido');
            }
        }
        if (result.type === 'equip') this.bonuses.updateItemWeightAndRarity(result);
        return result;
    }

    /** Valida y aplica primero el estado; después actualiza lo que depende de la mejora. */
    private applyEquipment(item: EquipType, options: EquipRewardOptions): void {
        const superficial = options.superficial;
        if (superficial?.itemLv !== undefined) {
            this.assertInteger(superficial.itemLv, EQUIP_RULES.MIN_ITEM_LV, Number.MAX_SAFE_INTEGER, 'itemLv');
            item.itemLv = superficial.itemLv;
        }
        if (superficial?.slot !== undefined) {
            this.assertInteger(superficial.slot, 0, item.maxSlots, 'slot');
            item.slot = superficial.slot;
        }
        if (superficial?.upgradeLv !== undefined) {
            this.assertInteger(superficial.upgradeLv, 0, item.upgradeMax, 'upgradeLv');
            item.upgradeLv = superficial.upgradeLv;
        }
        if (superficial?.especial !== undefined) {
            if (typeof superficial.especial !== 'boolean') throw new BadRequestException('especial debe ser booleano');
            item.especial = superficial.especial;
        }
        if (superficial?.forge !== undefined) {
            this.assertInteger(superficial.forge.durability, 0, MAX_EQUIPMENT_FORGE_DURABILITY, 'forge.durability');
            item.forge = structuredClone(superficial.forge);
        }
        this.applyBonuses(item, options.bonus);
        if (options.piedras !== undefined) {
            if (!Array.isArray(options.piedras)) throw new BadRequestException('piedras debe ser un array');
            item.piedras = structuredClone(options.piedras);
        }
        if ((options.piedras !== undefined || superficial?.slot !== undefined) &&
            item.piedras.length > Math.min(item.slot, item.maxSlots)) {
            throw new BadRequestException('Las piedras de recompensa superan los espacios del equipo');
        }
        if (superficial?.upgradeLv !== undefined) this.items.getUpdatedImplicitBonus(item);
    }

    /** Conserva los valores configurados de bonus; no los sortea ni los escala por itemLv. */
    private applyBonuses(item: EquipType, options: EquipRewardOptions['bonus']): void {
        if (!options) return;
        const limits = {
            randomImplicitBonus: Math.max(...RANDOM_IMPLICIT_BONUS_CONFIG.quantityByTier.map(entry => entry.quantity)),
            explicitBonus: EQUIP_RULES.MAX_EXPLICIT_BONUS,
            bonus6_7: EQUIP_RULES.MAX_6_7_BONUS,
            corruptExplicitBonus: EQUIP_RULES.MAX_CORRUPT_EXPLICIT_BONUS,
            corruptImplicitBonus: Number.MAX_SAFE_INTEGER,
        };
        for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
            const bonuses = options[key];
            if (bonuses === undefined) continue;
            if (!Array.isArray(bonuses) || bonuses.length > limits[key]) {
                throw new BadRequestException(`${key} supera la cantidad de bonus permitida`);
            }
            for (const bonus of bonuses) this.assertBonusValue(bonus);
            item[key] = structuredClone(bonuses);
        }
    }

    private assertBonusValue(bonus: BonusInItem): void {
        const value = bonus?.bonusValue;
        if (typeof value === 'number' ? Number.isFinite(value) :
            value && Number.isFinite(value.min) && Number.isFinite(value.max) && value.min <= value.max) return;
        throw new BadRequestException('El valor del bonus de recompensa no es válido');
    }

    /** Los límites se rechazan; nunca se recorta silenciosamente una recompensa. */
    private assertInteger(value: number, min: number, max: number, field: string): void {
        if (!Number.isSafeInteger(value) || !Number.isSafeInteger(max) || max < min || value < min || value > max) {
            throw new BadRequestException(`${field} debe ser un entero entre ${min} y ${max}`);
        }
    }
}
