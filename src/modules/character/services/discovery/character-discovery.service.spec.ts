import { BadRequestException } from '@nestjs/common';
import { IdMob } from 'netim2-shared';
import { BASE_DISCOVERY_WORLD } from '../../const/characterProps/base-discovery-world.const';
import { CharacterDiscoveryService } from './character-discovery.service';

describe('CharacterDiscoveryService', () => {
    const service = new CharacterDiscoveryService();

    it.each(['mob', 'boss'] as const)('actualiza con el mayor valor sin acumular al repetir %s', type => {
        const source = { ...BASE_DISCOVERY_WORLD, city1: 3, city2: 10 };
        const before = structuredClone(source);
        const updated = service.updateDiscovery(source, IdMob.PERRO_SALVAJE, 8, 'city1', type);
        expect(updated).toEqual({ ...source, city1: 8 });
        expect(service.updateDiscovery(updated, IdMob.PERRO_SALVAJE, 8, 'city1', type)).toEqual(updated);
        expect(service.updateDiscovery(updated, IdMob.PERRO_SALVAJE, 2, 'city1', type)).toEqual(updated);
        expect(source).toEqual(before);
    });

    it.each(['netim', 'raid'] as const)('ignora el descubrimiento de %s', type => {
        const source = { ...BASE_DISCOVERY_WORLD, city1: 3 };
        expect(service.updateDiscovery(source, IdMob.PERRO_SALVAJE, 99, 'city1', type)).toEqual(source);
    });

    it.each(['mazmorra_monos', 'cueva_araña', 'torre_demoniaca'] as const)('no añade la zona de dungeon %s al mundo abierto', zone => {
        expect(service.updateDiscovery(BASE_DISCOVERY_WORLD, IdMob.PERRO_SALVAJE, 99, zone, 'boss'))
            .toEqual(BASE_DISCOVERY_WORLD);
    });

    it('actualiza exclusivamente la zona donde apareció el enemigo', () => {
        const source = { ...BASE_DISCOVERY_WORLD, city1: 8, city2: 2 };
        expect(service.updateDiscovery(source, IdMob.PERRO_SALVAJE, 5, 'city2', 'mob'))
            .toEqual({ ...source, city2: 5 });
    });

    it.each([-1, 1.5, NaN, Infinity])('rechaza valores de descubrimiento inválidos: %s', discovery => {
        expect(() => service.updateDiscovery(BASE_DISCOVERY_WORLD, IdMob.PERRO_SALVAJE, discovery, 'city1', 'mob'))
            .toThrow(BadRequestException);
    });
});
