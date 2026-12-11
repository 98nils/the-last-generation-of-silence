/**
 * Illustrative sound-level reference points for Chapter 01.
 *
 * These are NOT universal measurements. Real levels depend on distance from
 * the source, room acoustics, duration, frequency weighting and measurement
 * method. Each entry keeps the typical range reported by its sources; the
 * narrative value is a round reference point inside (or at the edge of) it.
 * Full notes: docs/CONTENT_AND_SOURCES.md
 */
import type { Localized } from "@/i18n";

export type SourceId =
  | "nidcd"
  | "purdue"
  | "who-europe"
  // Chapter 02 — The Human Body
  | "nidcd-hearing"
  | "statpearls-auditory"
  | "statpearls-ans"
  | "munzel-2014"
  | "basner-2014"
  | "kumar-2012"
  | "billig-2022"
  // Chapter 01 — public transport
  | "neitzel-2009"
  // Chapter 03 — The Mind
  | "basner-mcguire-2018"
  | "klatte-2013"
  | "janata-2009"
  | "buxton-2021"
  | "hegewald-2020"
  | "clark-paunovic-2018"
  | "eea-2025"
  // Chapter 04 — The Solution
  | "who-safe-listening"
  | "who-hearing"
  | "niosh-controls"
  | "bb93"
  | "ec-end"
  | "eea-2025-press"
  | "who-noise-guidelines";

/**
 * Document titles stay in their original language (they name an English
 * publication); only the publisher is translated where it has an official
 * French name (WHO → OMS).
 */
export const SOURCES: Record<SourceId, { label: Localized; short: Localized; url: string }> = {
  nidcd: {
    label: { en: "NIDCD (NIH) — Noise-Induced Hearing Loss", fr: "NIDCD (NIH) — Noise-Induced Hearing Loss" },
    short: { en: "NIDCD", fr: "NIDCD" },
    url: "https://www.nidcd.nih.gov/health/noise-induced-hearing-loss",
  },
  purdue: {
    label: { en: "Purdue University — Noise Sources and Their Effects", fr: "Université Purdue — Noise Sources and Their Effects" },
    short: { en: "Purdue", fr: "Purdue" },
    url: "https://www.chem.purdue.edu/chemsafety/Training/PPETrain/dblevels.htm",
  },
  "who-europe": {
    label: { en: "WHO Regional Office for Europe — Noise fact sheet", fr: "Bureau régional de l'OMS pour l'Europe — fiche « Noise »" },
    short: { en: "WHO", fr: "OMS" },
    url: "https://www.who.int/europe/news-room/fact-sheets/item/noise",
  },
  "nidcd-hearing": {
    label: { en: "NIDCD (NIH) — How Do We Hear?", fr: "NIDCD (NIH) — How Do We Hear?" },
    short: { en: "NIDCD", fr: "NIDCD" },
    url: "https://www.nidcd.nih.gov/health/how-do-we-hear",
  },
  "statpearls-auditory": {
    label: { en: "StatPearls (NCBI Bookshelf) — Neuroanatomy, Auditory Pathway", fr: "StatPearls (NCBI Bookshelf) — Neuroanatomy, Auditory Pathway" },
    short: { en: "StatPearls", fr: "StatPearls" },
    url: "https://www.ncbi.nlm.nih.gov/books/NBK532311/",
  },
  "statpearls-ans": {
    label: { en: "StatPearls (NCBI Bookshelf) — Physiology, Autonomic Nervous System", fr: "StatPearls (NCBI Bookshelf) — Physiology, Autonomic Nervous System" },
    short: { en: "StatPearls", fr: "StatPearls" },
    url: "https://www.ncbi.nlm.nih.gov/books/NBK538516/",
  },
  "munzel-2014": {
    label: { en: "Münzel et al., Eur Heart J 2014 — Cardiovascular effects of environmental noise exposure", fr: "Münzel et al., Eur Heart J 2014 — Cardiovascular effects of environmental noise exposure" },
    short: { en: "Münzel 2014", fr: "Münzel 2014" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3971384/",
  },
  "basner-2014": {
    label: { en: "Basner et al., The Lancet 2014 — Auditory and non-auditory effects of noise on health", fr: "Basner et al., The Lancet 2014 — Auditory and non-auditory effects of noise on health" },
    short: { en: "Basner 2014", fr: "Basner 2014" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3988259/",
  },
  "kumar-2012": {
    label: { en: "Kumar et al., J Neurosci 2012 — Features versus Feelings", fr: "Kumar et al., J Neurosci 2012 — Features versus Feelings" },
    short: { en: "Kumar 2012", fr: "Kumar 2012" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3505833/",
  },
  "billig-2022": {
    label: { en: "Billig et al., Prog Neurobiol 2022 — The hearing hippocampus", fr: "Billig et al., Prog Neurobiol 2022 — The hearing hippocampus" },
    short: { en: "Billig 2022", fr: "Billig 2022" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10510040/",
  },  "neitzel-2009": {
    label: { en: "Neitzel et al., Am J Public Health 2009 — Noise levels associated with New York City's mass transit systems", fr: "Neitzel et al., Am J Public Health 2009 — Noise levels associated with New York City's mass transit systems" },
    short: { en: "Neitzel 2009", fr: "Neitzel 2009" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2707461/",
  },
  "basner-mcguire-2018": {
    label: { en: "Basner & McGuire, Int J Environ Res Public Health 2018 — WHO Environmental Noise Guidelines: a systematic review on environmental noise and effects on sleep", fr: "Basner & McGuire, Int J Environ Res Public Health 2018 — WHO Environmental Noise Guidelines: a systematic review on environmental noise and effects on sleep" },
    short: { en: "Basner & McGuire 2018", fr: "Basner & McGuire 2018" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5877064/",
  },
  "klatte-2013": {
    label: { en: "Klatte, Bergström & Lachmann, Front Psychol 2013 — Does noise affect learning? A short review on noise effects on cognitive performance in children", fr: "Klatte, Bergström & Lachmann, Front Psychol 2013 — Does noise affect learning? A short review on noise effects on cognitive performance in children" },
    short: { en: "Klatte 2013", fr: "Klatte 2013" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3757288/",
  },
  "janata-2009": {
    label: { en: "Janata, Cereb Cortex 2009 — The neural architecture of music-evoked autobiographical memories", fr: "Janata, Cereb Cortex 2009 — The neural architecture of music-evoked autobiographical memories" },
    short: { en: "Janata 2009", fr: "Janata 2009" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2758676/",
  },
  "buxton-2021": {
    label: { en: "Buxton et al., PNAS 2021 — A synthesis of health benefits of natural sounds and their distribution in national parks", fr: "Buxton et al., PNAS 2021 — A synthesis of health benefits of natural sounds and their distribution in national parks" },
    short: { en: "Buxton 2021", fr: "Buxton 2021" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8040792/",
  },
  "hegewald-2020": {
    label: { en: "Hegewald et al., Int J Environ Res Public Health 2020 — Traffic noise and mental health: a systematic review and meta-analysis", fr: "Hegewald et al., Int J Environ Res Public Health 2020 — Traffic noise and mental health: a systematic review and meta-analysis" },
    short: { en: "Hegewald 2020", fr: "Hegewald 2020" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7503511/",
  },
  "clark-paunovic-2018": {
    label: { en: "Clark & Paunovic, Int J Environ Res Public Health 2018 — WHO Environmental Noise Guidelines: a systematic review on quality of life, wellbeing and mental health", fr: "Clark & Paunovic, Int J Environ Res Public Health 2018 — WHO Environmental Noise Guidelines: a systematic review on quality of life, wellbeing and mental health" },
    short: { en: "Clark & Paunovic 2018", fr: "Clark & Paunovic 2018" },
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6266190/",
  },
  "eea-2025": {
    label: { en: "European Environment Agency — Environmental noise in Europe 2025", fr: "Agence européenne pour l'environnement — Environmental noise in Europe 2025" },
    short: { en: "EEA 2025", fr: "AEE 2025" },
    url: "https://www.eea.europa.eu/en/analysis/publications/environmental-noise-in-europe-2025",
  },
  "who-safe-listening": {
    label: { en: "WHO — Deafness and hearing loss: Safe listening (Q&A)", fr: "OMS — Deafness and hearing loss: Safe listening (questions-réponses)" },
    short: { en: "WHO", fr: "OMS" },
    url: "https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening",
  },
  "who-hearing": {
    label: { en: "WHO — Deafness and hearing loss (fact sheet)", fr: "OMS — Deafness and hearing loss (aide-mémoire)" },
    short: { en: "WHO", fr: "OMS" },
    url: "https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss",
  },
  "niosh-controls": {
    label: { en: "CDC / NIOSH — Implement Engineering Controls (noise and hearing loss)", fr: "CDC / NIOSH — Implement Engineering Controls (bruit et perte auditive)" },
    short: { en: "NIOSH", fr: "NIOSH" },
    url: "https://www.cdc.gov/niosh/noise/prevent/engineering.html",
  },
  "bb93": {
    label: { en: "UK Department for Education — Acoustic design of schools: performance standards (BB 93)", fr: "Ministère de l'Éducation du Royaume-Uni — Acoustic design of schools: performance standards (BB 93)" },
    short: { en: "BB 93", fr: "BB 93" },
    url: "https://www.gov.uk/government/publications/bb93-acoustic-design-of-schools-performance-standards",
  },
  "ec-end": {
    label: { en: "European Commission — Environmental Noise Directive (2002/49/EC)", fr: "Commission européenne — Directive sur le bruit ambiant (2002/49/CE)" },
    short: { en: "EU directive", fr: "Directive UE" },
    url: "https://environment.ec.europa.eu/topics/noise/environmental-noise-directive_en",
  },
  "eea-2025-press": {
    label: { en: "European Environment Agency — More than 20% of Europeans exposed to harmful noise pollution levels", fr: "Agence européenne pour l'environnement — More than 20% of Europeans exposed to harmful noise pollution levels" },
    short: { en: "EEA", fr: "AEE" },
    url: "https://www.eea.europa.eu/en/newsroom/news/europeans-exposed-to-harmful-noise-pollution-levels",
  },
  "who-noise-guidelines": {
    label: { en: "WHO Regional Office for Europe — Environmental noise guidelines for the European Region (2018)", fr: "Bureau régional de l'OMS pour l'Europe — Environmental noise guidelines for the European Region (2018)" },
    short: { en: "WHO 2018", fr: "OMS 2018" },
    url: "https://www.who.int/europe/publications/i/item/9789289053563",
  },
};

export interface SoundLevel {
  dB: number;
  /** typical reported range in dB(A) */
  range: [number, number];
  /** short label for the waveform readout */
  label: Localized;
  /** panel heading after the dB value */
  title: Localized;
  body: Localized;
  sources: SourceId[];
  /** Implemented in the current prototype */
  implemented: boolean;
  /** Environment id in src/scenes/environments, once it exists */
  environment?: string;
}

export const SOUND_LEVELS: SoundLevel[] = [
  {
    dB: 10,
    range: [0, 15],
    label: { en: "Cabin, windless night", fr: "Cabane, nuit sans vent" },
    title: { en: "A quiet cabin", fr: "Une cabane silencieuse" },
    body: {
      en: "Close to the threshold of human hearing. On a windless night far from roads, the loudest thing in the room may be your own breathing.",
      fr: "Tout près du seuil de l'audition humaine. Par une nuit sans vent, loin des routes, le son le plus fort de la pièce est peut-être votre propre respiration.",
    },
    sources: ["purdue"],
    implemented: true,
    environment: "cabin-forest",
  },
  {
    dB: 20,
    range: [15, 25],
    label: { en: "Leaves in light wind", fr: "Feuilles dans une brise légère" },
    title: { en: "A calm forest", fr: "Une forêt calme" },
    body: {
      en: "Rustling leaves, a distant whisper. Ten times the sound intensity of 10 dB — yet still heard as near-silence.",
      fr: "Des feuilles qui bruissent, un murmure lointain. Dix fois l'intensité sonore de 10 dB — et pourtant perçu comme un quasi-silence.",
    },
    sources: ["purdue"],
    implemented: true,
    environment: "cabin-forest",
  },
  {
    dB: 30,
    range: [30, 40],
    label: { en: "Library reading room", fr: "Salle de lecture" },
    title: { en: "A library", fr: "Une bibliothèque" },
    body: {
      en: "Quiet rural areas and reading rooms are typically reported between about 30 and 40 dB(A): sound is present, but nothing demands attention.",
      fr: "Les zones rurales calmes et les salles de lecture se situent généralement entre 30 et 40 dB(A) environ : le son est présent, mais rien n'accapare l'attention.",
    },
    sources: ["purdue", "who-europe"],
    implemented: true,
    environment: "library",
  },
  {
    dB: 40,
    range: [40, 45],
    label: { en: "Quiet home in the city", fr: "Logement calme en ville" },
    title: { en: "A quiet home", fr: "Un intérieur calme" },
    body: {
      en: "Around 40 dB is often given as the lowest limit of urban ambient sound — comparable to a library or birdsong (≈ 44 dB). Indoors, the city becomes a background.",
      fr: "On situe souvent autour de 40 dB la limite basse du bruit ambiant urbain — comparable à une bibliothèque ou à un chant d'oiseau (≈ 44 dB). À l'intérieur, la ville devient un fond sonore.",
    },
    sources: ["purdue", "who-europe"],
    implemented: true,
    environment: "quiet-home",
  },
  {
    dB: 50,
    range: [50, 60],
    label: { en: "Quiet suburb", fr: "Banlieue calme" },
    title: { en: "A quiet suburb", fr: "Une banlieue calme" },
    body: {
      en: "A quiet suburb or a conversation at home is listed around 50 dB — a hundred times the intensity of a library at 30 dB, still a calm street.",
      fr: "Une banlieue calme ou une conversation à la maison sont données autour de 50 dB — cent fois l'intensité d'une bibliothèque à 30 dB, pour une rue encore paisible.",
    },
    sources: ["purdue"],
    implemented: true,
    environment: "suburb",
  },
  {
    dB: 60,
    range: [60, 70],
    label: { en: "Busy restaurant", fr: "Restaurant animé" },
    title: { en: "A busy restaurant", fr: "Un restaurant animé" },
    body: {
      en: "Conversation in a restaurant or an office is listed around 60 dB; normal conversation is reported at 60–70 dBA. Many voices, none of them loud.",
      fr: "Une conversation au restaurant ou au bureau est donnée autour de 60 dB ; une conversation normale se situe entre 60 et 70 dBA. Beaucoup de voix, aucune n'est forte.",
    },
    sources: ["purdue", "nidcd"],
    implemented: true,
    environment: "restaurant",
  },
  {
    dB: 70,
    range: [70, 77],
    label: { en: "City street", fr: "Rue en ville" },
    title: { en: "A city street", fr: "Une rue en ville" },
    body: {
      en: "A radio, a vacuum cleaner, a freeway at 50 ft: around 70–76 dB, with a passing car at 25 ft reported at 77 dB. Up to 70 dBA, long exposure is unlikely to harm hearing.",
      fr: "Une radio, un aspirateur, une voie rapide à 15 m (50 ft) : autour de 70 à 76 dB, et 77 dB pour une voiture qui passe à 7,6 m (25 ft). Jusqu'à 70 dBA, une exposition prolongée a peu de chances d'abîmer l'audition.",
    },
    sources: ["purdue", "nidcd"],
    implemented: true,
    environment: "city-street",
  },
  {
    dB: 80,
    range: [80, 89],
    label: { en: "Dense traffic", fr: "Trafic dense" },
    title: { en: "Dense traffic", fr: "Un trafic dense" },
    body: {
      en: "Heavy traffic, a freight train at 15 m, an average factory: around 80 dB, with a diesel truck at 50 ft reported at 84 dB. Long exposure starts to matter.",
      fr: "Une circulation intense, un train de marchandises à 15 m, une usine moyenne : autour de 80 dB, et 84 dB pour un camion diesel à 15 m (50 ft). L'exposition prolongée commence à compter.",
    },
    sources: ["purdue"],
    implemented: true,
    environment: "dense-traffic",
  },
  {
    dB: 85,
    range: [75, 88],
    label: { en: "Public transport", fr: "Transports en commun" },
    title: { en: "An underground train", fr: "Un métro qui entre en station" },
    body: {
      en: "In New York, average levels across transit systems ranged from 75 to 80 dBA, highest for the subway; single in-car measurements reached 88 dBA. Levels vary widely between networks, lines and trains.",
      fr: "À New York, les niveaux moyens des transports en commun allaient de 75 à 80 dBA, le métro en tête ; certaines mesures en voiture ont atteint 88 dBA. Les niveaux varient beaucoup selon les réseaux, les lignes et les rames.",
    },
    sources: ["neitzel-2009", "nidcd"],
    implemented: true,
    environment: "metro",
  },
  {
    dB: 90,
    range: [80, 110],
    label: { en: "Motorcycle at 25 ft", fr: "Moto à 7,6 m" },
    title: { en: "A motorcycle", fr: "Une moto" },
    body: {
      en: "A motorcycle at 25 ft is listed at 90 dB; motorcycles are reported between 80 and 110 dBA depending on the machine and the distance. Above 85 dBA, exposure time becomes the risk.",
      fr: "Une moto à 7,6 m (25 ft) est donnée à 90 dB ; selon la machine et la distance, les motos se situent entre 80 et 110 dBA. Au-delà de 85 dBA, c'est la durée d'exposition qui devient le risque.",
    },
    sources: ["purdue", "nidcd"],
    implemented: true,
    environment: "motorcycle",
  },
  {
    dB: 100,
    range: [94, 110],
    label: { en: "Concert", fr: "Concert" },
    title: { en: "A concert", fr: "Un concert" },
    body: {
      en: "Concerts and sporting events are reported at 94–110 dBA. At 100 dB, reference tables note that serious damage is possible within an 8-hour exposure.",
      fr: "Concerts et événements sportifs se situent entre 94 et 110 dBA. À 100 dB, les tables de référence indiquent que des lésions graves sont possibles en 8 heures d'exposition.",
    },
    sources: ["nidcd", "purdue"],
    implemented: true,
    environment: "concert",
  },
  {
    dB: 110,
    range: [110, 129],
    label: { en: "Siren, close range", fr: "Sirène, de près" },
    title: { en: "Beyond comfort", fr: "Au-delà du confort" },
    body: {
      en: "Sirens are reported at 110–129 dBA; around 110 dB, reference tables place the average threshold of pain. The rings drawn around the siren are an illustration, not a measured sound field.",
      fr: "Les sirènes atteignent 110 à 129 dBA ; autour de 110 dB, les tables de référence placent le seuil moyen de la douleur. Les anneaux dessinés autour de la sirène sont une illustration, pas un champ sonore mesuré.",
    },
    sources: ["nidcd", "purdue"],
    implemented: true,
    environment: "siren",
  },
];

/** Health reference markers shown on the scale. */
export const THRESHOLDS: { dB: number; label: Localized; source: SourceId }[] = [
  { dB: 30, label: { en: "< 30 dB(A) bedroom at night", fr: "< 30 dB(A) chambre, la nuit" }, source: "who-europe" },
  { dB: 70, label: { en: "≤ 70 dBA unlikely to harm hearing", fr: "≤ 70 dBA peu de risque pour l'audition" }, source: "nidcd" },
  { dB: 85, label: { en: "≥ 85 dBA risk with long exposure", fr: "≥ 85 dBA risque si exposition prolongée" }, source: "nidcd" },
];
