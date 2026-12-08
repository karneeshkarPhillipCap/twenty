/* @license Enterprise */

import { type BillingPriceEntity } from 'src/engine/core-modules/billing/entities/billing-price.entity';
import { BillingProductKey } from 'src/engine/core-modules/billing/enums/billing-product-key.enum';
import { type SubscriptionInterval } from 'src/engine/core-modules/billing/enums/billing-subscription-interval.enum';
import { isSellableCatalogPrice } from 'src/engine/core-modules/billing/utils/is-sellable-catalog-price.util';

const getCentsPerMicroCredit = (price: BillingPriceEntity): number =>
  Number(price.unitAmount) / Number(price.metadata?.credit_amount);

export const findCreditOneTimeTopUpPrice = ({
  catalogPrices,
  interval,
  currency,
}: {
  catalogPrices: BillingPriceEntity[];
  interval: SubscriptionInterval;
  currency: string;
}): BillingPriceEntity | undefined =>
  catalogPrices
    .filter(
      (price) =>
        price.billingProduct?.metadata?.productKey ===
          BillingProductKey.RESOURCE_CREDIT &&
        isSellableCatalogPrice(price) &&
        price.interval === interval &&
        price.currency.toUpperCase() === currency.toUpperCase() &&
        Number(price.unitAmount) > 0 &&
        Number(price.metadata?.credit_amount) > 0,
    )
    .sort((a, b) => getCentsPerMicroCredit(a) - getCentsPerMicroCredit(b))[0];
