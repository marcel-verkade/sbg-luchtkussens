/**
 * Seed catalogue: SBG's real inflatables, taken from the sbgverhuur.nl webshop (read 2026-12-20).
 *
 * - Prices are per day, in euro cents, excl. VAT — as shown on their site.
 * - Photos are linked from sbgverhuur.nl (not stored in this repo).
 * - `bufferMinutes` (setup/teardown time between two bookings) is OUR assumption, not SBG data:
 *   60 min for small units, 90 for large ones, 120 for the biggest obstacle courses.
 * - Skydancer and Peuterhoek are left out: no play inflatables / no spec table.
 */

export type CastleCategory = "bounce" | "slide" | "obstacle_course" | "game" | "sports";

export interface CastleSeed {
  slug: string;
  name: string;
  category: CastleCategory;
  /** IPS: interactive game with light spots and score display. */
  interactive: boolean;
  description: string;
  lengthM: number;
  widthM: number;
  heightM: number | null;
  /** Free space the customer needs (length × width). */
  spaceLengthM: number;
  spaceWidthM: number;
  minPassageM: number;
  /** Users on the inflatable at the same time. */
  maxUsers: number;
  minAge: number;
  blower: string;
  powerRequirement: string;
  pricePerDayCents: number;
  /** Op- en afbouw options: SBG does it / SBG with customer's help / customer alone. */
  setupFullCents: number;
  setupAssistedCents: number;
  setupSelfCents: number;
  bufferMinutes: number;
  imageUrl: string;
  sourceUrl: string;
}

const SITE = "https://www.sbgverhuur.nl";
const IMG = `${SITE}/wp-content/uploads`;
const POWER = "220V – 16A";

/** The two setup price tiers SBG uses (excl. VAT). */
const SETUP_SMALL = { setupFullCents: 4000, setupAssistedCents: 2000, setupSelfCents: 0 };
const SETUP_LARGE = { setupFullCents: 8000, setupAssistedCents: 4000, setupSelfCents: 0 };

export const castles: CastleSeed[] = [
  // ── Springkussens ────────────────────────────────────────────────
  {
    slug: "boog",
    name: "Springkussen Boog",
    category: "bounce",
    interactive: false,
    description: "Klassiek springkussen met overkapping, dus ook geschikt bij zon of een bui.",
    lengthM: 5, widthM: 4, heightM: 3.4, spaceLengthM: 7, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 10000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2020/02/Luchtkussens_14logo.jpg`, sourceUrl: `${SITE}/product/boog/`,
  },
  {
    slug: "open-circus",
    name: "Springkussen Open Circus",
    category: "bounce",
    interactive: false,
    description: "Vrolijk open springkussen in circusthema, ideaal voor de kleintjes.",
    lengthM: 4, widthM: 4, heightM: 3.4, spaceLengthM: 6, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 8000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2020/11/2.png`, sourceUrl: `${SITE}/product/open-circus/`,
  },
  {
    slug: "circus-met-dak",
    name: "Springkussen Circus met dak",
    category: "bounce",
    interactive: false,
    description: "Circusspringkussen met dak voor de kleintjes, beschut tegen zon en regen.",
    lengthM: 5, widthM: 4, heightM: 3.4, spaceLengthM: 7, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 12000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2020/11/1.png`, sourceUrl: `${SITE}/product/circus-met-dak/`,
  },
  {
    slug: "unicorn-combo-slide",
    name: "Unicorn Combo Slide",
    category: "bounce",
    interactive: false,
    description: "Springkussen met glijbaan in eenhoornthema, met 3D-figuren.",
    lengthM: 5, widthM: 4, heightM: 3.4, spaceLengthM: 7, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 12000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2022/08/VERHUUR_JULI.jpg`, sourceUrl: `${SITE}/product/unicorn-combo-slide/`,
  },
  {
    slug: "dino-combo-slide",
    name: "Dino Combo Slide",
    category: "bounce",
    interactive: false,
    description: "Springkussen met glijbaan in dinothema, met 3D-figuren en animaties.",
    lengthM: 5, widthM: 4, heightM: 3.4, spaceLengthM: 7, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 12000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2022/05/Untitled-design-56.jpg`, sourceUrl: `${SITE}/product/dino-combo-slide/`,
  },
  {
    slug: "amazone-combo-slide",
    name: "Amazone Combo Slide",
    category: "bounce",
    interactive: false,
    description: "Springkussen met glijbaan in amazonethema, met 3D-figuren en animaties.",
    lengthM: 5, widthM: 4, heightM: 3.4, spaceLengthM: 7, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 4, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 12000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2024/06/Springkussens_23.jpg`, sourceUrl: `${SITE}/product/amazone-combo-slide/`,
  },
  {
    slug: "krokodil-multiplay",
    name: "Krokodil Multiplay",
    category: "bounce",
    interactive: false,
    description: "Overdekte multiplay in krokodilthema met pilaren, tunnel en glijbaan.",
    lengthM: 5.4, widthM: 5, heightM: 3.6, spaceLengthM: 7.4, spaceWidthM: 7, minPassageM: 2,
    maxUsers: 8, minAge: 4, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 15000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2023/03/klein08.jpg`, sourceUrl: `${SITE}/product/krokodil-multiplay/`,
  },

  // ── Glijbanen ────────────────────────────────────────────────────
  {
    slug: "glijbaan-haai-met-multiplay",
    name: "Glijbaan Haai met Multiplay",
    category: "slide",
    interactive: false,
    description: "Grote glijbaan in haaienthema met multiplay, ruim 6 meter hoog.",
    lengthM: 12.5, widthM: 4, heightM: 6.4, spaceLengthM: 15, spaceWidthM: 6, minPassageM: 2,
    maxUsers: 6, minAge: 6, blower: "2× 1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 21000, ...SETUP_LARGE, bufferMinutes: 90,
    imageUrl: `${IMG}/2022/05/VERHUUR_SBG_apr_2_klein.jpg`, sourceUrl: `${SITE}/product/glijbaan-haai-met-multiplay/`,
  },

  // ── Stormbanen ───────────────────────────────────────────────────
  {
    slug: "stormbaan-piraat",
    name: "Stormbaan Piraat (9m)",
    category: "obstacle_course",
    interactive: false,
    description: "Compacte stormbaan in piratenthema met 3D-objecten.",
    lengthM: 9.5, widthM: 3.8, heightM: 6, spaceLengthM: 11.5, spaceWidthM: 5.8, minPassageM: 2,
    maxUsers: 8, minAge: 4, blower: "2× 1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 18000, ...SETUP_LARGE, bufferMinutes: 90,
    imageUrl: `${IMG}/2023/03/stormbaan-piratenboot-9m1.jpg`, sourceUrl: `${SITE}/product/stormbaan-piraat/`,
  },
  {
    slug: "stormbaan-rollercoaster",
    name: "Stormbaan Rollercoaster (13,5m)",
    category: "obstacle_course",
    interactive: false,
    description: "Stormbaan in achtbaanthema met een dubbel parcours: wie is het eerst?",
    lengthM: 13.5, widthM: 3.4, heightM: 4.5, spaceLengthM: 15.5, spaceWidthM: 5.4, minPassageM: 2,
    maxUsers: 12, minAge: 4, blower: "2× 1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 20000, ...SETUP_LARGE, bufferMinutes: 90,
    imageUrl: `${IMG}/2023/03/Modulaire-stormbaan-rollercoaster-135m9.jpg`, sourceUrl: `${SITE}/product/stormbaan-rollercoaster/`,
  },
  {
    slug: "stormbaan-kasteel",
    name: "Stormbaan Kasteel (17m)",
    category: "obstacle_course",
    interactive: false,
    description: "Extra brede stormbaan van 17 meter in kasteelthema met 7 spelelementen.",
    lengthM: 17.3, widthM: 5.6, heightM: 6.3, spaceLengthM: 19.3, spaceWidthM: 7.6, minPassageM: 2,
    maxUsers: 12, minAge: 4, blower: "2× 1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 22000, ...SETUP_LARGE, bufferMinutes: 120,
    imageUrl: `${IMG}/2023/03/klein12.jpg`, sourceUrl: `${SITE}/product/stormbaan-kasteel/`,
  },
  {
    slug: "stormbaan-jungle-run",
    name: "Stormbaan Jungle Run (17m)",
    category: "obstacle_course",
    interactive: false,
    description: "Stormbaan van 17 meter in junglethema met palmbomen en ruïnepoorten.",
    lengthM: 17, widthM: 4, heightM: null, spaceLengthM: 22, spaceWidthM: 9, minPassageM: 2,
    maxUsers: 8, minAge: 6, blower: "2× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 22000, ...SETUP_LARGE, bufferMinutes: 120,
    imageUrl: `${IMG}/2020/02/Luchtkussens_3logoklein-1.jpg`, sourceUrl: `${SITE}/product/stormbaan-jungle-run/`,
  },
  {
    slug: "stormbaan-formule-1",
    name: "Stormbaan Formule 1 (17m)",
    category: "obstacle_course",
    interactive: false,
    description: "Racestormbaan met Mega Roll, Flipper Wall, touwladders, tunnel en klimnet.",
    lengthM: 17, widthM: 3.8, heightM: 5, spaceLengthM: 22, spaceWidthM: 8, minPassageM: 2,
    maxUsers: 8, minAge: 6, blower: "2× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 22000, ...SETUP_LARGE, bufferMinutes: 120,
    imageUrl: `${IMG}/2020/02/Luchtkussens_34klein.jpg`, sourceUrl: `${SITE}/product/stormbaan-formule-1/`,
  },
  {
    slug: "ips-stormbaan-time-run",
    name: "IPS Stormbaan Time Run (15m)",
    category: "obstacle_course",
    interactive: true,
    description: "Interactieve stormbaan op tijd, met klimhelling voor twee en een sprong van ruim 3 meter.",
    lengthM: 15, widthM: 3.6, heightM: 5.5, spaceLengthM: 17, spaceWidthM: 5.6, minPassageM: 2,
    maxUsers: 2, minAge: 6, blower: "2× 1,5 kW", powerRequirement: POWER,
    pricePerDayCents: 25000, ...SETUP_LARGE, bufferMinutes: 120,
    imageUrl: `${IMG}/2023/03/ips-time-run-15m4.jpg`, sourceUrl: `${SITE}/product/ips-stormbaan-time-run/`,
  },

  // ── IPS-games (interactief) ──────────────────────────────────────
  {
    slug: "ips-hit-tafel",
    name: "IPS Hit Tafel",
    category: "game",
    interactive: true,
    description: "Interactieve reactietafel met lichtspots en automatisch scorebord.",
    lengthM: 1.3, widthM: 2.6, heightM: 0.8, spaceLengthM: 3.3, spaceWidthM: 4.6, minPassageM: 2,
    maxUsers: 2, minAge: 6, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 8000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2024/06/Springkussens_16.jpg`, sourceUrl: `${SITE}/product/ips-hit-tafel/`,
  },
  {
    slug: "ips-basketbal",
    name: "IPS Basketbal",
    category: "game",
    interactive: true,
    description: "Interactieve basketbalgame met lichtspots en scoredisplay.",
    lengthM: 4.7, widthM: 4.8, heightM: 3.5, spaceLengthM: 6.7, spaceWidthM: 6.8, minPassageM: 2,
    maxUsers: 2, minAge: 6, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 18000, ...SETUP_LARGE, bufferMinutes: 60,
    imageUrl: `${IMG}/2023/03/IPS-Basketbal-1.jpg`, sourceUrl: `${SITE}/product/ips-basketbal/`,
  },
  {
    slug: "ips-combi-sport-arena",
    name: "IPS Combi Sportarena",
    category: "game",
    interactive: true,
    description: "Interactieve sportarena: blaster, voetbal, basketbal en pijl en boog in één.",
    lengthM: 5.5, widthM: 5, heightM: 3.5, spaceLengthM: 7.5, spaceWidthM: 7, minPassageM: 2,
    maxUsers: 2, minAge: 6, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 18000, ...SETUP_LARGE, bufferMinutes: 60,
    imageUrl: `${IMG}/2023/03/Springkussens_11.jpg`, sourceUrl: `${SITE}/product/ips-combi-sport-arena/`,
  },
  {
    slug: "ips-bungee-run-piraat",
    name: "IPS Bungee Run Piraat",
    category: "game",
    interactive: true,
    description: "Bungee run in piratenthema: wie komt het verst? Met IPS-spots en display.",
    lengthM: 10, widthM: 3.6, heightM: 2.6, spaceLengthM: 12, spaceWidthM: 5.6, minPassageM: 2,
    maxUsers: 2, minAge: 6, blower: "1,1 kW", powerRequirement: POWER,
    // This one charges €20 for the IPS option even when the customer sets up alone.
    pricePerDayCents: 18000, setupFullCents: 8000, setupAssistedCents: 4000, setupSelfCents: 2000, bufferMinutes: 90,
    imageUrl: `${IMG}/2024/06/Springkussens_6.jpg`, sourceUrl: `${SITE}/product/ips-bungee-run-piraat/`,
  },

  // ── Sport ────────────────────────────────────────────────────────
  {
    slug: "zweefbal",
    name: "Zweefbal",
    category: "sports",
    interactive: false,
    description: "Behendigheidsspel waarbij ballen zweven op luchtkegels.",
    lengthM: 4.5, widthM: 1.2, heightM: 1.3, spaceLengthM: 6.5, spaceWidthM: 3.2, minPassageM: 2,
    maxUsers: 8, minAge: 6, blower: "1,1 kW", powerRequirement: POWER,
    pricePerDayCents: 8000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2023/03/klein02.jpg`, sourceUrl: `${SITE}/product/zweefbal/`,
  },
  {
    slug: "voetbal-boarding",
    name: "Voetbalboarding",
    category: "sports",
    interactive: false,
    description: "Opblaasbaar voetbalveld voor een 3-tegen-3-toernooi, team rood tegen blauw.",
    lengthM: 9, widthM: 4, heightM: 2.5, spaceLengthM: 13, spaceWidthM: 7, minPassageM: 2,
    maxUsers: 6, minAge: 6, blower: "1× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 8000, ...SETUP_SMALL, bufferMinutes: 60,
    imageUrl: `${IMG}/2020/02/Luchtkussens_45klein.jpg`, sourceUrl: `${SITE}/product/voetbal-boarding/`,
  },
  {
    slug: "pannaveld-3-in-1",
    name: "Pannaveld 3-in-1",
    category: "sports",
    interactive: false,
    description: "Drie pannaveldjes met goaltjes, voor 1-tegen-1 of 2-tegen-2.",
    lengthM: 15, widthM: 7, heightM: 1, spaceLengthM: 20, spaceWidthM: 12, minPassageM: 2,
    maxUsers: 12, minAge: 4, blower: "1× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 12000, ...SETUP_SMALL, bufferMinutes: 90,
    imageUrl: `${IMG}/2020/02/Luchtkussens_20logoklein.jpg`, sourceUrl: `${SITE}/product/pannaveld-3-in-1/`,
  },
  {
    slug: "levend-tafelvoetbal",
    name: "Levend Tafelvoetbal",
    category: "sports",
    interactive: false,
    description: "Tafelvoetbal op ware grootte, waarbij de spelers zelf de poppetjes zijn.",
    lengthM: 12, widthM: 6, heightM: 3, spaceLengthM: 14, spaceWidthM: 8, minPassageM: 2,
    maxUsers: 10, minAge: 10, blower: "2× 1100 W", powerRequirement: POWER,
    pricePerDayCents: 19000, ...SETUP_LARGE, bufferMinutes: 90,
    imageUrl: `${IMG}/2020/02/Luchtkussens_23klein.jpg`, sourceUrl: `${SITE}/product/levend-tafelvoetbal/`,
  },
];
