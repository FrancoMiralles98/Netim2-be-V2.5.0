import { Injectable } from "@nestjs/common";
import { MobModel } from "src/modules/mob/schema/mob.schema";
import { RARE_BONUS_QUANTITY_MULTIPLIER, RARE_QUALITY_MULTIPLIER } from "../config/equip/equip-item-rarity-multiplier.config";
import { RngService } from "src/modules/shared/services/rng.service";
import { EQUIP_ITEM_DROP_GENERATION_CONFIG } from "../config/equip/equip-item-drop-generation.config";
import { BonusService } from "src/modules/bonus/bonus.service";
import { EQUIP_RULES } from "src/modules/item/config/items-rule.const";
import { ItemService } from "src/modules/item/item.service";
import { EquipType } from "netim2-shared";
import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';
import { EQUIP_STONE_SLOTS_CHANCE_CONFIG } from '../config/equip/equip-stone-slots-chance.config';

@Injectable()
export class EquipItemDropService {
    constructor(
        private rngService: RngService,
        private bonusService: BonusService,
        private itemService: ItemService,
    ) { }

    /**
    * Genera la versión final de un equipo obtenido como drop.
    *
    * se determinan la calidad del drop y la cantidad de
    * bonus explícitos que podrá recibir el ítem, aplicando los modificadores
    * correspondientes al bonus de rareza proporcionado.
    *
    * Se sortean los slots de piedras según la calidad, respetando maxSlots.
    * Posteriormente se generan los bonus implícitos aleatorios del equipo,
    * se crean los bonus explícitos respetando las reglas de generación
    * configuradas y se recalculan el peso y la rareza del equipo final.
    *
    * @param baseItem Equipo base sobre el cual se generarán los bonus finales.
    * @param mob Enemigo responsable del drop.
    * @param rareBonusValue Valor total de bonus de rareza aplicado al cálculo.
    *
    * @returns Equipo completamente generado con bonus implícitos y explícitos.
    */
    generateFinalItem(baseItem: EquipType, mob: MobModel, rareBonusValue: number): EquipType {
        const config = EQUIP_ITEM_DROP_GENERATION_CONFIG[mob.enemie_type][mob.dificultad]

        const qualityChance = this.applyRareFrequencyBonus(
            config.qualityChance,
            RARE_QUALITY_MULTIPLIER,
            rareBonusValue,
        )

        const quantityBonusChance = this.applyRareFrequencyBonus(
            config.quantityBonusChance,
            RARE_BONUS_QUANTITY_MULTIPLIER,
            rareBonusValue,
        )

        const quality = this.rngService.pickWeightedResult(qualityChance)
        const quantityBonus = Number(this.rngService.pickWeightedResult(quantityBonusChance))
        baseItem.slot = this.rollStoneSlots(baseItem.maxSlots, quality)

        baseItem.randomImplicitBonus = this.itemService.generateRandomImplicitBonus(
            baseItem.lvReq,
            baseItem.upgradeLv,
            baseItem.sub_type_equip
        )

        const explicitBonus = this.bonusService.generatorBonus(
            { type: 'generic', tier: 1 },
            [...baseItem.randomImplicitBonus,...baseItem.implicitBonus],
            baseItem.itemLv,
            quality,
            EQUIP_RULES.MAX_EXPLICIT_BONUS,
            'random',
            baseItem.sub_type_equip,
            quantityBonus,
            baseItem.especial
        )

        baseItem.explicitBonus = explicitBonus
        return this.bonusService.updateItemWeightAndRarity(baseItem)
    }

    /** Sortea únicamente cantidades válidas; una configuración incompleta se rechaza. */
    private rollStoneSlots(maxSlots: number, quality: ItemBonusQuality): number {
        if (!Number.isSafeInteger(maxSlots) || maxSlots < 0) {
            throw new Error('maxSlots debe ser un entero no negativo');
        }
        if (maxSlots === 0) return 0;
        const config: Readonly<Record<number, number>> = EQUIP_STONE_SLOTS_CHANCE_CONFIG[quality];
        const weights: Record<string, number> = {};
        for (let slot = 0; slot <= maxSlots; slot++) {
            const weight = config[slot];
            if (!Number.isFinite(weight) || weight < 0) {
                throw new Error(`No hay una probabilidad válida de ${slot} slots para la calidad ${quality}`);
            }
            weights[String(slot)] = weight;
        }
        return Number(this.rngService.pickWeightedResult(weights));
    }

    /**
    * Aplica un bonus de frecuencia sobre una tabla de pesos ponderados.
    *
    * Permite aumentar progresivamente la frecuencia de aparición de
    * determinados resultados según una configuración de multiplicadores
    * y el valor de frecuencia rara proporcionado.
    *
    * El método es genérico y puede utilizarse para:
    * - Calidad de equipamiento (`normal`, `magic`, `rare`, etc.).
    * - Cantidad de bonus explícitos.
    *
    * Funcionamiento:
    *
    * - Si `rareBonusValue` es 0, los pesos permanecen sin cambios.
    * - Si `rareBonusValue` es 100, se aplica el multiplicador completo
    *   definido en `multiplierConfig`.
    * 
    * @typeParam T Tipo de clave utilizada por la tabla de pesos.
    *
    * @param weights Tabla de pesos original.
    * @param multiplierConfig Multiplicadores aplicables a cada resultado.
    * @param rareBonusValue Valor de frecuencia rara expresado en porcentaje.
    *
    * @returns Nueva tabla de pesos con los modificadores aplicados.
    */
    private applyRareFrequencyBonus<T extends string | number>(
        weights: Partial<Record<T, number>>,
        multiplierConfig: Partial<Record<T, number>>,
        rareBonusValue: number,
    ): Partial<Record<T, number>> {
        const updatedWeights = { ...weights }

        for (const [key, multiplier] of Object.entries(multiplierConfig) as Array<[T, number]>) {
            const currentWeight = updatedWeights[key]

            if (currentWeight === undefined) {
                continue
            }

            updatedWeights[key] = currentWeight * (1 + ((multiplier - 1) * rareBonusValue / 100))
        }

        return updatedWeights
    }
}
