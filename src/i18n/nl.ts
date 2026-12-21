/**
 * All customer-facing text (Dutch). Components never hard-code UI strings: adding a language
 * means adding a sibling file with the same shape.
 */
import { businessRules } from "@/config/business-rules";
import type { SlotIssue } from "@/lib/availability";
import type { PriceLineKind, SetupOption } from "@/lib/pricing";

type CastleCategory = "bounce" | "slide" | "obstacle_course" | "game" | "sports";

export const nl = {
  meta: {
    title: "Luchtkussen reserveren — SBG demo",
    description: "Kies een datum en zie direct welke luchtkussens van SBG Verhuur beschikbaar zijn. Demo-omgeving.",
  },

  brand: {
    markLabel: "Logo: schild met een springkasteel",
    name: "Luchtkussen reserveren",
    by: "voor SBG Verhuur",
    demo: "Demo",
    home: "Naar het overzicht",
  },

  footer: {
    disclaimer:
      "Dit is een demo-omgeving voor een sollicitatiecase, niet de officiële webshop van SBG Verhuur. Aanvragen worden niet echt uitgevoerd.",
    source: "Assortiment, prijzen en foto's: sbgverhuur.nl",
    sourceUrl: "https://www.sbgverhuur.nl",
  },

  hero: {
    eyebrow: "Direct zien wat er vrij is",
    title: "Welk luchtkussen is vrij op jouw feest?",
    lead: "Kies je datum en tijden: je ziet meteen welke luchtkussens beschikbaar zijn. Geen terugbelronde, geen teleurstelling achteraf.",
    usps: ["Actuele beschikbaarheid", "Prijs vooraf duidelijk", "Bevestiging per e-mail"],
  },

  slot: {
    heading: "Wanneer is je feest?",
    date: "Datum",
    start: "Van",
    end: "Tot",
    submit: "Toon beschikbaarheid",
    loading: "Beschikbaarheid ophalen…",
    quickPicks: "Snel kiezen",
    hours: (open: string, close: string, minHours: number) =>
      `Tussen ${open} en ${close}, minimaal ${minHours} uur, per half uur.`,
    issues: {
      date: "Kies een geldige datum.",
      dateRange: "Deze datum kun je niet online reserveren. Kies een datum vanaf morgen, tot een jaar vooruit.",
      time: "Kies tijden per half uur.",
      order: "De eindtijd moet na de begintijd liggen.",
      minDuration: `Een reservering duurt minimaal ${businessRules.minDurationMinutes / 60} uur.`,
      openingHours: `Kies tijden tussen ${businessRules.openingTime} en ${businessRules.closingTime}.`,
    } satisfies Record<SlotIssue, string>,
  },

  results: {
    heading: (date: string) => `Beschikbaar op ${date}`,
    count: (free: number, total: number) => `${free} van ${total} luchtkussens vrij`,
    noneMatch: "Geen luchtkussens die bij je filters passen.",
    resetFilters: "Filters wissen",
    takenHeading: "Bezet op dit tijdstip",
    loadError: "De beschikbaarheid kon niet worden opgehaald. Probeer het zo opnieuw.",
  },

  filters: {
    heading: "Filters",
    category: "Soort",
    allCategories: "Alles",
    age: "Leeftijd jongste kind",
    ageAny: "Alle leeftijden",
    ageOption: (age: number) => `${age} jaar`,
    children: "Kinderen tegelijk",
    childrenAny: "Maakt niet uit",
    childrenOption: (n: number) => `${n} of meer`,
    space: "Hoeveel ruimte heb je?",
    spaceHint: "Lengte × breedte in meters. Er moet ook een doorgang van minstens 2 m naar de plek zijn.",
    length: "Lengte (m)",
    width: "Breedte (m)",
    lengthPlaceholder: "bijv. 10",
    widthPlaceholder: "bijv. 8",
    onlyFree: "Alleen beschikbare tonen",
    clear: "Wissen",
  },

  categories: {
    bounce: "Springkussens",
    slide: "Glijbanen",
    obstacle_course: "Stormbanen",
    game: "Spellen",
    sports: "Sport",
  } satisfies Record<CastleCategory, string>,

  castle: {
    free: "Beschikbaar",
    taken: "Bezet",
    interactive: "Interactief",
    perDay: "per dag excl. btw",
    dimensions: "Afmeting",
    space: "Benodigde ruimte",
    users: "Tegelijk",
    usersValue: (n: number) => `${n} kinderen`,
    age: "Leeftijd",
    ageValue: (n: number) => `vanaf ${n} jaar`,
    height: "Hoogte",
    power: "Stroom",
    blower: "Blower",
    passage: "Minimale doorgang",
    reserve: "Reserveren",
    moreInfo: "Meer info op sbgverhuur.nl",
    busy: (ranges: string) => `Gereserveerd ${ranges}`,
    suggestion: (start: string, end: string) => `Wel vrij ${start}–${end}`,
    reserveSuggestion: (start: string, end: string) => `Reserveer ${start}–${end}`,
    dayFull: "Deze dag is dit luchtkussen volgeboekt. Kies een andere datum.",
    photoAlt: (name: string) => `Foto van ${name}`,
    openDetail: "Meer info",
    openDetailFor: (name: string) => `over ${name}`,
  },

  detail: {
    close: "Sluiten",
    availability: "Beschikbaarheid",
    specs: "Specificaties",
    prices: "Prijzen",
    perDayExcl: "Huur per dag excl. btw",
    perDayIncl: "Huur per dag incl. btw",
    setupOptions: "Op- en afbouw (excl. btw)",
    deliveryNote: "Haal je het luchtkussen zelf op in Rijswijk? Dan bouw je zelf op.",
    productPage: "Bekijk dit luchtkussen op sbgverhuur.nl",
  },

  form: {
    back: "Terug naar het overzicht",
    heading: "Reservering aanvragen",
    intro: "Vul je gegevens in. SBG bevestigt je aanvraag binnen 1 werkdag; je ontvangt direct een e-mail met de details.",
    changeSlot: "Wijzig datum of tijd",
    slotTaken: "Dit luchtkussen is op dit tijdstip al gereserveerd.",
    sections: {
      when: "Wanneer",
      contact: "Contactgegevens",
      address: "Adres van het feest",
      options: "Opbouw en extra's",
      notes: "Opmerkingen",
    },
    name: "Naam",
    email: "E-mailadres",
    emailHint: "Hier sturen we de bevestiging en je beheerlink naartoe.",
    phone: "Telefoonnummer",
    street: "Straat en huisnummer",
    postcode: "Postcode",
    city: "Plaats",
    delivery: "Bezorgen en ophalen door SBG",
    deliveryHint: "Uit? Dan haal je het luchtkussen zelf op in Rijswijk en bouw je zelf op.",
    setup: "Op- en afbouw",
    setupOptions: {
      full: { label: "SBG bouwt op en af", hint: "Wij doen alles, jij geniet." },
      assisted: { label: "Samen met SBG", hint: "Je helpt een handje mee." },
      self: { label: "Zelf opbouwen", hint: "Je krijgt een korte instructie." },
    } satisfies Record<SetupOption, { label: string; hint: string }>,
    generator: "Aggregaat nodig",
    generatorHint: "Geen stopcontact (220V – 16A) in de buurt van de plek? Dan levert SBG een aggregaat.",
    notes: "Opmerkingen (optioneel)",
    notesPlaceholder: "Bijvoorbeeld: ondergrond is gras, toegang via de achtertuin.",
    submit: "Reservering aanvragen",
    submitting: "Bezig met aanvragen…",
    disclaimer: "Je vraagt een reservering aan; er wordt nog niets betaald. SBG neemt contact op als er iets niet past.",
    postcodeChecking: "Afstand controleren…",
    postcodeWithin: (km: number) => `Binnen het bezorggebied (±${km} km van SBG in Rijswijk).`,
    postcodeOutside: (km: number, radius: number) =>
      `Let op: dit adres ligt ±${km} km van Rijswijk, buiten het bezorggebied van ${radius} km. SBG neemt contact op voor een offerte, of je haalt het luchtkussen zelf op.`,
    errors: {
      required: "Dit veld is verplicht.",
      name: "Vul je naam in.",
      email: "Vul een geldig e-mailadres in.",
      phone: "Vul een geldig telefoonnummer in (minimaal 10 cijfers).",
      street: "Vul straat en huisnummer in.",
      postcode: "Vul een geldige postcode in, bijvoorbeeld 2288 JA.",
      city: "Vul de plaats in.",
      notes: "Maximaal 1000 tekens.",
      setup: "Kies een opbouwoptie.",
      formInvalid: "Controleer de gemarkeerde velden.",
    },
    serverErrors: {
      taken: "Net te laat: iemand anders heeft dit luchtkussen zojuist voor dit tijdstip gereserveerd.",
      takenAlternatives: "Deze alternatieven zijn nog wel vrij:",
      sameCastleOtherTime: (start: string, end: string) => `Hetzelfde luchtkussen van ${start} tot ${end}`,
      limit: (max: number) =>
        `Er staan al ${max} openstaande reserveringen op dit e-mailadres (aangevraagd of bevestigd). Annuleer er een via de link in je bevestigingsmail, of neem contact op met SBG.`,
      castleUnknown: "Dit luchtkussen bestaat niet (meer).",
      generic: "Er ging iets mis bij het opslaan. Probeer het opnieuw.",
    },
  },

  price: {
    heading: "Prijsindicatie",
    lines: {
      rental: "Huur (1 dag)",
      setup: "Op- en afbouw",
      generator: "Aggregaat",
    } satisfies Record<PriceLineKind, string>,
    free: "Gratis",
    subtotal: "Totaal excl. btw",
    vat: (pct: number) => `Btw ${pct}%`,
    total: "Totaal incl. btw",
    note: "Indicatie. SBG bevestigt de definitieve prijs; betalen doe je pas na bevestiging.",
  },

  confirmation: {
    eyebrow: "Aanvraag ontvangen",
    title: "Bedankt! Je reservering is aangevraagd.",
    reference: "Je referentie",
    referenceHint: "Noem dit nummer als je contact opneemt met SBG.",
    emailSent: (email: string) => `We hebben een bevestiging gestuurd naar ${email}. Check ook je spammap.`,
    nextSteps: "Hoe nu verder?",
    steps: [
      "SBG controleert je aanvraag en bevestigt binnen 1 werkdag.",
      "Je ontvangt een e-mail zodra de reservering definitief is.",
      "Via de link in de e-mail kun je je reservering bekijken, verzetten of annuleren.",
    ],
    manage: "Bekijk of wijzig je aanvraag",
    another: "Nog een luchtkussen reserveren",
    status: "Status: aangevraagd",
  },

  date: {
    /** "zaterdag 26 december 2026" */
    long: (date: string) =>
      new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${date}T00:00:00Z`),
      ),
    /** "za 26 dec" */
    short: (date: string) =>
      new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
        new Date(`${date}T00:00:00Z`),
      ),
    timeRange: (start: string, end: string) => `${start}–${end} uur`,
  },

  notFound: {
    title: "Pagina niet gevonden",
    body: "Deze pagina of dit luchtkussen bestaat niet.",
  },
} as const;

export type Messages = typeof nl;
