/**
 * Chapter 04 — The Solution.
 *
 * The visual language turns ordered and stable: the mind's balanced figure
 * settles into a lattice, then a protected figure, an acoustic room, a quiet
 * street, and finally one calm wave. `order` rises through the chapter; the
 * waveform ends as a single slow line. Three sections — individual protection,
 * environmental design, collective and urban solutions — then the conclusion
 * and the final screen (Finale.tsx), which offers to revisit every chapter.
 */
import type { Vec3 } from "@/types";
import type { Localized } from "@/i18n";
import { acousticRoom, finale, orderedField, protection, quietCity } from "@/scenes/environments/solution";
import { hold, type Beat, type NarrativeChapter, type NarrativeStatement, type NarrativeStep } from "./narrative";

const MORPH = 260;
const STEP = 180;

export const CH4 = { field: MORPH, protect: 0, design: 0, city: 0, finale: 0, screen: 0, end: 0 };
CH4.protect = CH4.field + 300 + MORPH;
CH4.design = CH4.protect + STEP * 3 + MORPH;
CH4.city = CH4.design + STEP * 3 + MORPH;
CH4.finale = CH4.city + STEP * 3 + MORPH;
CH4.screen = CH4.finale + 300;
CH4.end = CH4.screen + 420;

const BODY_FAR: [Vec3, Vec3] = [[5.4, 6.0, 25.0], [-3.8, 4.8, 0]];

const beats: Beat[] = [
  // order: a lattice
  { vh: CH4.field, stage: 0, position: [4.0, 7.0, 15.5], target: [-2.6, 4.4, 0], wave: 0.35, signal: 0.5, order: 0.55 },
  { vh: CH4.field + 300, stage: 0, position: [2.2, 8.2, 14.5], target: [-2.4, 4.4, 0], wave: 0.32, signal: 0.5, order: 0.6 },
  // S01 · individual protection
  { vh: CH4.protect, stage: 1, position: BODY_FAR[0], target: BODY_FAR[1], wave: 0.32, signal: 0.6, order: 0.6 },
  { vh: CH4.protect + STEP, stage: 1, position: [-3.4, 6.4, 22.5], target: [-3.0, 4.8, 0.5], wave: 0.3, signal: 0.6, order: 0.62 },
  { vh: CH4.protect + STEP * 2, stage: 1, position: [3.0, 7.4, 19.5], target: [-2.6, 5.6, 0], wave: 0.28, signal: 0.6, order: 0.65 },
  { vh: CH4.protect + STEP * 3, stage: 1, position: [4.6, 5.8, 23.0], target: [-3.6, 4.8, 0], wave: 0.28, signal: 0.5, order: 0.66 },
  // S02 · environmental design
  { vh: CH4.design, stage: 2, position: [5.0, 6.4, 17.5], target: [-5.2, 2.0, -1.2], wave: 0.3, signal: 1, order: 0.66 },
  { vh: CH4.design + STEP, stage: 2, position: [2.6, 4.6, 15.5], target: [-5.0, 2.2, -1.6], wave: 0.28, signal: 1, order: 0.68 },
  { vh: CH4.design + STEP * 2, stage: 2, position: [6.4, 7.2, 16.5], target: [-4.6, 2.0, -1.4], wave: 0.26, signal: 1, order: 0.7 },
  { vh: CH4.design + STEP * 3, stage: 2, position: [5.4, 6.0, 18.0], target: [-5.4, 2.0, -1.2], wave: 0.26, signal: 1, order: 0.72 },
  // S03 · collective and urban solutions
  { vh: CH4.city, stage: 3, position: [7.6, 8.4, 23.0], target: [-5.6, 2.6, -1.6], wave: 0.3, signal: 0.6, order: 0.72, wind: 0.35 },
  { vh: CH4.city + STEP, stage: 3, position: [5.0, 5.4, 19.5], target: [-5.0, 2.2, -1.0], wave: 0.28, signal: 0.6, order: 0.75, wind: 0.35 },
  { vh: CH4.city + STEP * 2, stage: 3, position: [8.4, 9.2, 24.0], target: [-5.8, 2.4, -2.2], wave: 0.26, signal: 0.6, order: 0.78, wind: 0.35 },
  { vh: CH4.city + STEP * 3, stage: 3, position: [7.0, 7.6, 22.5], target: [-5.4, 2.6, -1.6], wave: 0.26, signal: 0.5, order: 0.8, wind: 0.35 },
  // conclusion: everything converges on one calm wave
  { vh: CH4.finale, stage: 4, position: [3.6, 6.0, 20.0], target: [-3.2, 4.4, 0], wave: 0.4, signal: 0.4, order: 0.88 },
  { vh: CH4.screen, stage: 4, position: [1.6, 5.8, 23.0], target: [-3.0, 4.4, 0], wave: 0.32, signal: 0.3, order: 0.95 },
  { vh: CH4.end, stage: 4, position: [0.4, 5.6, 27.0], target: [-2.4, 4.4, 0], wave: 0.24, signal: 0.2, order: 1 },
];

const title = {
  vh: [CH4.field - 150, CH4.field - 60, CH4.field + 260, CH4.field + 340] as [number, number, number, number],
  kicker: { en: "Chapter 04 — The Solution", fr: "Chapitre 04 — La solution" },
  lines: [
    { en: "Quiet", fr: "Le calme" },
    { en: "can be", fr: "peut se" },
    { en: "designed.", fr: "concevoir." },
  ] as Localized[],
  lede: {
    en: "After the world, the body and the mind: what we can change — at the scale of a person, a building and a city.",
    fr: "Après le monde, le corps et l'esprit : ce que nous pouvons changer — à l'échelle d'une personne, d'un bâtiment et d'une ville.",
  },
};

const statements: NarrativeStatement[] = [
  {
    id: "protect",
    vh: hold(CH4.protect - 20, CH4.protect + STEP * 3 - 20),
    kicker: { en: "S01 — Individual protection", fr: "S01 — Protection individuelle" },
    heading: { en: "Protect the ear before it needs repair.", fr: "Protéger l'oreille avant qu'elle ait besoin d'être réparée." },
    body: {
      en: "Human hair cells do not grow back, so prevention is the treatment. WHO considers 80 dB safe for up to 40 hours a week — at 90 dB, only four. Volume, distance, earplugs and quiet breaks all lower the dose.",
      fr: "Chez l'humain, les cellules ciliées ne repoussent pas : la prévention est le traitement. L'OMS considère 80 dB sans danger jusqu'à 40 heures par semaine — à 90 dB, quatre seulement. Le volume, la distance, les bouchons d'oreille et les pauses au calme réduisent tous la dose.",
    },
    source: ["who-safe-listening", "nidcd"],
  },
  {
    id: "design",
    vh: hold(CH4.design - 20, CH4.design + STEP * 3 - 20),
    kicker: { en: "S02 — Environmental design", fr: "S02 — Conception des espaces" },
    heading: { en: "A room can be tuned for people.", fr: "Une pièce peut s'accorder aux personnes." },
    body: {
      en: "Absorbing materials tame reflections, isolation stops vibration travelling through the structure, and layout keeps noise sources away from where people rest, learn and work.",
      fr: "Les matériaux absorbants domptent les réflexions, l'isolation empêche les vibrations de traverser la structure, et l'aménagement éloigne les sources de bruit des lieux où l'on se repose, apprend et travaille.",
    },
    source: ["niosh-controls", "klatte-2013"],
  },
  {
    id: "city",
    vh: hold(CH4.city - 20, CH4.city + STEP * 3 - 20),
    kicker: { en: "S03 — Collective solutions", fr: "S03 — Solutions collectives" },
    heading: { en: "A quieter city is a planning decision.", fr: "Une ville plus calme est une décision d'aménagement." },
    body: {
      en: "More than one in five Europeans is exposed to harmful transport noise. Proven measures already exist: slower urban traffic, low-noise tyres, buffer zones, public transport, walking, cycling, and access to quiet, green spaces.",
      fr: "Plus d'un Européen sur cinq est exposé à un bruit des transports nocif. Des mesures éprouvées existent déjà : une circulation urbaine plus lente, des pneus silencieux, des zones tampons, les transports en commun, la marche, le vélo et l'accès à des espaces calmes et verts.",
    },
    source: ["eea-2025", "eea-2025-press"],
  },
  {
    id: "condition",
    vh: [CH4.finale - 60, CH4.finale + 20, CH4.screen - 60, CH4.screen],
    kicker: { en: "Conclusion", fr: "Conclusion" },
    heading: { en: "Sound is not only something we hear.", fr: "Le son n'est pas seulement ce que l'on entend." },
    body: {
      en: "It is an environmental condition — one that shapes how we rest, think, feel and live together. Noise harms health and well-being; quiet can be planned for.",
      fr: "C'est une condition de notre environnement — elle façonne notre manière de nous reposer, de penser, de ressentir et de vivre ensemble. Le bruit nuit à la santé et au bien-être ; le calme peut se planifier.",
    },
    source: ["who-noise-guidelines"],
  },
];

const steps: NarrativeStep[] = [
  {
    vh: CH4.field - 150,
    section: 0,
    label: { en: "Order", fr: "Ordre" },
    heading: { en: "From fragments to structure", fr: "Des fragments à la structure" },
    body: {
      en: "The last chapter turns to what can be done. The particles settle into ordered, stable forms; the waveform calms down.",
      fr: "Le dernier chapitre se tourne vers ce que l'on peut faire. Les particules s'organisent en formes ordonnées et stables ; l'onde s'apaise.",
    },
  },
  {
    vh: CH4.protect - 60,
    section: 1,
    label: { en: "Safe listening", fr: "Écoute sûre" },
    heading: { en: "Dose = level × time", fr: "Dose = niveau × durée" },
    body: {
      en: "WHO: a sound level of 80 dB is considered safe for up to 40 hours a week; at 90 dB, safe listening time falls to four hours a week.",
      fr: "OMS : un niveau de 80 dB est considéré sans danger jusqu'à 40 heures par semaine ; à 90 dB, la durée d'écoute sûre tombe à quatre heures par semaine.",
    },
    evidence: "established",
    sources: ["who-safe-listening"],
  },
  {
    vh: CH4.protect + STEP - 60,
    section: 1,
    label: { en: "Habits", fr: "Habitudes" },
    heading: { en: "Lower the dose", fr: "Réduire la dose" },
    body: {
      en: "Keep devices below 60 % of maximum volume, prefer well-fitted noise-cancelling headphones, wear earplugs in loud places and stay away from loudspeakers.",
      fr: "Garder ses appareils sous 60 % du volume maximal, préférer des casques bien ajustés à réduction de bruit, porter des bouchons dans les lieux bruyants et s'éloigner des haut-parleurs.",
    },
    evidence: "established",
    sources: ["who-safe-listening"],
  },
  {
    vh: CH4.protect + STEP * 2 - 60,
    section: 1,
    label: { en: "Awareness", fr: "Vigilance" },
    heading: { en: "Know your exposure", fr: "Connaître son exposition" },
    body: {
      en: "Sound-level apps can track exposure. Without one: if you must raise your voice to be heard at arm's length, it is too loud. WHO counts over 1 billion young adults at risk of avoidable hearing loss from unsafe listening.",
      fr: "Des applications mesurent l'exposition. Sans elles : s'il faut hausser la voix pour être entendu à bout de bras, c'est trop fort. L'OMS compte plus d'un milliard de jeunes adultes exposés à une perte auditive évitable par une écoute à risque.",
    },
    evidence: "established",
    sources: ["who-safe-listening", "who-hearing"],
  },
  {
    vh: CH4.protect + STEP * 3 - 60,
    section: 1,
    label: { en: "Recovery", fr: "Récupération" },
    heading: { en: "Quiet breaks", fr: "Des pauses au calme" },
    body: {
      en: "Give the ears frequent breaks from loud sound — it helps the sensory cells recover. At work, take breaks where it is quiet. Even one exposure to extremely loud sound can cause damage.",
      fr: "Accorder souvent aux oreilles des pauses loin des sons forts aide les cellules sensorielles à récupérer. Au travail, faire ses pauses au calme. Une seule exposition à un son extrêmement fort peut suffire à causer des dommages.",
    },
    evidence: "established",
    sources: ["who-safe-listening"],
  },
  {
    vh: CH4.design - 60,
    section: 2,
    label: { en: "Absorption", fr: "Absorption" },
    heading: { en: "Soft surfaces, quieter rooms", fr: "Surfaces souples, pièces plus calmes" },
    body: {
      en: "Hard walls, floors and ceilings reflect sound and raise the level in a room. Porous materials such as textiles and foam absorb it. The rays here thin out with each reflection — an illustration, not a simulation.",
      fr: "Murs, sols et plafonds durs réfléchissent le son et élèvent le niveau d'une pièce. Les matériaux poreux, comme les textiles et les mousses, l'absorbent. Ici, les rayons s'amenuisent à chaque réflexion — une illustration, pas une simulation.",
    },
    evidence: "established",
    sources: ["niosh-controls"],
  },
  {
    vh: CH4.design + STEP - 60,
    section: 2,
    label: { en: "Isolation", fr: "Isolation" },
    heading: { en: "Stop vibration travelling", fr: "Arrêter les vibrations" },
    body: {
      en: "Rigid connections carry vibration into walls and ceilings, which then radiate sound. Resilient mounts and connectors keep machines and pipes from making neighbouring rooms noisy.",
      fr: "Les liaisons rigides transmettent les vibrations aux murs et aux plafonds, qui rayonnent alors du son. Des supports et raccords souples empêchent machines et canalisations de rendre bruyantes les pièces voisines.",
    },
    evidence: "established",
    sources: ["niosh-controls"],
  },
  {
    vh: CH4.design + STEP * 2 - 60,
    section: 2,
    label: { en: "Layout", fr: "Aménagement" },
    heading: { en: "Where the source sits", fr: "La place de la source" },
    body: {
      en: "A noise source near a wall — worse, in a corner — reflects off more surfaces. Placing it away from walls, and workstations away from it, lowers what people hear.",
      fr: "Une source de bruit près d'un mur — pire, dans un angle — se réfléchit sur plus de surfaces. L'éloigner des murs, et éloigner les postes de travail de la source, réduit ce que l'on entend.",
    },
    evidence: "established",
    sources: ["niosh-controls", "who-safe-listening"],
  },
  {
    vh: CH4.design + STEP * 3 - 60,
    section: 2,
    label: { en: "Public buildings", fr: "Bâtiments publics" },
    heading: { en: "Classrooms by design", fr: "Des classes conçues pour écouter" },
    body: {
      en: "WHO recommends less than 35 dB(A) in classrooms. In England, schools must meet acoustic performance standards under the building regulations (BB 93).",
      fr: "L'OMS recommande moins de 35 dB(A) dans les salles de classe. En Angleterre, les écoles doivent respecter des performances acoustiques fixées par la réglementation de la construction (BB 93).",
    },
    evidence: "established",
    sources: ["who-europe", "bb93"],
  },
  {
    vh: CH4.city - 60,
    section: 3,
    label: { en: "Exposure", fr: "Exposition" },
    heading: { en: "One in five Europeans", fr: "Un Européen sur cinq" },
    body: {
      en: "Over 20 % of Europeans are exposed to harmful transport noise — over 30 % against WHO recommendations. Road traffic alone exposes about 92 million people above 55 dB Lden.",
      fr: "Plus de 20 % des Européens sont exposés à un bruit des transports nocif — plus de 30 % au regard des recommandations de l'OMS. Le trafic routier expose à lui seul environ 92 millions de personnes au-delà de 55 dB Lden.",
    },
    evidence: "established",
    sources: ["eea-2025"],
  },
  {
    vh: CH4.city + STEP - 60,
    section: 3,
    label: { en: "Regulation", fr: "Réglementation" },
    heading: { en: "Maps, plans, quiet areas", fr: "Cartes, plans, zones calmes" },
    body: {
      en: "The EU Environmental Noise Directive requires noise maps and action plans every five years for large cities, major roads, railways and airports — with public consultation — and aims to preserve areas where sound quality is good.",
      fr: "La directive européenne sur le bruit ambiant impose des cartes de bruit et des plans d'action tous les cinq ans pour les grandes villes, routes, voies ferrées et aéroports — avec consultation du public — et vise à préserver les zones où l'environnement sonore est bon.",
    },
    evidence: "established",
    sources: ["ec-end"],
  },
  {
    vh: CH4.city + STEP * 2 - 60,
    section: 3,
    label: { en: "Measures", fr: "Mesures" },
    heading: { en: "What already works", fr: "Ce qui marche déjà" },
    body: {
      en: "Reduced urban speed limits, low-noise tyres, better-maintained railways, quieter aircraft operations, buffer zones between transport and homes, and sustainable mobility: public transport, walking, cycling.",
      fr: "Des vitesses réduites en ville, des pneus silencieux, des voies ferrées mieux entretenues, des opérations aériennes plus silencieuses, des zones tampons entre transports et logements, et une mobilité durable : transports en commun, marche, vélo.",
    },
    evidence: "established",
    sources: ["eea-2025-press"],
  },
  {
    vh: CH4.city + STEP * 3 - 60,
    section: 3,
    label: { en: "Progress", fr: "Progrès" },
    heading: { en: "Still too slow", fr: "Encore trop lent" },
    body: {
      en: "The EU aims to cut the share of people chronically disturbed by transport noise by 30 % by 2030. Between 2017 and 2022, the number highly annoyed fell by only about 3 %.",
      fr: "L'UE vise à réduire de 30 % d'ici 2030 la part des personnes durablement gênées par le bruit des transports. Entre 2017 et 2022, le nombre de personnes fortement gênées n'a baissé que d'environ 3 %.",
    },
    evidence: "established",
    sources: ["eea-2025"],
  },
  {
    vh: CH4.finale - 60,
    section: 4,
    label: { en: "Balance", fr: "Équilibre" },
    heading: { en: "Not silence — balance", fr: "Pas le silence — l'équilibre" },
    body: {
      en: "The aim is not to eliminate sound, but to find the balance between sound, silence and human life again.",
      fr: "Il ne s'agit pas d'éliminer le son, mais de retrouver l'équilibre entre le son, le silence et la vie humaine.",
    },
  },
];

export const CHAPTER04: NarrativeChapter = {
  n: 4,
  environments: [orderedField, protection, acousticRoom, quietCity, finale],
  beats,
  lengthVh: CH4.end,
  startVh: 120,
  title,
  statements,
  steps,
  sectionNames: [
    { en: "Order", fr: "Ordre" },
    { en: "Protection", fr: "Protection" },
    { en: "Design", fr: "Conception" },
    { en: "The city", fr: "La ville" },
    { en: "Balance", fr: "Équilibre" },
  ],
  endNote: [],
};

/** The final screen (rendered by Finale.tsx). */
export const FINALE = {
  /** fades in at the screen beat and stays to the end */
  vh: [CH4.screen - 40, CH4.screen + 60, CH4.end + 1000, CH4.end + 1100] as [number, number, number, number],
  kicker: { en: "The Last Generation of Silence", fr: "La dernière génération du silence" },
  lines: [
    { en: "The future", fr: "L'avenir" },
    { en: "is not", fr: "n'est pas" },
    { en: "louder.", fr: "plus bruyant." },
  ] as Localized[],
  message: {
    en: "Creating healthier sound environments is a collective responsibility. The challenge is not to eliminate sound, but to rediscover the balance between sound, silence and human life.",
    fr: "Créer des environnements sonores plus sains est une responsabilité collective. Le défi n'est pas d'éliminer le son, mais de retrouver l'équilibre entre le son, le silence et la vie humaine.",
  },
};
