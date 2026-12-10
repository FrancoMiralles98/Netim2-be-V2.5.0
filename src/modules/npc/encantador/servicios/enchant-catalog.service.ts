import { BadRequestException, Injectable } from '@nestjs/common';
import { BONUS_LIST } from '../../../bonus/const/bonus-list.cons';
import { ENCHANT_EQUIPMENT_TYPES } from '../config/enchant.config';
import type { GetEnchantBonusesRequest, GetEnchantBonusesResponse } from 'netim2-shared';

/** Consulta el catálogo por tipo de equipo sin acceder a personajes ni inventarios. */
@Injectable()
export class EnchantCatalogService {
    /** Devuelve copias completas de los genéricos por tier y los bonus 6/7 válidos para el tipo. */
    getBonuses(request: GetEnchantBonusesRequest): GetEnchantBonusesResponse {
        if (!ENCHANT_EQUIPMENT_TYPES.includes(request?.subTypeEquip)) {
            throw new BadRequestException('Tipo de equipo inválido');
        }
        const result: GetEnchantBonusesResponse = {
            subTypeEquip: request.subTypeEquip,
            tiers: { 1: [], 2: [], 3: [], 4: [] },
            bonus6_7: [],
        };
        for (const bonus of BONUS_LIST) {
            if (!bonus.valid.includes(request.subTypeEquip)) continue;
            if (bonus.category.type === 'generic') {
                result.tiers[bonus.category.tier].push({ ...bonus, category: bonus.category });
            } else if (bonus.category.type === 'bonus6_7') {
                result.bonus6_7.push({ ...bonus, category: bonus.category });
            }
        }
        return structuredClone(result);
    }
}
