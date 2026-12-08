/* @license Enterprise */

import { type BillingPriceEntity } from 'src/engine/core-modules/billing/entities/billing-price.entity';
import { type BillingProductEntity } from 'src/engine/core-modules/billing/entities/billing-product.entity';
import { BillingProductKey } from 'src/engine/core-modules/billing/enums/billing-product-key.enum';
import { SubscriptionInterval } from 'src/engine/core-modules/billing/enums/billing-subscription-interval.enum';
import { findCreditOneTimeTopUpPrice } from 'src/engine/core-modules/billing/utils/find-credit-one-time-top-up-price.util';

const buildProduct = (
  overrides: Partial<Omit<BillingProductEntity, 'metadata'>> & {
    productKey?: BillingProductKey;
    isLegacy?: string;
  } = {},
): BillingProductEntity => {
  const {
    productKey = BillingProductKey.RESOURCE_CREDIT,
    isLegacy,
    ...rest
  } = overrides;

  return {
    active: true,
    metadata: { productKey, isLegacy },
    ...rest,
  } as BillingProductEntity;
};

const buildPrice = (
  overrides: Partial<BillingPriceEntity> & { creditAmountMicro?: string } = {},
): BillingPriceEntity => {
  const { creditAmountMicro = '20000000', ...rest } = overrides;

  return {
    stripePriceId: 'price_20',
    active: true,
    interval: SubscriptionInterval.Month,
    currency: 'USD',
    unitAmount: 2_000,
    metadata: { credit_amount: creditAmountMicro },
    billingProduct: buildProduct(),
    ...rest,
  } as BillingPriceEntity;
};

const findPrice = (catalogPrices: BillingPriceEntity[]) =>
  findCreditOneTimeTopUpPrice({
    catalogPrices,
    interval: SubscriptionInterval.Month,
    currency: 'USD',
  });

describe('findCreditOneTimeTopUpPrice', () => {
  it('takes the cheapest rate per credit, not the cheapest tier', () => {
    const price = findPrice([
      buildPrice({ stripePriceId: 'price_small', unitAmount: 2_000 }),
      buildPrice({
        stripePriceId: 'price_large',
        unitAmount: 5_000,
        creditAmountMicro: '100000000',
      }),
    ]);

    expect(price?.stripePriceId).toBe('price_large');
  });

  it('compares tiers spread over several resource credit products', () => {
    const price = findPrice([
      buildPrice({
        stripePriceId: 'price_free',
        unitAmount: null,
        creditAmountMicro: '5000000',
        billingProduct: buildProduct({ stripeProductId: 'prod_free' }),
      }),
      buildPrice({
        stripePriceId: 'price_small',
        unitAmount: 2_000,
        billingProduct: buildProduct({ stripeProductId: 'prod_small' }),
      }),
      buildPrice({
        stripePriceId: 'price_large',
        unitAmount: 5_000,
        creditAmountMicro: '100000000',
        billingProduct: buildProduct({ stripeProductId: 'prod_large' }),
      }),
    ]);

    expect(price?.stripePriceId).toBe('price_large');
  });

  it('never prices at the free tier', () => {
    const price = findPrice([
      buildPrice({
        stripePriceId: 'price_free',
        unitAmount: 0,
        creditAmountMicro: '5000000',
      }),
      buildPrice({ stripePriceId: 'price_20' }),
    ]);

    expect(price?.stripePriceId).toBe('price_20');
  });

  it('skips archived, legacy, other-interval and other-currency prices', () => {
    const price = findPrice([
      buildPrice({
        stripePriceId: 'price_archived',
        active: false,
        unitAmount: 1,
      }),
      buildPrice({
        stripePriceId: 'price_legacy',
        unitAmount: 1,
        metadata: { credit_amount: '20000000', isLegacy: 'true' },
      }),
      buildPrice({
        stripePriceId: 'price_yearly',
        interval: SubscriptionInterval.Year,
        unitAmount: 1,
      }),
      buildPrice({
        stripePriceId: 'price_eur',
        currency: 'EUR',
        unitAmount: 1,
      }),
      buildPrice({ stripePriceId: 'price_20' }),
    ]);

    expect(price?.stripePriceId).toBe('price_20');
  });

  it('skips prices of inactive, legacy and non resource credit products', () => {
    const price = findPrice([
      buildPrice({
        stripePriceId: 'price_inactive_product',
        unitAmount: 1,
        billingProduct: buildProduct({ active: false }),
      }),
      buildPrice({
        stripePriceId: 'price_legacy_product',
        unitAmount: 1,
        billingProduct: buildProduct({ isLegacy: 'true' }),
      }),
      buildPrice({
        stripePriceId: 'price_base_product',
        unitAmount: 1,
        billingProduct: buildProduct({
          productKey: BillingProductKey.BASE_PRODUCT,
        }),
      }),
      buildPrice({ stripePriceId: 'price_20' }),
    ]);

    expect(price?.stripePriceId).toBe('price_20');
  });

  it('matches the currency whatever its case', () => {
    const price = findPrice([
      buildPrice({ stripePriceId: 'price_20', currency: 'usd' }),
    ]);

    expect(price?.stripePriceId).toBe('price_20');
  });

  it('finds nothing in an empty catalog', () => {
    expect(findPrice([])).toBeUndefined();
  });

  it('finds nothing when every tier is free', () => {
    expect(
      findPrice([
        buildPrice({ unitAmount: 0 }),
        buildPrice({ unitAmount: null }),
      ]),
    ).toBeUndefined();
  });
});
