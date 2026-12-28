"use client";
import Link from "next/link";
import { useState } from "react";
import { durationRows, RECOMMENDED_MONTHS } from "@/lib/duration-offers";
import { activationHref, copyFor, formatEur, quote, type Lang, type ProductOffer } from "@/lib/pricing";

/** Choose how long, read what you pay now and later. Replaces the price table, its asterisks and its sums. */
export function DurationPicker({ product, lang }: { product: ProductOffer; lang: Lang }) {
  const it = lang === "it"; const copy = copyFor(product.code, lang); const vat = it ? "+ IVA" : "+ VAT";
  const rows = durationRows(product);
  const [months, setMonths] = useState(() => (rows.find(r => r.months === RECOMMENDED_MONTHS) ?? rows[0])?.months);
  const row = rows.find(r => r.months === months) ?? rows[0];
  if (!row) return null;
  const priced = quote(product, { months: row.months, newActivation: true, onlineActivation: true })!;
  const eur = (cents: number) => formatEur(cents, lang);
  return <div className="durations">
    <fieldset>
      <legend>{it ? "Per quanto tempo?" : "For how long?"}</legend>
      {rows.map(r => <label key={r.months} className={`duration-row${r.months === row.months ? " selected" : ""}`}>
        <input type="radio" name={`duration-${product.code}`} value={r.months} checked={r.months === row.months} onChange={() => setMonths(r.months)} />
        <span className="duration-name">{copy.months(r.months)}{r.recommended && <em>{it ? "Consigliato" : "Recommended"}</em>}</span>
        <span className="duration-month"><b>{eur(r.renewalMonthlyCents)}</b> {it ? "al mese" : "a month"}</span>
        <span className="duration-total">{r.struckCents !== null && r.struckCents !== r.renewalCents && <s><span className="sr-only">{it ? "Listino " : "Standard rate "}</span>{eur(r.struckCents)}</s>} {eur(r.renewalCents)}</span>
      </label>)}
    </fieldset>
    <div className="duration-summary" aria-live="polite">
      <p className="duration-now">{it ? `Primo contratto, ${copy.months(row.months)}` : `First contract, ${copy.months(row.months)}`}</p>
      <p className="duration-price">{eur(row.firstCents)} <small>{vat}</small></p>
      <dl>
        <div><dt>{priced.offerApplied ? (it ? "Prezzo in offerta" : "Offer price") : (it ? "Prezzo di listino" : "Standard rate")}</dt><dd>{eur(priced.baseCents)}</dd></div>
        {priced.newActivationDiscountCents > 0 && <div><dt>{it ? `Nuovo cliente, ${product.newActivationDiscountBps / 100}%` : `New customer, ${product.newActivationDiscountBps / 100}%`}</dt><dd>−{eur(priced.newActivationDiscountCents)}</dd></div>}
        {priced.onlineDiscountCents > 0 && <div><dt>{it ? `Attivazione online, ${product.onlineDiscountBps / 100}%` : `Online activation, ${product.onlineDiscountBps / 100}%`}</dt><dd>−{eur(priced.onlineDiscountCents)}</dd></div>}
      </dl>
      <p className="duration-renewal">{it ? "Dal rinnovo: " : "From renewal: "}<b>{eur(row.renewalCents)}</b> {vat}</p>
      <Link className="button primary" href={`${activationHref(product.code, lang)}&durata=${row.months}`}>{it ? `Attiva online per ${copy.months(row.months)}` : `Activate online for ${copy.months(row.months)}`}</Link>
      <p className="duration-foot">{it ? `Totale con IVA ${eur(priced.totalCents)}. Nessun deposito cauzionale.` : `${eur(priced.totalCents)} including VAT. No security deposit.`}</p>
    </div>
  </div>;
}
