import { quote, type ProductOffer } from "./pricing";

/** Duration put forward on the pricing page. */
export const RECOMMENDED_MONTHS = 12;

export type DurationRow = {
  months: number; recommended: boolean;
  /** First period, VAT excluded, for a new customer who activates online: every one-off discount already taken off. */
  firstCents: number;
  /** What is paid from the second period on, VAT excluded. */
  renewalCents: number; renewalMonthlyCents: number;
  /** Standard rate to strike through; null when no offer applies. */
  struckCents: number | null;
};

export function durationRows(product: ProductOffer, now = new Date()): DurationRow[] {
  return product.tiers.flatMap(({ months }) => {
    const priced = quote(product, { months, newActivation: true, onlineActivation: true, now });
    if (!priced) return [];
    return [{
      months, recommended: months === RECOMMENDED_MONTHS, firstCents: priced.netCents, renewalCents: priced.renewalBaseCents,
      renewalMonthlyCents: Math.round(priced.renewalBaseCents / months), struckCents: priced.offerApplied ? priced.listCents : null,
    }];
  });
}

/** "From … a month": the recurring price, so that a one-off discount never makes it look lower than what is really paid. */
export function lowestMonthlyCents(product: ProductOffer, now = new Date()): { cents: number; months: number } | null {
  const rows = durationRows(product, now);
  if (!rows.length) return null;
  const best = rows.reduce((a, b) => (b.renewalMonthlyCents < a.renewalMonthlyCents ? b : a));
  return { cents: best.renewalMonthlyCents, months: best.months };
}

/** Duration chosen on the pricing page (?durata=12), when it is one that is really on sale. */
export function initialMonthsFrom(value: unknown, product: ProductOffer): number | undefined {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value)) return undefined;
  return product.tiers.find(t => t.months === Number(value))?.months;
}
