/**
 * Dutch text for the employee screens (/beheer). Kept apart from the customer messages
 * (src/i18n/nl.ts), which are reused here where the wording is shared (setup options, prices, dates).
 */
import { businessRules } from "@/config/business-rules";
import type { Reservation } from "@/db/schema";

export type ReservationStatus = Reservation["status"];

export const adminCopy = {
  meta: { title: "Beheer — SBG luchtkussens (demo)" },

  login: {
    title: "Inloggen voor medewerkers",
    lead: "Planning en aanvragen van de luchtkussens. Dit is een demo met één gedeeld wachtwoord, geen echte gebruikersaccounts.",
    password: "Wachtwoord",
    submit: "Inloggen",
    submitting: "Bezig…",
    wrong: "Dat wachtwoord klopt niet.",
    notConfigured: "Beheer is nog niet ingesteld: zet ADMIN_PASSWORD en ADMIN_SECRET in de omgeving (zie docs/admin.md).",
    back: "Terug naar de website",
  },

  nav: {
    title: "Beheer",
    planning: "Planning",
    requests: "Aanvragen",
    map: "Kaart",
    logout: "Uitloggen",
    demo: "Demo-omgeving: wijzigingen zijn zichtbaar voor iedereen die de demo bekijkt.",
  },

  kpi: {
    week: "Reserveringen deze week",
    weekHint: (from: string, to: string) => `${from} t/m ${to}`,
    open: "Open aanvragen",
    openHint: "Wachten op bevestiging",
    today: "Vandaag uitgeleend",
    todayHint: (total: number) => `van ${total} luchtkussens`,
  },

  status: {
    requested: "Aangevraagd",
    confirmed: "Bevestigd",
    cancelled: "Geannuleerd",
  } satisfies Record<ReservationStatus, string>,

  planning: {
    title: "Planning",
    day: "Dag",
    week: "Week",
    today: "Vandaag",
    saturday: "Komende zaterdag",
    previousDay: "Vorige dag",
    nextDay: "Volgende dag",
    previousWeek: "Vorige week",
    nextWeek: "Volgende week",
    goTo: "Ga naar datum",
    show: "Toon",
    castle: "Luchtkussen",
    free: "Vrij",
    afterClosing: "Na sluitingstijd",
    afterClosingLegend: `Na sluitingstijd (${businessRules.closingTime})`,
    count: (n: number) => (n === 1 ? "1 reservering" : `${n} reserveringen`),
    legendBuffer: "Op-/afbouw en reistijd (buffer)",
    weekHint: "Klik op een dag voor de dagplanning, of op een blok voor de details.",
    now: "Nu",
  },

  details: {
    title: "Reservering",
    castle: "Luchtkussen",
    when: "Wanneer",
    blockedUntil: (time: string) => `Geblokkeerd tot ${time} (buffer)`,
    customer: "Klant",
    address: "Adres van het feest",
    openMap: "Bekijk op kaart",
    options: "Opbouw en extra's",
    setup: "Op- en afbouw",
    generator: "Aggregaat",
    delivery: "Levering",
    deliveryYes: "SBG bezorgt en haalt op",
    deliveryNo: "Klant haalt zelf op in Rijswijk",
    yes: "Ja",
    no: "Nee",
    notes: "Opmerkingen",
    noNotes: "Geen opmerkingen",
    price: "Prijsindicatie",
    meta: "Historie",
    createdAt: (when: string) => `Aangevraagd op ${when}`,
    cancelledAt: (when: string) => `Geannuleerd op ${when}`,
    changes: (n: number) => `${n}× verzet door klant`,
    notFound: "Deze reservering bestaat niet (meer).",
    close: "Sluiten",
  },

  actions: {
    confirm: "Bevestigen",
    confirming: "Bevestigen…",
    cancel: "Annuleren",
    cancelSure: "Ja, annuleren",
    cancelKeep: "Nee",
    cancelling: "Annuleren…",
    confirmed: (ref: string) => `${ref} is bevestigd.`,
    cancelled: (ref: string) => `${ref} is geannuleerd.`,
    conflict: "De status is intussen gewijzigd. De lijst is bijgewerkt.",
    error: "Er ging iets mis. Probeer het opnieuw.",
  },

  requests: {
    title: "Aanvragen",
    lead: "Alle reserveringen, nieuwste aanvragen eerst te bevestigen.",
    status: "Status",
    statusAll: "Alle statussen",
    from: "Vanaf",
    to: "Tot en met",
    search: "Zoeken",
    searchPlaceholder: "Referentie, naam of e-mail",
    apply: "Filteren",
    reset: "Wissen",
    count: (n: number) => (n === 1 ? "1 reservering" : `${n} reserveringen`),
    limited: (n: number) => `Eerste ${n} getoond; verfijn de filters.`,
    empty: "Geen reserveringen gevonden met deze filters.",
    columns: {
      reference: "Referentie",
      when: "Datum en tijd",
      castle: "Luchtkussen",
      customer: "Klant",
      place: "Plaats",
      status: "Status",
      created: "Aangevraagd",
      actions: "Acties",
    },
    details: "Details",
  },

  map: {
    title: "Waar staan de kussens?",
    lead: "Alle niet-geannuleerde reserveringen op deze dag, met het depot in Rijswijk en het bezorggebied.",
    depot: "Depot SBG Verhuur",
    radius: (km: number) => `Bezorggebied ${km} km`,
    none: "Geen reserveringen op deze dag.",
    notFound: (n: number) =>
      n === 1 ? "1 adres kon niet op de kaart worden gezet:" : `${n} adressen konden niet op de kaart worden gezet:`,
    distance: (km: number) => `±${km} km van het depot`,
    outside: "buiten bezorggebied",
    loading: "Kaart laden…",
    selfPickup: "haalt zelf op",
    details: "Details in planning",
    precision: {
      address: null,
      postcode: "op postcode",
      city: "bij benadering (plaats)",
    },
    list: "Op deze dag",
  },
} as const;
