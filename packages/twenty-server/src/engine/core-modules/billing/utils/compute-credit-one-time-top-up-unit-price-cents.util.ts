/* @license Enterprise */

import { INTERNAL_CREDITS_PER_DISPLAY_CREDIT } from 'twenty-shared/constants';

import { CREDIT_ONE_TIME_TOP_UP_PRICE_MARKUP_PERCENT } from 'src/engine/core-modules/billing/constants/credit-one-time-top-up-price-markup-percent.constant';
import { type BillingPriceEntity } from 'src/engine/core-modules/billing/entities/billing-price.entity';

const ONE_HUNDRED_PERCENT = BigInt(100);

export const computeCreditOneTimeTopUpUnitPriceCents = (
  price: Pick<BillingPriceEntity, 'unitAmount' | 'metadata'>,
): number => {
  const amount =
    BigInt(Number(price.unitAmount)) *
    BigInt(INTERNAL_CREDITS_PER_DISPLAY_CREDIT) *
    (ONE_HUNDRED_PERCENT + BigInt(CREDIT_ONE_TIME_TOP_UP_PRICE_MARKUP_PERCENT));
  const divisor =
    BigInt(Number(price.metadata?.credit_amount)) * ONE_HUNDRED_PERCENT;

  return Number((amount + divisor - BigInt(1)) / divisor);
};
