/**
 * Dutch strings for the emails and the customer's manage page (/reservering/…).
 * Kept here (email workstream) rather than in src/i18n/ so the two workstreams don't edit
 * the same file; can be merged into src/i18n/nl.ts later. No customer-facing text in components.
 */
export const emailNl = {
  brand: "Luchtkussen reserveren",
  brandSuffix: "(demo)",
  company: "SBG Verhuur",
  demoNotice:
    "Dit is een demo-omgeving voor een sollicitatiecase. Er wordt geen luchtkussen geleverd en er wordt niets in rekening gebracht.",

  status: {
    requested: "Aangevraagd",
    confirmed: "Bevestigd",
    cancelled: "Geannuleerd",
  },
  statusExplanation: {
    requested: "SBG bevestigt je aanvraag binnen 1 werkdag.",
    confirmed: "Je reservering is bevestigd door SBG.",
    cancelled: "Deze reservering is geannuleerd.",
  },

  setupOption: {
    full: "Op- en afbouw door SBG",
    assisted: "Samen opbouwen met SBG",
    self: "Zelf op- en afbouwen",
  },
  delivery: {
    yes: "Bezorgen en ophalen door SBG",
    no: "Zelf ophalen en terugbrengen",
  },

  labels: {
    reference: "Reserveringsnummer",
    castle: "Luchtkussen",
    date: "Datum",
    time: "Tijd",
    address: "Adres van het feest",
    setup: "Op- en afbouw",
    delivery: "Bezorging",
    extras: "Extra's",
    generator: "Aggregaat (geen stroom op locatie)",
    notes: "Opmerkingen",
    status: "Status",
  },
  price: {
    heading: "Prijsoverzicht",
    day: "Huur (1 dag)",
    setup: "Op- en afbouw",
    generator: "Aggregaat",
    subtotal: "Subtotaal excl. btw",
    vat: "Btw 21%",
    total: "Totaal incl. btw",
    paymentNote: "Betalen hoeft nu nog niet: SBG stuurt je na bevestiging de betaalgegevens.",
  },

  confirmation: {
    subject: (reference: string, castle: string) => `Je aanvraag ${reference}: ${castle}`,
    preview: (castle: string, date: string) => `We hebben je aanvraag voor ${castle} op ${date} ontvangen.`,
    heading: "Bedankt voor je aanvraag!",
    intro: (name: string) =>
      `Hoi ${name}, we hebben je reservering ontvangen. Hieronder vind je alle gegevens op een rij.`,
    calendarNote: "In de bijlage zit een agenda-item (.ics), zodat je de datum niet vergeet.",
  },
  moved: {
    subject: (reference: string) => `Je reservering ${reference} is verplaatst`,
    preview: (date: string) => `Je reservering is verplaatst naar ${date}.`,
    heading: "Je reservering is verplaatst",
    intro: (name: string, oldDate: string) =>
      `Hoi ${name}, je reservering van ${oldDate} is verplaatst. SBG bevestigt de nieuwe datum binnen 1 werkdag.`,
    calendarNote: "Het bijgevoegde agenda-item (.ics) vervangt het vorige.",
  },
  confirmed: {
    subject: (reference: string) => `Je reservering ${reference} is bevestigd`,
    preview: (castle: string, date: string) => `SBG heeft je reservering voor ${castle} op ${date} bevestigd.`,
    heading: "Je reservering is bevestigd!",
    intro: (name: string) =>
      `Hoi ${name}, goed nieuws: SBG heeft je reservering bevestigd. Het luchtkussen staat voor je klaar.`,
    paymentNote: "SBG stuurt je de betaalgegevens apart. In deze demo wordt er niets betaald.",
    manageNote: (cutoffDays: number) =>
      `Wil je nog iets wijzigen? Gebruik de link in je eerste e-mail (je aanvraagbevestiging). Annuleren of verplaatsen kan zelf tot ${cutoffDays} dagen voor je feest.`,
    calendarNote: "Het bijgevoegde agenda-item (.ics) werkt je eerdere agenda-item bij naar ‘bevestigd’.",
  },
  cancelled: {
    subject: (reference: string) => `Je reservering ${reference} is geannuleerd`,
    preview: (castle: string, date: string) => `Je reservering voor ${castle} op ${date} is geannuleerd.`,
    heading: "Je reservering is geannuleerd",
    intro: (name: string) =>
      `Hoi ${name}, je reservering is geannuleerd. Jammer dat het niet doorgaat! Je hoeft verder niets te doen.`,
    refundNote:
      "Heb je al betaald? Dan regelt SBG de terugbetaling. In deze demo wordt er niets betaald.",
    rebook: "Toch een luchtkussen nodig? Je kunt altijd een nieuwe aanvraag doen.",
    rebookCta: "Nieuwe aanvraag",
  },

  manageCta: "Reservering bekijken of wijzigen",
  manageHint: (cutoffDays: number) =>
    `Annuleren of verplaatsen kan zelf tot ${cutoffDays} dagen voor je feest, via de knop hierboven.`,
  contact: {
    heading: "Vragen?",
    body: "Neem contact op met SBG Verhuur en vermeld je reserveringsnummer.",
    linkLabel: "sbgverhuur.nl",
    url: "https://www.sbgverhuur.nl",
  },
  footer: "SBG Verhuur · Dijkgraafstraat 4 · 2288 JA Rijswijk",

  calendar: {
    summary: (castle: string, reference: string) => `Luchtkussen ${castle} (${reference})`,
    description: (reference: string, manageUrl: string) =>
      `Reservering ${reference} bij SBG Verhuur.\nBekijken, verplaatsen of annuleren: ${manageUrl}`,
    descriptionConfirmed: (reference: string) =>
      `Reservering ${reference} bij SBG Verhuur (bevestigd).\nWijzigen: via de link in je aanvraagbevestiging.`,
  },
} as const;

export const manageNl = {
  metaTitle: "Je reservering",
  notFound: {
    heading: "Reservering niet gevonden",
    body: "Deze link is ongeldig of verlopen. Controleer of je de volledige link uit de e-mail hebt gebruikt.",
    cta: "Naar de homepage",
  },
  loading: "Reservering laden…",
  heading: "Je reservering",
  eventPassed: "Dit feest is al geweest. Wijzigen is niet meer mogelijk.",
  cancelledOn: (date: string) => `Geannuleerd op ${date}.`,

  actions: {
    heading: "Wijzigen",
    cutoffInfo: (cutoffDays: number, deadline: string) =>
      `Je kunt zelf annuleren of verplaatsen tot ${cutoffDays} dagen voor je feest (uiterlijk ${deadline}).`,
    insideCutoff: (cutoffDays: number) =>
      `Je feest is binnen ${cutoffDays} dagen. Zelf annuleren of verplaatsen kan niet meer; neem contact op met SBG.`,
  },
  cancel: {
    heading: "Annuleren",
    body: "Annuleren is kosteloos. Heb je al betaald? Dan regelt SBG de terugbetaling (in deze demo wordt niets betaald).",
    button: "Reservering annuleren",
    confirm: "Weet je het zeker? Dit kan niet ongedaan worden gemaakt.",
    confirmButton: "Ja, annuleer mijn reservering",
    keep: "Nee, behouden",
    success: "Je reservering is geannuleerd. We hebben je een bevestiging gemaild.",
    requestHeading: "Annulering aanvragen",
    requestBody:
      "Wil je toch annuleren? Neem contact op met SBG en vermeld je reserveringsnummer. Zij bespreken de mogelijkheden en regelen een eventuele terugbetaling.",
  },
  move: {
    heading: "Verplaatsen",
    body: (left: number) =>
      left === 1
        ? "Je kunt je reservering 1 keer zelf verplaatsen naar een vrije datum en tijd voor hetzelfde luchtkussen."
        : `Je kunt je reservering nog ${left} keer zelf verplaatsen naar een vrije datum en tijd voor hetzelfde luchtkussen.`,
    used: "Je hebt je reservering al verplaatst. Nog een keer wijzigen? Neem contact op met SBG.",
    date: "Nieuwe datum",
    start: "Begintijd",
    end: "Eindtijd",
    busy: "Bezet op deze dag (incl. op- en afbouw):",
    free: "Het luchtkussen is deze hele dag vrij.",
    conflict: "Deze tijd overlapt met een andere reservering (incl. op- en afbouw). Kies een andere begin- of eindtijd.",
    checking: "Beschikbaarheid controleren…",
    button: "Verplaatsen",
    success: "Je reservering is verplaatst. We hebben je een bevestiging gemaild; SBG bevestigt de nieuwe datum binnen 1 werkdag.",
    reconfirmNote: "Na verplaatsen bevestigt SBG de nieuwe datum opnieuw.",
  },
  errors: {
    generic: "Er ging iets mis. Probeer het opnieuw of neem contact op met SBG.",
    notAllowed: "Deze actie is niet (meer) mogelijk voor deze reservering.",
    invalidDate: "Kies een geldige datum.",
    tooSoon: "Kies een datum die minstens 1 dag in de toekomst ligt.",
    tooFar: "Zo ver vooruit kun je nog niet reserveren.",
    sameSlot: "Dit is je huidige datum en tijd.",
    invalidTime: (open: string, close: string, minHours: number) =>
      `Kies een tijd tussen ${open} en ${close}, minimaal ${minHours} uur.`,
    taken: "Het luchtkussen is op dat moment al gereserveerd (of nog niet opgeruimd). Kies een andere tijd of datum.",
  },
  contactHeading: "Contact met SBG",
} as const;
