/** Client quotes and the Survio customer survey: one source for the home page and the testimonials page. */
export const clientReviews = [
  { name: "INIZIATIVE IMMOBILIARI PLEBISCITI S.R.L.", text: "Precisi e puntuali, non può sfuggire nulla, non si sente la mancanza di una segreteria reale." },
  { name: "SISTEMAT S.R.L.S", text: "Ottimo in tutta la gestione, molto precisi, complimenti al personale. Lo consiglierei" },
  { name: "GST ITALIA S.P.A.", text: "Il personale è sempre molto gentile e disponibile nel risolvere e/o produrre soluzioni o eventuali aiuti anche telefonicamente. Grazie per il vostro lavoro" },
];
export const survey = [
  { it: "Eccellente", en: "Excellent", answers: 166, pct: "77,9" }, { it: "Buono", en: "Good", answers: 47, pct: "22,0" },
  { it: "Nella media", en: "Average", answers: 0, pct: "0" }, { it: "Sufficiente", en: "Fair", answers: 0, pct: "0" }, { it: "Inadeguato", en: "Poor", answers: 0, pct: "0" },
];
export const surveyTotal = survey.reduce((sum, row) => sum + row.answers, 0);
