import { BadRequestException, Injectable } from '@nestjs/common';
import type { GetItemsResponse } from 'netim2-shared';
import { ItemService } from '../item.service';
import { ItemRewardService } from '../../shared/services/item-reward.service';
import type { ItemRewardDetailsRequest } from '../types/item-details-request.type';

/** Resuelve vistas previas con las mismas opciones utilizadas al entregar recompensas. */
@Injectable()
export class ItemDetailsService {
    constructor(private readonly items: ItemService, private readonly rewards: ItemRewardService) {}

    /** Mantiene las consultas existentes y aplica RewardOptions sin modificar el catálogo. */
    getItems(request: ItemRewardDetailsRequest): GetItemsResponse {
        const items = this.items.getItems(request);
        return items.map((item, index) => {
            const query = request.items[index];
            if (query.rewardOptions === undefined) return item;
            if (query.upgradeLv !== undefined || query.quantity !== undefined) {
                throw new BadRequestException('Usá rewardOptions o upgradeLv/quantity, sin combinarlos');
            }
            if (!query.rewardOptions || typeof query.rewardOptions !== 'object' || Array.isArray(query.rewardOptions)) {
                throw new BadRequestException('rewardOptions debe ser un objeto');
            }
            return this.rewards.apply(item, query.rewardOptions);
        });
    }
}
