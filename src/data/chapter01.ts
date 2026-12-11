/**
 * Chapter 01 — The World of Sound.
 * Scroll choreography: one master progress (0..1) mapped through keyframes.
 * Positions are authored in viewport heights (vh) along the scroll track and
 * normalised here, so adding a level never means re-timing the others.
 * Every visual parameter derives from this table — edit here, not in components.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import type { Keyframe } from "@/scenes/transitions/timeline";
import { cabinForest } from "@/scenes/environments/cabinForest";
import { library } from "@/scenes/environments/library";
import { quietHome, HOME_VIEW } from "@/scenes/environments/quietHome";
import { suburb } from "@/scenes/environments/suburb";
import { restaurant } from "@/scenes/environments/restaurant";
import { cityStreet } from "@/scenes/environments/cityStreet";
import { denseTraffic } from "@/scenes/environments/denseTraffic";
import { metro } from "@/scenes/environments/metro";
import { motorcycle } from "@/scenes/environments/motorcycle";
import { concert } from "@/scenes/environments/concert";
import { siren } from "@/scenes/environments/siren";
import type { SourceId } from "./soundLevels";
import type { Localized } from "@/i18n";

export const INK = "#42413C";

/** Environment sequence for the morph engine (index = stage). Colour is driven by dB (palette.ts). */
export const CHAPTER01_ENVIRONMENTS: EnvironmentDefinition[] = [
  cabinForest, // 0 · 10–20 dB
  library, // 1 · 30 dB
  quietHome, // 2 · 40 dB
  suburb, // 3 · 50 dB
  restaurant, // 4 · 60 dB
  cityStreet, // 5 · 70 dB
  denseTraffic, // 6 · 80 dB
  metro, // 7 · 85 dB — public transport
  motorcycle, // 8 · 90 dB
  concert, // 9 · 100 dB
  siren, // 10 · 110 dB
];

export type ChapterKeyframe = Keyframe;

interface Beat {
  vh: number;
  stage: number;
  dB: number;
  wind: number;
  position: Vec3;
  target: Vec3;
}

/** Morph length and resting length (vh) for every level after 40 dB. */
const MORPH_VH = 260;
const HOLD_VH = 170;

const beats: Beat[] = [
  // Hero: the cabin sits to the right, behind the title
  { vh: 0, stage: 0, dB: 10, wind: 0.18, position: [6.2, 4.4, 18.5], target: [-4.6, 2.3, -0.5] },
  { vh: 69, stage: 0, dB: 10, wind: 0.18, position: [6.0, 4.2, 17.6], target: [-4.3, 2.2, -0.5] },
  // 10 dB: close, three-quarter view of the cabin
  { vh: 235, stage: 0, dB: 10, wind: 0.15, position: [7.4, 2.5, 10.8], target: [-2.6, 1.9, 0] },
  // 20 dB: pull back and up — the forest is revealed, the wind rises
  { vh: 412, stage: 0, dB: 20, wind: 0.85, position: [-1.2, 6.6, 19.5], target: [-3.2, 2.4, -1.8] },
  { vh: 470, stage: 0, dB: 20, wind: 0.85, position: [-0.8, 6.3, 18.8], target: [-3.0, 2.4, -2.2] },
  // 30 dB: the forest becomes the hall, the cabin the furniture
  { vh: 784, stage: 1, dB: 30, wind: 0.12, position: [2.3, 4.3, 15.5], target: [-2.7, 1.6, -4.4] },
  { vh: 980, stage: 1, dB: 30, wind: 0.12, position: [1.9, 3.8, 14.0], target: [-2.7, 1.7, -4.6] },
  { vh: 1036, stage: 1, dB: 30, wind: 0.12, position: [2.2, 3.9, 13.6], target: [-2.7, 1.7, -4.4] },
  // 40 dB: the hall closes into a room, the reading table into a sofa
  { vh: 1288, stage: 2, dB: 40, wind: 0.1, position: HOME_VIEW, target: [-1.7, 0.95, -2.1] },
  { vh: 1400, stage: 2, dB: 40, wind: 0.1, position: [HOME_VIEW[0] - 0.3, HOME_VIEW[1] - 0.1, HOME_VIEW[2] - 0.6], target: [-1.7, 1.0, -2.2] },
];

/** From 50 dB on, every level is a morph followed by a slow dolly while it rests. */
const LEVELS: Array<{ stage: number; dB: number; wind: number; from: [Vec3, Vec3]; to: [Vec3, Vec3] }> = [
  // 50 dB: outside — the home becomes a street of houses
  { stage: 3, dB: 50, wind: 0.3, from: [[9.6, 5.8, 17.4], [-4.0, 2.3, -3.2]], to: [[9.0, 5.4, 16.2], [-3.8, 2.3, -3.4]] },
  // 60 dB: back inside, among many tables
  { stage: 4, dB: 60, wind: 0.35, from: [[7.4, 4.3, 11.6], [-2.2, 1.0, -1.6]], to: [[6.8, 4.0, 10.6], [-2.1, 1.0, -1.8]] },
  // 70 dB: the city street
  { stage: 5, dB: 70, wind: 0.45, from: [[9.6, 5.6, 18.0], [-4.4, 3.0, -2.8]], to: [[9.0, 5.2, 16.8], [-4.2, 3.0, -3.0]] },
  // 80 dB: dense traffic, seen from above
  { stage: 6, dB: 80, wind: 0.6, from: [[8.4, 5.4, 14.2], [-3.8, 1.2, -1.6]], to: [[7.8, 5.0, 13.2], [-3.6, 1.2, -1.8]] },
  // 85 dB: public transport — underground, the train pulls in
  { stage: 7, dB: 85, wind: 0.7, from: [[7.6, 4.6, 14.6], [-3.4, 2.2, 0.4]], to: [[7.0, 4.3, 13.6], [-3.2, 2.2, 0.2]] },
  // 90 dB: one machine, close up
  { stage: 8, dB: 90, wind: 0.8, from: [[5.4, 2.7, 9.4], [-2.4, 1.3, -1.6]], to: [[4.9, 2.5, 8.6], [-2.2, 1.3, -1.7]] },
  // 100 dB: the concert
  { stage: 9, dB: 100, wind: 1.0, from: [[9.0, 5.8, 19.5], [-4.4, 3.4, -4.0]], to: [[8.2, 5.4, 18.0], [-4.2, 3.4, -4.2]] },
  // 110 dB: beyond comfort
  { stage: 10, dB: 110, wind: 1.2, from: [[8.6, 4.2, 14.4], [-3.2, 2.0, -1.6]], to: [[7.8, 3.9, 13.2], [-3.0, 2.0, -1.7]] },
];

let cursor = beats[beats.length - 1].vh;
/** vh at which each level arrives (morph complete) — used to place statements. */
export const ARRIVAL_VH: Record<number, number> = { 10: 235, 20: 412, 30: 784, 40: 1288 };
LEVELS.forEach((l, i) => {
  const arrive = cursor + MORPH_VH;
  const hold = arrive + HOLD_VH + (i === LEVELS.length - 1 ? 140 : 0);
  beats.push({ vh: arrive, stage: l.stage, dB: l.dB, wind: l.wind, position: l.from[0], target: l.from[1] });
  beats.push({ vh: hold, stage: l.stage, dB: l.dB, wind: l.wind, position: l.to[0], target: l.to[1] });
  ARRIVAL_VH[l.dB] = arrive;
  cursor = hold;
});

/** Total scroll length of the chapter, in viewport heights. */
export const SCROLL_LENGTH_VH = cursor;

const at = (vh: number) => vh / SCROLL_LENGTH_VH;

export const KEYFRAMES: ChapterKeyframe[] = beats.map((b) => ({
  at: at(b.vh),
  stage: b.stage,
  dB: b.dB,
  wind: b.wind,
  scatter: 1,
  camera: { position: b.position, target: b.target },
}));

/** Scroll windows for editorial statements: [fadeInStart, fullIn, fadeOutStart, gone]. */
export interface Statement {
  id: string;
  window: [number, number, number, number];
  kicker: Localized;
  heading: Localized;
  body: Localized;
  source?: SourceId | SourceId[];
}

/** Window around a level's arrival: fades in just before, holds while it rests. */
const around = (dB: number): [number, number, number, number] => {
  const a = ARRIVAL_VH[dB];
  return [at(a - 30), at(a + 20), at(a + HOLD_VH + 30), at(a + HOLD_VH + 80)];
};

export const HERO_WINDOW: [number, number, number, number] = [-1, -0.5, at(49), at(127)];

export const STATEMENTS: Statement[] = [
  {
    id: "rarely-absolute",
    window: [at(147), at(196), at(304), at(353)],
    kicker: { en: "10 dB(A)", fr: "10 dB(A)" },
    heading: { en: "Silence is rarely absolute.", fr: "Le silence est rarement absolu." },
    body: { en: "Even far from any road, the ear keeps registering something: breath, a creaking beam, air moving through a room.", fr: "Même loin de toute route, l'oreille perçoit toujours quelque chose : un souffle, une poutre qui craque, l'air qui circule dans une pièce." },
    source: "purdue",
  },
  {
    id: "logarithmic",
    window: [at(363), at(412), at(519), at(568)],
    kicker: { en: "+10 dB = ×10 intensity", fr: "+10 dB = ×10 en intensité" },
    heading: { en: "Every ten decibels, ten times the energy.", fr: "Dix décibels de plus, dix fois plus d'énergie." },
    body: {
      en: "The counter shows sound pressure level, on a logarithmic scale: 20 dB carries ten times the intensity of 10 dB, yet sounds only about twice as loud. Pitch — frequency — is another dimension: the ear sorts it along the cochlea, and the counter does not show it.",
      fr: "Le compteur affiche le niveau de pression acoustique, sur une échelle logarithmique : 20 dB transportent dix fois l'intensité de 10 dB, mais ne paraissent qu'environ deux fois plus forts. La hauteur — la fréquence — est une autre dimension : l'oreille la trie le long de la cochlée, et le compteur ne l'affiche pas.",
    },
    source: ["purdue", "nidcd-hearing"],
  },
  {
    id: "rest",
    window: [at(813), at(862), at(980), at(1029)],
    kicker: { en: "30 dB(A)", fr: "30 dB(A)" },
    heading: { en: "Quiet is a condition for rest.", fr: "Le calme est une condition du repos." },
    body: { en: "WHO guidance recommends less than 30 dB(A) in bedrooms at night for good-quality sleep, and less than 35 dB(A) in classrooms for learning.", fr: "L'OMS recommande moins de 30 dB(A) dans les chambres la nuit pour un sommeil de bonne qualité, et moins de 35 dB(A) dans les salles de classe pour apprendre." },
    source: "who-europe",
  },
  {
    id: "city-floor",
    window: [at(1260), at(1309), at(1440), at(1490)],
    kicker: { en: "40 dB(A) · Lnight", fr: "40 dB(A) · Lnight" },
    heading: { en: "Forty decibels is where the city begins.", fr: "À quarante décibels commence la ville." },
    body: { en: "Reference tables place the lowest limit of urban ambient sound around 40 dB. For the night, WHO recommends keeping the yearly average outside bedrooms below 40 dB(A) to prevent adverse health effects.", fr: "Les tables de référence situent la limite basse du bruit ambiant urbain autour de 40 dB. Pour la nuit, l'OMS recommande de maintenir la moyenne annuelle à l'extérieur des chambres sous 40 dB(A) afin de prévenir les effets néfastes sur la santé." },
    source: ["purdue", "who-europe"],
  },
  {
    id: "conversation",
    window: around(60),
    kicker: { en: "60–70 dBA", fr: "60–70 dBA" },
    heading: { en: "A conversation is a measure, too.", fr: "Une conversation est aussi une mesure." },
    body: { en: "Normal conversation is reported at 60–70 dBA. A busy dining room adds many of them together: nothing here is loud on its own, and yet the room is no longer quiet.", fr: "Une conversation normale se situe entre 60 et 70 dBA. Une salle de restaurant en additionne beaucoup : rien n'y est fort en soi, et pourtant la salle n'est plus calme." },
    source: "nidcd",
  },
  {
    id: "seventy",
    window: around(70),
    kicker: { en: "≤ 70 dBA", fr: "≤ 70 dBA" },
    heading: { en: "Up to 70 dBA, hearing is unlikely to be harmed.", fr: "Jusqu'à 70 dBA, l'audition a peu de risques d'être atteinte." },
    body: { en: "Sounds at or below 70 dBA are unlikely to cause hearing loss, even after long exposure. A busy street sits at that edge.", fr: "Les sons de 70 dBA ou moins ont peu de chances de provoquer une perte auditive, même après une longue exposition. Une rue animée se tient à cette limite." },
    source: "nidcd",
  },
  {
    id: "eighty-five",
    window: around(85),
    kicker: { en: "≥ 85 dBA", fr: "≥ 85 dBA" },
    heading: { en: "From 85 dBA, time becomes the risk.", fr: "Dès 85 dBA, le temps devient le risque." },
    body: {
      en: "Long or repeated exposure to sounds at or above 85 dBA can cause hearing loss. In New York's subway, in-car measurements reached 88 dBA; a daily commute is a dose, repeated.",
      fr: "Une exposition longue ou répétée à des sons de 85 dBA ou plus peut entraîner une perte auditive. Dans le métro de New York, des mesures en voiture ont atteint 88 dBA : un trajet quotidien est une dose, répétée.",
    },
    source: ["nidcd", "neitzel-2009"],
  },
  {
    id: "thousand",
    window: around(100),
    kicker: { en: "+30 dB = ×1000 intensity", fr: "+30 dB = ×1\u202F000 en intensité" },
    heading: { en: "Eight times as loud. A thousand times the energy.", fr: "Huit fois plus fort. Mille fois plus d'énergie." },
    body: { en: "Compared with 70 dB, a 100 dB concert is heard as roughly eight times louder — and carries a thousand times the sound intensity.", fr: "Comparé à 70 dB, un concert à 100 dB est perçu environ huit fois plus fort — et transporte mille fois plus d'intensité sonore." },
    source: "purdue",
  },
  {
    id: "pain",
    // holds to the end of the chapter, then gives way to Chapter 02 (story.ts)
    window: [at(ARRIVAL_VH[110] - 30), at(ARRIVAL_VH[110] + 20), at(SCROLL_LENGTH_VH + 30), at(SCROLL_LENGTH_VH + 110)],
    kicker: { en: "110 dB", fr: "110 dB" },
    heading: { en: "Beyond comfort, sound becomes pain.", fr: "Au-delà du confort, le son devient douleur." },
    body: { en: "Around 110 dB, reference tables place the average threshold of pain; sirens at close range are reported at 110–129 dBA. From the cabin to here: ten billion times the intensity.", fr: "Autour de 110 dB, les tables de référence placent le seuil moyen de la douleur ; les sirènes à courte distance atteignent 110 à 129 dBA. De la cabane jusqu'ici : dix milliards de fois l'intensité." },
    source: ["purdue", "nidcd"],
  },
];
