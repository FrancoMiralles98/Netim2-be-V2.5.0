import { Injectable } from '@nestjs/common';
import type { BonusRefKeys, BonusType, EquipType, subTypeEquip } from 'netim2-shared';
import { EQUIP_RULES } from '../../item/config/items-rule.const';
import { ITEM_WEIGHT_RARITY_CONFIG } from '../config/item-weight-rarity.config';
import { MEDIA_HABILIDAD_ROLL_CONFIG } from '../config/media-habilidad-roll.config.';
import { BONUS_LIST } from '../const/bonus-list.cons';
import type { ItemWeightRating, ItemWeightRarity, ItemWeightRarityConfig } from 'netim2-shared';
import { BonusWeightService } from './bonus-weight.service';
import { ItemLevelScalingService } from './generateBonus/item-level-scaling.service';

type RatedEquipment = Pick<EquipType, 'sub_type_equip' | 'itemLv' | 'implicitBonus' | 'randomImplicitBonus' | 'explicitBonus'>;
type MaximumWeightEquipment = Omit<RatedEquipment, 'explicitBonus'>;

/** Valora datos de equipo ya hidratados, sin modificar bonus ni persistir resultados. */
@Injectable()
export class ItemWeightRarityService {
    constructor(
        private readonly weights: BonusWeightService,
        private readonly scaling: ItemLevelScalingService,
    ) {}

    /** Usa el peso indicado o lo recalcula desde los explícitos si no se proporciona. */
    evaluate(item: RatedEquipment, weight = this.weights.getBonusWeight(item.explicitBonus)): ItemWeightRating {
        if (!Number.isFinite(weight)) throw new Error('El peso del equipo debe ser finito');
        if (!Number.isSafeInteger(item.itemLv) || item.itemLv < 0) throw new Error('El itemLv debe ser un entero no negativo');
        const maxWeight = this.getReferenceMaximumWeight(item.sub_type_equip);
        const percentage = maxWeight > 0 ? Math.max(0, Math.min(100, weight / maxWeight * 100)) : 0;
        let rarity: ItemWeightRarity = 'Comun';
        const config: ItemWeightRarityConfig = ITEM_WEIGHT_RARITY_CONFIG;
        for (const name of Object.keys(config) as ItemWeightRarity[]) {
            const threshold = config[name];
            if (threshold.minPercentageExclusive
                ? percentage > threshold.minPercentage
                // El porcentaje está entre 0 y 100; tolera únicamente el error de coma flotante del cociente.
                : percentage + Number.EPSILON * 100 >= threshold.minPercentage) rarity = name;
        }
        return { rarity, weight, maxWeight, percentage };
    }

    /** Referencia única por tipo a ItemLv 100: no depende del ItemLv ni de los implícitos de la instancia. */
    getReferenceMaximumWeight(subTypeEquip: subTypeEquip): number {
        return this.getMaximumWeight({ sub_type_equip: subTypeEquip,
            itemLv: EQUIP_RULES.MAX__NORMAL_ITEM_LV, implicitBonus: [], randomImplicitBonus: [] });
    }

    /** Umbrales mínimos de referencia a itemLv 100, sin implícitos; Magico exige superar su umbral 0. */
    getMinimumRarityWeights(subTypeEquip: subTypeEquip): Record<ItemWeightRarity, number> {
        const maxWeight = this.getReferenceMaximumWeight(subTypeEquip);
        return Object.fromEntries(Object.entries(ITEM_WEIGHT_RARITY_CONFIG).map(([rarity, threshold]) =>
            [rarity, maxWeight * threshold.minPercentage / 100],
        )) as Record<ItemWeightRarity, number>;
    }

    /** Calcula el máximo de cinco explícitos según tipo, itemLv y exclusiones por implícitos. */
    getMaximumWeight(item: MaximumWeightEquipment): number {
        if (!Number.isSafeInteger(item.itemLv) || item.itemLv < 0) {
            throw new Error('El itemLv debe ser un entero no negativo');
        }
        const excluded = new Set([...item.implicitBonus, ...item.randomImplicitBonus].map(bonus => bonus.bonusRef));
        const candidates = BONUS_LIST.filter(bonus => bonus.category.type === 'generic' &&
            bonus.valid.includes(item.sub_type_equip) && !excluded.has(bonus.bonus_ref_name));
        // Solo una definición por referencia: escoger el tier de mayor peso escalado.
        const ordinary = new Map<BonusRefKeys, number>();
        for (const bonus of candidates) {
            if (this.isPairRef(bonus.bonus_ref_name)) continue;
            const weight = this.scaledWeight(bonus, bonus.values.max, item.itemLv);
            ordinary.set(bonus.bonus_ref_name, Math.max(ordinary.get(bonus.bonus_ref_name) ?? 0, weight));
        }
        const sorted = [...ordinary.values()].sort((a, b) => b - a);
        const sumBest = (slots: number) => sorted.slice(0, slots).reduce((sum, weight) => sum + weight, 0);
        const slots = EQUIP_RULES.MAX_EXPLICIT_BONUS;
        let maximum = sumBest(slots);

        // El par ocupa dos espacios; su peso es el positivo duplicado y el negativo no cuenta.
        if (!excluded.has('media') && !excluded.has('habilidad')) {
            for (const main of candidates) {
                if (!this.isPairRef(main.bonus_ref_name) || main.category.type !== 'generic') continue;
                const mainRef = main.bonus_ref_name;
                const counterRef = mainRef === 'media' ? 'habilidad' : 'media';
                const tier = main.category.tier;
                const counter = candidates.find(bonus => bonus.bonus_ref_name === counterRef &&
                    bonus.category.type === 'generic' && bonus.category.tier === tier);
                if (!counter) continue;
                for (const roll of MEDIA_HABILIDAD_ROLL_CONFIG[mainRef]) {
                    if (roll.probability <= 0) continue;
                    const counterRoll = MEDIA_HABILIDAD_ROLL_CONFIG[counterRef].find(entry => entry.tier === roll.tier);
                    if (!counterRoll) throw new Error('No existe el rango de la contrapartida media/habilidad');
                    const pairWeight = this.scaledWeight(main, roll.maxValue, item.itemLv);
                    maximum = Math.max(maximum, sumBest(slots - 2) + pairWeight);
                }
            }
        }
        return maximum;
    }

    private scaledWeight(definition: BonusType, value: number, itemLv: number): number {
        return this.weights.getBonusWeight([{
            bonusFullName: definition.full_name,
            bonusRef: definition.bonus_ref_name,
            category: definition.category,
            bonusValue: this.scaling.applyItemLevelScalingToBonus(value, itemLv),
            effects: definition.effects,
            displayFormat: definition.displayFormat,
            origin: 'random',
        }]);
    }

    private isPairRef(ref: BonusRefKeys): ref is 'media' | 'habilidad' {
        return ref === 'media' || ref === 'habilidad';
    }
}
