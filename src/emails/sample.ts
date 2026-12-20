import type { ReservationView } from "../lib/email/view";

/** Sample data for the React Email preview server (`npm run email:dev`). Not used at runtime. */
export const sampleView: ReservationView = {
  reference: "SBG-K7Q2M9",
  customerName: "Sanne Jansen",
  firstName: "Sanne",
  castleName: "Unicorn Combo Slide",
  castleImageUrl: "https://www.sbgverhuur.nl/wp-content/uploads/2020/02/Luchtkussens_14logo.jpg",
  castleUrl: "https://www.sbgverhuur.nl/",
  date: "zaterdag 9 januari 2027",
  startTime: "13:00",
  endTime: "17:00",
  addressLines: ["Voorbeeldstraat 1", "2280 AA Rijswijk"],
  setup: "Op- en afbouw door SBG",
  delivery: "Bezorgen en ophalen door SBG",
  extras: ["Aggregaat (geen stroom op locatie)"],
  notes: "Graag in de achtertuin opzetten.",
  status: "requested",
  statusLabel: "Aangevraagd",
  statusExplanation: "SBG bevestigt je aanvraag binnen 1 werkdag.",
  priceLines: [
    { label: "Huur (1 dag)", amount: "€ 150,00" },
    { label: "Op- en afbouw door SBG", amount: "€ 40,00" },
    { label: "Aggregaat", amount: "€ 80,00" },
  ],
  subtotal: "€ 270,00",
  vat: "€ 56,70",
  total: "€ 326,70",
};

export const sampleManageUrl = "http://localhost:3000/reservering/SBG-K7Q2M9?token=preview";
export const sampleSiteUrl = "http://localhost:3000";
