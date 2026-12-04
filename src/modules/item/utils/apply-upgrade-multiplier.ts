import type { UpgradeLv } from 'netim2-shared';
import { UPGRADE_MULTIPLIER } from '../config/scaling/upgrade-multiplayer.config';

/** Reconstruye el valor desde +0 aplicando cada mejora sobre el entero anterior. */
export function applyUpgradeMultiplier(baseStat: number, upgradeLv: UpgradeLv): number {
    if (!Number.isSafeInteger(upgradeLv) || upgradeLv < 0 || !Object.hasOwn(UPGRADE_MULTIPLIER, upgradeLv)) {
        throw new Error(`No existe multiplicador para upgrade +${upgradeLv}`);
    }
    let value = baseStat;
    for (let level = 0; level <= upgradeLv; level++) {
        const multiplier = UPGRADE_MULTIPLIER[level as UpgradeLv];
        if (!Number.isFinite(multiplier) || multiplier <= 0) {
            throw new Error(`No existe multiplicador válido para upgrade +${level}`);
        }
        value = Math.round(value * multiplier);
    }
    return value;
}
