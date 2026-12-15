import { ArgumentMetadata, BadRequestException, ParseArrayPipe } from '@nestjs/common';
import { SellShopItemDto } from './shop.dto';

/** Valida el array y cada selección antes de cargar el personaje. */
export class SellShopItemsPipe extends ParseArrayPipe {
    constructor() {
        super({ items: SellShopItemDto, whitelist: true });
    }

    async transform(value: unknown, metadata: ArgumentMetadata): Promise<SellShopItemDto[]> {
        if (!Array.isArray(value) || value.length === 0 ||
            value.some(entry => !entry || typeof entry !== 'object' || Array.isArray(entry))) {
            throw new BadRequestException('La venta debe ser un array no vacío de ítems');
        }
        return super.transform(value, metadata);
    }
}
