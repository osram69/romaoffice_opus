import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Clock3, Mail, MapPin, MessageCircle, Phone, Plane, Quote, TrainFront, TramFront } from "lucide-react";
import { ContactForm } from "./Interactive";
import { ActivationFlow } from "./ActivationFlow";
import { ManualRequestForm } from "./ManualRequestForm";
import { Gallery } from "./Gallery";
import { HomePage } from "./HomePage";
import { CustomerArea } from "./CustomerArea";
import { AddressServiceDetails, hasAddressDetail } from "./AddressServices";
import { ServiceExtras } from "./ServiceExtras";
import { GuideLinks, GuidePage } from "./GuidePage";
import { getSiteFlags } from "@/lib/site-flags";
import { CookiePolicyContent, PrivacyNoticeContent } from "./LegalContent";
import { type ServiceCode } from "@/lib/pricing";
import { getCatalog } from "@/lib/catalog";
import { getPaymentSettings } from "@/lib/payment-settings";
import { getActivePromo } from "@/lib/discount-code-db";
import { PromoBanner } from "./PromoBanner";
import { PricingOffer } from "./PricingOffers";
import { contact, pages, reverseRouteMap, services, ui, whatsAppHref, type Lang } from "@/lib/site";
import { galleryPhotos } from "@/lib/gallery";
import { initialMonthsFrom } from "@/lib/duration-offers";
import { clientReviews, survey } from "@/lib/reviews";

export async function PageView({ pageKey, lang, initialService = "legal_unit", months }: { pageKey: string; lang: Lang; initialService?: ServiceCode; months?: unknown }) {
  const page = pages[pageKey]; const t = ui[lang]; const it = lang === "it"; const home = lang === "it" ? "/" : "/en/index.html";
  return <main id="main">
    {page.kind === "home" ? <>
      <PromoBanner lang={lang} />
      <HomePage lang={lang} title={page.title} catalog={await getCatalog().catch(() => null)} />
      <Cta lang={lang} />
    </> : <>
      {!hasAddressDetail(pageKey) && page.kind !== "guide" && <h1 className="sr-only">{page.title}</h1>}
      <Breadcrumb lang={lang} title={page.title} home={home} bare={hasAddressDetail(pageKey) || page.kind === "guide"} />
      <PageBody kind={page.kind} lang={lang} pageKey={pageKey} initialService={initialService} months={months} />
    </>}
  </main>;
}

function Breadcrumb({ lang, title, home, bare }: {lang:Lang;title:string;home:string;bare?:boolean}) { return <nav className={`breadcrumb shell${bare ? " breadcrumb-bare" : ""}`} aria-label="Breadcrumb"><Link href={home}>{ui[lang].home}</Link><span>/</span><span aria-current="page">{title}</span></nav>; }
const isSpace = (pageKey: string) => ["service", "rooms", "secretary"].includes(pages[pageKey]?.kind) && !hasAddressDetail(pageKey);
/** Pages about offices, rooms and the secretary close with a visit or a quote: online activation only covers the addresses. */
function Cta({lang,pageKey=""}:{lang:Lang;pageKey?:string}) {const it=lang==="it";const space=isSpace(pageKey);const contactHref=it?"/contatti.html":"/en/contact.html";return <section className="cta-band"><div className="shell"><div><h2>{space?(it?"Vieni a vedere gli spazi, o raccontaci cosa ti serve":"Come and see the spaces, or tell us what you need"):(it?"Pronto a dare un indirizzo alla tua attività?":"Ready to give your business an address?")}</h2></div><div>{space?<Link className="button accent" href={contactHref}>{ui[lang].bookVisit}</Link>:<><Link className="button accent" href={it?"/attiva.html":"/en/activate.html"}>{ui[lang].activateNow}</Link><Link className="button secondary" href={contactHref}>{it?"Richiedi informazioni":"Request information"}</Link></>}<div className="cta-links"><a href={`tel:${contact.phoneHref}`}>{ui[lang].call}</a><a href={whatsAppHref(lang)} target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div></div></section>}
const servicePhotos: Record<string, string> = { "uffici-arredati.html": "office", "ufficio-temporaneo.html": "office", "ufficio-giornaliero.html": "day-office", "sale-corsi.html": "meeting" };
const servicePhoto = (pageKey: string) => galleryPhotos.find(p => p.id === servicePhotos[reverseRouteMap[pageKey] ?? pageKey]);

async function PageBody({kind,lang,pageKey,initialService,months}:{kind:string;lang:Lang;pageKey:string;initialService:ServiceCode;months?:unknown}) {
  const flags = await getSiteFlags();
 const it=lang==="it"; const p=pages[pageKey]; const t=ui[lang];
 const catalog = kind === "pricing" || kind === "activation" || kind === "request" || kind === "guide" || hasAddressDetail(pageKey) ? await getCatalog() : null;
 if(kind==="gallery") return <Gallery lang={lang}/>;
 if(kind==="customer") return <section className="customer-shell shell"><CustomerArea lang={lang}/></section>;
 if(kind==="guide") return <><GuidePage pageKey={pageKey} lang={lang} catalog={catalog!}/><GuideLinks lang={lang} exclude={pageKey}/><Cta lang={lang}/></>;
 if(hasAddressDetail(pageKey)) return <><AddressServiceDetails pageKey={pageKey} lang={lang} catalog={catalog!}/>{(pageKey==="domiciliazione-sede-legale-roma.html"||pageKey==="en/legal-headquarters-domiliation.html")&&<GuideLinks lang={lang}/>}<Cta lang={lang}/></>;
 if(pageKey==="servizi-domiciliazione-sede-roma.html" || pageKey==="en/domiliation-services.html") return <>
   <section className="section shell address-overview"><div className="section-heading"><div><span className="eyebrow">{it?"DUE ESIGENZE, DUE SOLUZIONI":"TWO NEEDS, TWO SOLUTIONS"}</span><h2>{it?"Sede legale o recapito postale?":"Registered office or mailing address?"}</h2></div><p>{it?"Scegli il servizio in base all’uso dell’indirizzo. Il recapito postale non equivale alla sede legale di una società.":"Choose the service based on how you need to use the address. A mailing address is not the same as a company’s registered office."}</p></div>
   <div className="address-comparison">{services[lang].slice(1,3).map((service,index)=><article key={service.href}><span className="eyebrow">0{index+1} — {index===0?(it?"SEDE UFFICIALE DELLA SOCIETÀ":"YOUR COMPANY’S OFFICIAL ADDRESS"):(it?"SOLO RECAPITO, SENZA TRASFERIRE LA SEDE":"MAILING ONLY, NO RELOCATION NEEDED")}</span><h3>{service.title}</h3><p>{service.text}</p><p className="comparison-note">{index===0?(it?"Per indicare l’indirizzo negli atti della società, dopo verifica e conferma di attivazione.":"For use in your company’s official records, following checks and activation confirmation."):(it?"Per ricevere corrispondenza professionale senza trasferire la sede della tua attività.":"For receiving business correspondence without relocating your registered office.")}</p><Link className="button secondary" href={service.href}>{it?"Scopri cosa include":"See what’s included"}<ArrowRight/></Link></article>)}</div></section><GuideLinks lang={lang}/><Cta lang={lang}/></>;

 if(kind==="contact") return <section className="section shell contact-layout"><div><span className="eyebrow">{it?"SCRIVICI":"WRITE TO US"}</span><h2>{it?"Come possiamo aiutarti?":"How can we help?"}</h2><ContactForm lang={lang}/></div><aside className="contact-aside"><div className="contact-detail"><MapPin/><div><b>{it?"Indirizzo":"Address"}</b><p>{contact.address}</p><Link className="arrow-link" href={it?"/dove-siamo.html":"/en/where-we-are.html"}>{it?"Come arrivare":"How to get here"}<ArrowRight/></Link></div></div><div className="contact-detail"><Phone/><div><b>{it?"Telefono":"Phone"}</b><p><a href={`tel:${contact.phoneHref}`}>{contact.phone}</a><br/>Fax {contact.fax}</p></div></div><div className="contact-detail"><MessageCircle/><div><b>WhatsApp</b><p><a href={whatsAppHref(lang)} target="_blank" rel="noopener noreferrer">{it?"Scrivici su WhatsApp":"Message us on WhatsApp"}</a></p></div></div><div className="contact-detail"><Mail/><div><b>Email</b><p><a href={`mailto:${contact.email}`}>{contact.email}</a></p></div></div><div className="contact-detail"><Clock3/><div><b>{ui[lang].hours}</b><p>{ui[lang].weekdays}<br/>{ui[lang].saturday}</p></div></div><Map lang={lang}/></aside></section>;
  if(kind==="pricing") return <>
  <PromoBanner lang={lang}/>
  <section className="section shell">
    <span className="eyebrow">{it?"TARIFFE":"PRICING"}</span>
    <p className="pricing-intro">{it?"Scegli come procedere — attivazione online, richiesta del modulo o preventivo via email: nessun addebito avviene senza la tua conferma.":"Choose how to proceed — activate online, request the form, or ask for a quote by email: no charge is ever made without your confirmation."}</p>
    <PricingOffer product={catalog!.legal_unit} lang={lang}/>
    <PricingOffer product={catalog!.postal} lang={lang}/>
    <OtherOffers lang={lang}/>
  </section>
  <section className="section shell process-band">
    <div className="section-heading"><div><span className="eyebrow">{it?"COME FUNZIONA":"HOW IT WORKS"}</span><h2>{it?"Attivazione in quattro passaggi":"Activation in four steps"}</h2></div><p>{it?"Dalla richiesta al pagamento, tutto online, con assistenza telefonica in ogni fase.":"From request to payment, everything is online, with telephone support at every step."}</p></div>
    <div className="timeline">
      <div><span>01</span><h3>{it?"Richiesta online":"Online request"}</h3><p>{it?"Compila i dati dell’azienda (se già esistente) e del legale rappresentante, scegli durata e data di inizio.":"Enter the company data (if it already exists) and the legal representative, then choose the duration and start date."}</p></div>
      <div><span>02</span><h3>{it?"Verifica SMS":"SMS verification"}</h3><p>{it?"Inserisci il codice ricevuto via SMS per confermare il tuo numero di telefono.":"Enter the code you receive by SMS to confirm your telephone number."}</p></div>
      <div><span>03</span><h3>{it?"Invio via email":"Email submission"}</h3><p>{it?"La richiesta viene inviata via email con il modulo in PDF e il riepilogo dei prezzi.":"Your request is emailed with the PDF form and the price summary."}</p></div>
      <div><span>04</span><h3>{it?"Pagamento":"Payment"}</h3><p>{it?"Paga con PayPal, Stripe o SumUp oppure scegli il bonifico bancario.":"Pay by PayPal, Stripe or SumUp, or choose a bank transfer."}</p></div>
    </div>
    <Link className="button primary" href={it?"/attiva.html":"/en/activate.html"}>{ui[lang].activateNow}<ArrowRight/></Link>
  </section>
  <Cta lang={lang}/>
  </>;
  if(kind==="request") return <>
  <section className="section shell">
    <div className="section-heading"><div><span className="eyebrow">{it?"MODULO DI RICHIESTA":"REQUEST FORM"}</span><h2>{it?"Richiesta di domiciliazione":"Domiciliation request"}</h2></div><p>{it?"I campi contrassegnati con * sono obbligatori. Il cellulare viene verificato con un codice SMS, che vale come firma della richiesta.":"Fields marked * are mandatory. Your mobile number is verified with an SMS code, which acts as the signature of the request."}</p></div>
    <ManualRequestForm key={`${lang}-${initialService}`} lang={lang} product={catalog![initialService]}/>
  </section>
  <Cta lang={lang}/>
  </>;
  if(kind==="activation") return <>
  <section className="section shell">
    <div className="section-heading"><div><span className="eyebrow">{it?"MODULO DI RICHIESTA":"REQUEST FORM"}</span><h2>{it?"I tuoi dati":"Your details"}</h2></div><p>{it?"I campi contrassegnati con * sono obbligatori. Il numero di cellulare viene verificato con un codice SMS prima dell’invio.":"Fields marked * are mandatory. Your mobile number is verified with an SMS code before submission."}</p></div>
    <ActivationFlow key={`${lang}-${initialService}`} lang={lang} catalog={catalog!} initialService={initialService} initialMonths={initialMonthsFrom(months,catalog![initialService])} paymentSettings={await getPaymentSettings()} promo={await getActivePromo(lang, initialService)}/>
  </section>
  <Cta lang={lang}/>
  </>;
 if(kind==="privacy") return <section className="section shell legal-text"><PrivacyNoticeContent lang={lang}/></section>;
 if(kind==="cookies") return <section className="section shell legal-text"><CookiePolicyContent lang={lang}/></section>;
 if(kind==="location") {
   const travel: [typeof TrainFront, string, string][] = it ? [
     [TramFront, "Metro Linea A — Repubblica", "Fermata a pochi passi dal centro: è la stazione successiva a Termini in direzione Battistini. Nelle vicinanze fermano anche diverse linee di autobus urbane."],
     [TrainFront, "Roma Termini", "A pochi minuti a piedi o con una breve corsa in autobus o taxi dalla principale stazione ferroviaria della città."],
     [TrainFront, "Roma Tiburtina", "Stazione degli Alta Velocità Italo da Milano, Torino e Napoli. Raggiungibile con la Metro B/B1 fino a Termini in poche fermate, oppure in autobus."],
     [Plane, "Aeroporto di Fiumicino", "Il Leonardo Express collega l’aeroporto direttamente a Roma Termini senza fermate intermedie. In alternativa i treni regionali FL1 o le navette bus per Termini."],
     [Plane, "Aeroporto di Ciampino", "Diverse navette bus collegano l’aeroporto a Roma Termini in circa 40 minuti; è disponibile anche il servizio taxi."],
   ] : [
     [TramFront, "Metro Line A — Repubblica", "A short walk from the centre: it is the stop right after Termini heading towards Battistini. Several city bus lines also stop nearby."],
     [TrainFront, "Roma Termini", "A few minutes on foot, or a short bus or taxi ride, from the city's main railway station."],
     [TrainFront, "Roma Tiburtina", "The high-speed Italo station serving Milan, Turin and Naples. Reachable via Metro B/B1 to Termini in a few stops, or by bus."],
     [Plane, "Fiumicino Airport", "The Leonardo Express runs non-stop straight to Roma Termini. Regional FL1 trains and airport shuttle buses to Termini are also available."],
     [Plane, "Ciampino Airport", "Several shuttle buses connect the airport to Roma Termini in around 40 minutes; a taxi service is also available."],
   ];
   return <><section className="section shell location-hero"><div className="location-map"><Map lang={lang}/></div><div className="location-address"><span className="eyebrow">{it?"INDIRIZZO":"ADDRESS"}</span><h2>{contact.address}</h2><p>{it?"Roma Office Sharing si trova al primo piano di Palazzo Gentiloni, a pochi minuti da Roma Termini.":"Roma Office Sharing is on the first floor of Palazzo Gentiloni, minutes from Roma Termini."}</p></div></section><section className="section shell"><div className="travel-list travel-list-wide">{travel.map(([Icon,title,text])=><div key={title}><Icon/><p><b>{title}</b><br/>{text}</p></div>)}</div></section><section className="section shell service-extra"><span className="eyebrow">PALAZZO GENTILONI</span><h2>{it?"Palazzo Gentiloni, nel cuore di Roma":"Palazzo Gentiloni, in the heart of Rome"}</h2><p>{it?"Il Business Center Roma Office Sharing si trova all’interno di Palazzo Gentiloni, in Via Venti Settembre, nei pressi del Quirinale, nell’elegante e centralissimo quartiere Trevi. È una zona direzionale, ben collegata e a pochi minuti a piedi da Roma Termini e dalla fermata Repubblica della Metro A.":"Roma Office Sharing business centre is inside Palazzo Gentiloni, on Via Venti Settembre, near the Quirinale, in Rome’s elegant and very central Trevi district. It is a business area with excellent connections, a few minutes’ walk from Roma Termini and the Repubblica stop on Metro Line A."}</p><p>{it?"Qui trovi uffici arredati, sale corsi e riunioni e i servizi di domiciliazione della sede legale e postale, con una reception a cui affidarti.":"Here you will find furnished offices, training and meeting rooms, and registered office and mailing address services, with a reception team you can rely on."}</p></section><Cta lang={lang}/></>;
 }
 if(kind==="about") return <><section className="section shell narrative"><span className="eyebrow">{it?"CHI SIAMO":"ABOUT US"}</span><h2>{it?"Siamo parte della crescita dei nostri clienti dal 2014":"We have been part of our clients’ growth since 2014"}</h2><p className="lead">{it?"Roma Office Sharing nasce dall’esperienza di Cube Engineering s.r.l. per offrire ad aziende e professionisti spazi e servizi affidabili, flessibili e curati.":"Roma Office Sharing was created from Cube Engineering s.r.l.’s experience to give businesses and professionals dependable, flexible and carefully managed spaces and services."}</p><p className="lead">{it?<>Cube Engineering s.r.l. si occupa anche di formazione con <a href="https://cubeacademy.eu/">Cube Academy</a>, oggi dedicata ai corsi iSAQB CPSA-F per architetti software. Le <Link href="/sale-corsi.html">sale corsi e riunioni</Link> del centro sono a disposizione per la formazione.</>:<>Cube Engineering s.r.l. also runs training through <a href="https://cubeacademy.eu/">Cube Academy</a>, currently focused on iSAQB CPSA-F courses for software architects. The centre’s <Link href="/en/course-rooms.html">training and meeting rooms</Link> are available for training.</>}</p><div className="about-company"><div><h3>{it?"Da dove veniamo":"Where we come from"}</h3><p>{it?"Cube Engineering s.r.l. è nata nel 2014 come società di consulenza, progettazione e costruzione di apparecchiature elettroniche, e lavora per clienti dei settori aerospaziale, difesa, automobilistico e industriale. La stessa attenzione ai processi e ai dettagli la mettiamo oggi nella gestione di uffici, sale e domiciliazioni.":"Cube Engineering s.r.l. was founded in 2014 as a consulting, design and manufacturing company for electronic equipment, working for clients in the aerospace, defence, automotive and industrial sectors. We bring the same care for processes and detail to running offices, meeting rooms and registered office services."}</p></div><div><h3>{it?"Chi c’è dietro":"Who is behind it"}</h3><p>{it?<>Roma Office Sharing è gestito da Cube Engineering s.r.l., amministrata dall’ing. Patrick Serra, laureato in Ingegneria Elettronica, con oltre vent’anni di esperienza in ingegneria e consulenza. <a href="https://www.linkedin.com/in/ing-patrick-serra/" target="_blank" rel="noopener noreferrer">Profilo LinkedIn</a></>:<>Roma Office Sharing is run by Cube Engineering s.r.l., managed by Patrick Serra, an electronic engineer with over twenty years of experience in engineering and consulting. <a href="https://www.linkedin.com/in/ing-patrick-serra/" target="_blank" rel="noopener noreferrer">LinkedIn profile</a></>}</p></div></div><div className="values"><div><b>01</b><h3>{it?"Missione":"Mission"}</h3><p>{it?"Liberare imprese e professionisti dagli oneri di gestione, perché possano concentrarsi sulla crescita.":"Free businesses and professionals from office overhead so they can focus on growth."}</p></div><div><b>02</b><h3>{it?"Accoglienza":"Hospitality"}</h3><p>{it?"Creare un’esperienza professionale e autenticamente romana per ogni cliente e ospite.":"Create a professional and authentically Roman experience for every client and guest."}</p></div><div><b>03</b><h3>{it?"Affidabilità":"Reliability"}</h3><p>{it?"Un rapporto trasparente, servizi puntuali e attenzione ai dettagli.":"Transparent relationships, timely services and close attention to detail."}</p></div></div></section><Cta lang={lang}/></>;
 if(kind==="testimonials"){return <><section className="section shell"><div className="testimonial-grid">{clientReviews.map(({name,text:q})=><figure key={name}><Quote/><blockquote lang="it">“{q}”</blockquote><figcaption>{name}</figcaption></figure>)}</div></section><section className="section shell survey-results"><h2>{it?"Come valuteresti la qualità del servizio che forniamo?":"How would you rate the quality of our service?"}</h2><table><thead><tr><th scope="col">{it?"Valutazione":"Rating"}</th><th scope="col">{it?"Risposte":"Answers"}</th><th scope="col">%</th></tr></thead><tbody>{survey.map(({answers:n,pct,...row})=><tr key={row.it}><th scope="row">{row[lang]}</th><td>{n}</td><td><span className="survey-bar" style={{width:`${pct.replace(",",".")}%`}} aria-hidden="true"/>{pct} %</td></tr>)}</tbody></table><p className="survey-source">{it?"Fonte: sondaggio ai clienti su Survio.com":"Source: customer survey on Survio.com"}</p></section><Cta lang={lang}/></>;}
 const photo=servicePhoto(pageKey);
 return <><section className="section shell service-detail"><div><span className="eyebrow">{it?"IL SERVIZIO":"THE SERVICE"}</span><h2>{p.intro || (it?"Una soluzione professionale, semplice e flessibile":"A professional, simple and flexible solution")}</h2><p>{it?"Costruiamo il servizio intorno alle esigenze della tua attività, con assistenza dedicata e condizioni trasparenti.":"We shape the service around your organisation, with dedicated support and transparent terms."}</p>{p.bullets&&<Feature title={it?"Cosa include":"What’s included"} items={p.bullets}/>}<Link href={it?"/contatti.html":"/en/contact.html"} className="button primary">{kind==="secretary"?t.askQuote:t.askAvailability}</Link></div><aside className="service-side">{photo&&<div className="service-photo"><Image src={photo.src} alt={photo.alt[lang]} fill sizes="(max-width: 900px) 95vw, 520px"/></div>}<div><b>{it?"Hai bisogno di aiuto?":"Need help?"}</b><p>{it?"Parla con il nostro team per configurare la soluzione giusta.":"Speak to our team to configure the right solution."}</p><a href={`tel:${contact.phoneHref}`} className="arrow-link"><Phone/>{t.call}</a></div></aside></section><ServiceExtras pageKey={pageKey} lang={lang} flags={flags}/><Cta lang={lang} pageKey={pageKey}/></>;
}
function Feature({title,items}:{title:string;items:string[]}){return <div><h3>{title}</h3><ul className="check-list">{items.map(i=><li key={i}><Check/>{i}</li>)}</ul></div>}
function Map({lang}:{lang:Lang}){return <iframe className="map" title={lang==="it"?"Mappa di Via Venti Settembre 118, Roma":"Map of Via Venti Settembre 118, Rome"} loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=12.4894%2C41.9010%2C12.4975%2C41.9065&layer=mapnik&marker=41.9037423%2C12.4934357"/>}

function OtherOffers({lang}:{lang:Lang}){
  const it=lang==="it";
  const items=it?[
    {title:"Uffici arredati",text:"Uffici pronti all’uso, disponibili anche per un solo giorno.",href:"/uffici-arredati.html"},
    {title:"Sale corsi e riunioni",text:"Spazi modulari e attrezzati per meeting, colloqui e formazione.",href:"/sale-corsi.html"},
    {title:"Segreteria virtuale",text:"Supporto professionale per chiamate e comunicazioni.",href:"/segreteria-virtuale.html"}
  ]:[
    {title:"Furnished offices",text:"Ready-to-use offices, available even for a single day.",href:"/en/offices-furnished.html"},
    {title:"Training and meeting rooms",text:"Modular, fully equipped spaces for meetings and training.",href:"/en/course-rooms.html"},
    {title:"Virtual secretary",text:"Professional support for calls and communications.",href:"/en/virtual-secretary.html"}
  ];
  return <div className="offer-secondary">
    <h3>{it?"Altri servizi":"Other services"}</h3>
    <div className="service-grid secondary other-services-grid">{items.map(i=><article className="service-card" key={i.title}><h3>{i.title}</h3><p>{i.text}</p><p className="price-note">{it?"Su richiesta":"On request"}</p><Link href={i.href}>{it?"DETTAGLI":"DETAILS"}<ArrowRight/></Link></article>)}</div>
    <p className="form-note">{it?"Contattaci per un preventivo personalizzato sugli altri servizi.":"Contact us for a personalised quote for our other services."}</p>
  </div>;
}
