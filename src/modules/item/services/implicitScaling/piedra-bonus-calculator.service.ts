import { Injectable } from '@nestjs/common';
import { PIEDRA_PATTERN_SCALE_CONFIG } from '../../config/scaling/piedra-pattern-scale.config';
import type { PiedraPatternScaleType, PiedraUpgradeLv } from '../../types/config/piedra-scale.types';

/** Calcula implícitos de piedras sin utilizar los patrones del equipo. */
@Injectable()
export class PiedraBonusCalculatorService {
    /** Obtiene el valor exacto del patrón; rechaza mejoras fuera de +0 a +7 y valores inválidos. */
    calculatePiedraBonus(upgradeLv: number, patternScale: PiedraPatternScaleType): number {
        if (!Number.isInteger(upgradeLv) || upgradeLv < 0 || upgradeLv > 7) {
            throw new Error('El escalado de piedras solo admite mejoras de +0 a +7');
        }
        const value = PIEDRA_PATTERN_SCALE_CONFIG[patternScale]?.[upgradeLv as PiedraUpgradeLv];
        if (value === undefined || !Number.isFinite(value)) {
            throw new Error(`No se encuentra un valor válido para el patrón de piedras ${patternScale} en +${upgradeLv}`);
        }
        return value;
    }
}
