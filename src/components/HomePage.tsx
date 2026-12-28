import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, Plane, TrainFront, TramFront } from "lucide-react";
import { AddressPlaque } from "./AddressPlaque";
import { GalleryPreview } from "./Gallery";
import { contact, ui, type Lang } from "@/lib/site";
import { formatEur, type Catalog } from "@/lib/pricing";
import { lowestMonthlyCents } from "@/lib/duration-offers";
import { clientReviews, survey, surveyTotal } from "@/lib/reviews";

/** catalog is null when the price list cannot be read: the page then simply shows no figures. */
export function HomePage({ lang, title, catalog }: { lang: Lang; title: string; catalog: Catalog | null }) {
  const it = lang === "it";
  const legal = catalog && lowestMonthlyCents(catalog.legal_unit); const postal = catalog && lowestMonthlyCents(catalog.postal);
  const from = (p: { cents: number } | null) => p ? (it ? `da ${formatEur(p.cents, lang)}/mese + IVA` : `from ${formatEur(p.cents, lang)}/month + VAT`) : null;
  const needs: { title: string; text: string; href: string; price?: string | null }[] = it ? [
    { title: "Sto aprendo una società", text: "Domiciliazione della sede legale: l’indirizzo da indicare nell’atto costitutivo, con ricezione della posta.", href: "/domiciliazione-sede-legale-roma.html", price: from(legal) },
    { title: "Devo spostare la sede a Roma", text: "Cosa serve per il cambio di sede legale: delibera, pratica al Registro Imprese, documenti e tempi.", href: "/cambio-sede-legale-roma.html", price: from(legal) },
    { title: "Mi serve solo un recapito", text: "Domiciliazione postale: riceviamo e custodiamo la tua corrispondenza, separata da quella di casa.", href: "/domiciliazione-postale.html", price: from(postal) },
    { title: "Cerco un ufficio o una sala", text: "Uffici arredati, anche per un solo giorno, e sale per corsi e riunioni.", href: "/uffici-arredati.html" },
    { title: "Voglio qualcuno che risponda per me", text: "Segreteria virtuale: numero dedicato e risposta a nome della tua società.", href: "/segreteria-virtuale.html" },
  ] : [
    { title: "I am starting a company", text: "Registered office address: the one to state in your deed of incorporation, with mail received for you.", href: "/en/legal-headquarters-domiliation.html", price: from(legal) },
    { title: "I am moving my registered office to Rome", text: "What a change of registered office takes: resolution, Company Register filing, documents and timing.", href: "/en/change-registered-office-rome.html", price: from(legal) },
    { title: "I only need a mailing address", text: "Business mailing address: we receive and hold your correspondence, separate from your home mail.", href: "/en/postal-domiliation.html", price: from(postal) },
    { title: "I am looking for an office or a room", text: "Furnished offices, even for a single day, plus training and meeting rooms.", href: "/en/offices-furnished.html" },
    { title: "I want someone to answer for me", text: "Virtual secretary: a dedicated number answered in your company’s name.", href: "/en/virtual-secretary.html" },
  ];
  const [excellent, good] = survey;
  return <>
    <section className="home-top"><div className="shell">
      <div className="home-top-copy">
        <h1>{title}</h1>
        <p>{it ? "Dai alla tua attività un indirizzo in Via Venti Settembre, al primo piano di Palazzo Gentiloni, a due passi da Termini. La posta la riceviamo noi." : "Give your business an address in Via Venti Settembre, on the first floor of Palazzo Gentiloni, steps from Termini station. We receive your mail."}</p>
        {legal && <p className="home-price">{it ? "Sede legale da " : "Registered office from "}<b>{formatEur(legal.cents, lang)}</b>{it ? ` al mese + IVA, con contratto di ${legal.months} mesi` : ` a month + VAT, on a ${legal.months}-month contract`}</p>}
        <div className="home-actions"><Link href={it ? "/attiva.html" : "/en/activate.html"} className="button accent">{ui[lang].activateNow}</Link><Link href={it ? "/tariffe.html" : "/en/pricing.html"} className="button outline-light">{it ? "Vedi tariffe e offerte" : "See pricing and offers"}</Link></div>
        <a href={`tel:${contact.phoneHref}`} className="call-link"><Phone aria-hidden="true" />{ui[lang].call}</a>
      </div>
      <AddressPlaque lang={lang} />
    </div></section>

    <section className="section shell needs"><h2>{it ? "Di cosa hai bisogno?" : "What do you need?"}</h2>
      <ul>{needs.map(n => <li key={n.title}><Link href={n.href}><h3>{n.title}</h3><p>{n.text}</p><span>{n.price === undefined ? (it ? "Su richiesta" : "On request") : n.price}</span><ArrowRight aria-hidden="true" /></Link></li>)}</ul>
      <Link className="needs-all" href={it ? "/servizi-domiciliazione-sede-roma.html" : "/en/domiliation-services.html"}>{it ? "Tutti i servizi di domiciliazione a Roma" : "All business address services in Rome"}</Link>
    </section>

    <section className="proof"><div className="shell">
      <div className="proof-figure">
        <h2>{it ? `${surveyTotal} clienti hanno risposto. Per tutti il servizio è eccellente o buono.` : `${surveyTotal} clients answered. All of them rate the service excellent or good.`}</h2>
        <div className="proof-bar" aria-hidden="true"><i style={{ flexGrow: excellent.answers }} /><i style={{ flexGrow: good.answers }} /></div>
        <p className="proof-key"><span>{excellent.answers} {it ? "eccellente" : "excellent"}</span><span>{good.answers} {it ? "buono" : "good"}</span></p>
        <p>{it ? "Sondaggio ai clienti su Survio.com. Dal 2014 abbiamo gestito oltre 500 domiciliazioni." : "Customer survey on Survio.com. Since 2014 we have managed more than 500 business addresses."} <Link href={it ? "/dicono-di-noi.html" : "/en/testimonials.html"}>{it ? "Leggi i risultati" : "Read the results"}</Link></p>
      </div>
      <div className="proof-quotes">{clientReviews.map(r => <figure key={r.name}><blockquote lang="it">{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>)}</div>
    </div></section>

    <section className="section shell palazzo">
      <div className="palazzo-photo"><Image src="/images/office-hero.jpg" alt={it ? "La reception al primo piano di Palazzo Gentiloni" : "The reception on the first floor of Palazzo Gentiloni"} fill sizes="(max-width: 900px) 95vw, 460px" /></div>
      <div className="palazzo-copy">
        <h2>Palazzo Gentiloni</h2>
        <p>{it ? "Siamo al primo piano, nei pressi del Quirinale. Una reception accoglie i tuoi clienti e la tua corrispondenza; uffici e sale sono pronti quando ti servono." : "We are on the first floor, near the Quirinale. A reception welcomes your clients and your mail; offices and rooms are ready when you need them."}</p>
        <ul>
          <li><TramFront aria-hidden="true" /><b>{it ? "Metro A, Repubblica" : "Metro A, Repubblica"}</b><span>{it ? "la fermata a pochi passi" : "the stop is a short walk away"}</span></li>
          <li><TrainFront aria-hidden="true" /><b>Roma Termini</b><span>{it ? "a pochi minuti a piedi" : "a few minutes on foot"}</span></li>
          <li><Plane aria-hidden="true" /><b>{it ? "Fiumicino" : "Fiumicino airport"}</b><span>{it ? "Leonardo Express diretto per Termini" : "direct Leonardo Express to Termini"}</span></li>
        </ul>
        <div className="palazzo-links"><Link className="button secondary" href={it ? "/dove-siamo.html" : "/en/where-we-are.html"}>{it ? "Come arrivare" : "How to get here"}</Link><Link href={it ? "/chi-siamo.html" : "/en/about.html"}>{it ? "Chi siamo" : "About us"}</Link></div>
      </div>
    </section>
    <GalleryPreview lang={lang} />
  </>;
}
