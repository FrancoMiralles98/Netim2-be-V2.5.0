import type { ItemDetailsQuery, RewardOptions } from 'netim2-shared';

/** Extensión provisional de la consulta compartida para resolver recompensas completas. */
export type ItemRewardDetailsQuery = ItemDetailsQuery & { rewardOptions?: RewardOptions };
export type ItemRewardDetailsRequest = { items: ItemRewardDetailsQuery[] };
