"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PLAQUE_MAX, savePlaqueName } from "@/lib/plaque-name";
import type { Lang } from "@/lib/site";

/** The product is the address: visitors see their own company name on the plaque by the door. Nothing is sent. */
export function AddressPlaque({ lang }: { lang: Lang }) {
  const it = lang === "it";
  const [name, setName] = useState("");
  const typed = name.trim();
  const shown = typed || (it ? "La tua società" : "Your company");
  return <div className="plaque-stage">
    <div className="plaque" aria-hidden="true">
      <i /><i /><i /><i />
      <p className={`plaque-name${typed ? "" : " is-sample"}`} style={{ "--len": Math.max(shown.length, 10) } as CSSProperties}>{shown}</p>
      <p className="plaque-role">{it ? "Sede legale" : "Registered office"}</p>
      <p className="plaque-street">Via Venti Settembre <b>118</b></p>
      <p className="plaque-city">00187 Roma</p>
    </div>
    <div className="plaque-form">
      <label htmlFor="plaque-name">{it ? "Scrivi il nome della tua società" : "Type your company name"}</label>
      <div><input id="plaque-name" value={name} maxLength={PLAQUE_MAX} autoComplete="organization" onChange={e => setName(e.target.value)} />
        {typed && <Link className="button accent" href={it ? "/attiva.html" : "/en/activate.html"} onClick={() => savePlaqueName(name)}>{it ? "Attiva questa sede" : "Activate this address"}</Link>}</div>
      <p>{it ? "È solo un’anteprima: il nome resta sul tuo dispositivo." : "This is only a preview: the name stays on your device."}</p>
    </div>
  </div>;
}
