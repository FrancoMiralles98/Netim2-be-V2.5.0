import { Injectable } from "@nestjs/common";
import { BonusCategory, BonusInItem, BonusRefKeys } from "netim2-shared";
import { BONUS_LIST } from "src/modules/bonus/const/bonus-list.cons";

@Injectable()
export class BonusSharedService {

    /**
    * Transforma una referencia de bonus y su valor en una estructura {@link BonusInItem},
    * completando automáticamente la información descriptiva del bonus a partir de {@link BONUS_LIST}.
    *
    * Con categoría explícita solo acepta coincidencias de esa categoría.
    * Sin categoría prioriza la definición genérica; si no existe, exige una única
    * coincidencia. Nunca resuelve definiciones ambiguas por el orden del catálogo.
    *
    * @param bonusRefKey - Identificador único del bonus a transformar.
    * @param bonusValue - Valor del bonus. Puede ser un número fijo o un rango `{ min, max }`.
    *
    * @returns Objeto {@link BonusInItem} listo para ser utilizado en ítems, generación de bonus o cálculos.
    *
    * @throws {Error} Si no existe una definición para el bonus indicado en {@link BONUS_LIST}.
    */
    transformToBonusInItem(
        bonusRefKey: BonusRefKeys,
        bonusValue: BonusInItem['bonusValue'],
        origin: BonusInItem['origin'],
        category?: BonusCategory['type']
    ): BonusInItem {
        
        const matches = BONUS_LIST.filter(bonus => bonus.bonus_ref_name === bonusRefKey &&
            (category === undefined || bonus.category.type === category))
        const genericMatches = matches.filter(bonus => bonus.category.type === 'generic')
        const candidates = category === undefined && genericMatches.length > 0 ? genericMatches : matches
        if (candidates.length > 1) {
            throw new Error(`Definición de bonus ambigua: ${bonusRefKey}; especifica una categoría única`)
        }
        const bonusInfo = candidates[0]

        if (!bonusInfo) {
            throw new Error(`No se encuentra la informacion del bonus ref: ${bonusRefKey}`)
        }

        return {
            bonusFullName: bonusInfo.full_name,
            bonusRef: bonusRefKey,
            bonusValue,
            displayFormat: bonusInfo.displayFormat,
            category: structuredClone(bonusInfo.category),
            effects: structuredClone(bonusInfo.effects),
            origin
        }
    }
}
