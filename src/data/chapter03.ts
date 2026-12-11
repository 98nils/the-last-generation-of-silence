/**
 * Chapter 03 — The Mind.
 *
 * The body's network dissolves into abstract structures: a network, shards
 * (stress), slow strata (sleep), scatter and order (concentration), linked
 * clusters (emotion and memory), a balanced figure (well-being).
 *
 * Every structure is a conceptual metaphor — never a brain scan or a measure
 * of neural activity; the title card and the first panel step say so.
 * `fragment` and `order` drive the particles' reactivity and the waveform
 * (broken in stress, settling in sleep, swinging in concentration).
 *
 * Population findings are never presented as individual predictions; every
 * step carries its sources and an evidence status.
 */
import type { Vec3 } from "@/types";
import type { Localized } from "@/i18n";
import { mindBalance, mindEmotion, mindFocus, mindNetwork, mindSleep, mindStress } from "@/scenes/environments/mind";
import { hold, type Beat, type NarrativeChapter, type NarrativeStatement, type NarrativeStep } from "./narrative";

const MORPH = 260;
const STEP = 180;

/** Section starts (vh from the chapter start). */
export const CH3 = { net: MORPH, stress: 0, sleep: 0, focus: 0, emotion: 0, balance: 0, end: 0 };
CH3.stress = CH3.net + 300 + MORPH;
CH3.sleep = CH3.stress + STEP * 2 + MORPH;
CH3.focus = CH3.sleep + STEP * 3 + MORPH;
CH3.emotion = CH3.focus + STEP * 3 + MORPH;
CH3.balance = CH3.emotion + STEP * 2 + MORPH;
CH3.end = CH3.balance + STEP * 2 + 280;

const FAR: [Vec3, Vec3] = [[4.8, 6.4, 19.5], [-3.6, 4.6, 0]];

const beats: Beat[] = [
  // the body's nerves become a network
  { vh: CH3.net, stage: 0, position: FAR[0], target: FAR[1], wave: 0.45, signal: 1, order: 0.1 },
  { vh: CH3.net + 300, stage: 0, position: [2.0, 5.2, 17.5], target: [-3.4, 4.6, 0.4], wave: 0.5, signal: 1 },
  // S01 · stress: the network shatters and reacts
  { vh: CH3.stress, stage: 1, position: [6.4, 6.0, 25.0], target: [-3.4, 4.6, 0], wave: 0.7, signal: 1, fragment: 0.55 },
  { vh: CH3.stress + STEP, stage: 1, position: [3.8, 6.4, 23.0], target: [-3.2, 4.6, 0], wave: 0.85, signal: 1, fragment: 0.95 },
  { vh: CH3.stress + STEP * 2, stage: 1, position: [4.8, 6.8, 24.5], target: [-3.4, 4.6, 0], wave: 0.8, signal: 0.8, fragment: 0.8 },
  // S02 · sleep: everything slows and settles; the night is broken three times
  { vh: CH3.sleep, stage: 2, position: [3.0, 6.2, 22.5], target: [-3.8, 4.8, -1], wave: 0.3, signal: 0.6, fragment: 0.2, order: 0.35 },
  { vh: CH3.sleep + STEP, stage: 2, position: [1.6, 5.8, 20.5], target: [-3.6, 5.0, -0.5], wave: 0.2, signal: 0.5, fragment: 0.08, order: 0.65 },
  { vh: CH3.sleep + STEP * 2, stage: 2, position: [2.6, 4.8, 21.5], target: [-3.8, 4.4, -1], wave: 0.16, signal: 0.4, order: 0.85 },
  { vh: CH3.sleep + STEP * 3, stage: 2, position: [3.2, 5.6, 23.0], target: [-4.0, 4.6, -1], wave: 0.18, signal: 0.4, order: 0.85 },
  // S03 · concentration: from scattered to ordered, and back
  { vh: CH3.focus, stage: 3, position: [5.0, 5.8, 18.0], target: [-2.4, 4.6, -0.5], wave: 0.5, signal: 0.6, fragment: 0.7 },
  { vh: CH3.focus + STEP, stage: 3, position: [3.6, 5.2, 16.0], target: [-1.8, 4.6, -0.5], wave: 0.45, signal: 0.8, fragment: 0.35, order: 0.2 },
  { vh: CH3.focus + STEP * 2, stage: 3, position: [6.2, 5.4, 15.0], target: [-0.6, 4.6, -0.5], wave: 0.35, signal: 1, fragment: 0.04, order: 0.6 },
  { vh: CH3.focus + STEP * 3, stage: 3, position: [4.6, 6.0, 18.0], target: [-2.2, 4.6, -0.5], wave: 0.4, signal: 1, fragment: 0.25, order: 0.4 },
  // S04 · emotion and memory: two clusters, many links
  { vh: CH3.emotion, stage: 4, position: [4.6, 6.0, 18.0], target: [-3.0, 4.6, 0], wave: 0.55, signal: 1, pulse: 0.4, fragment: 0.1, order: 0.2 },
  { vh: CH3.emotion + STEP, stage: 4, position: [1.2, 5.2, 15.5], target: [-2.6, 4.7, 0], wave: 0.55, signal: 1, pulse: 0.5, fragment: 0.05, order: 0.3 },
  { vh: CH3.emotion + STEP * 2, stage: 4, position: [5.2, 6.4, 17.0], target: [-2.8, 4.6, 0], wave: 0.5, signal: 1, pulse: 0.3, order: 0.35 },
  // S05 · well-being: a balanced, coherent figure
  { vh: CH3.balance, stage: 5, position: [4.4, 6.2, 23.5], target: [-3.6, 4.6, 0], wave: 0.4, signal: 0.6, order: 0.6 },
  { vh: CH3.balance + STEP, stage: 5, position: [3.0, 6.6, 22.0], target: [-3.4, 4.6, 0], wave: 0.35, signal: 0.5, order: 0.75 },
  { vh: CH3.balance + STEP * 2, stage: 5, position: [2.4, 6.0, 24.0], target: [-3.6, 4.6, 0], wave: 0.35, signal: 0.4, order: 0.8 },
  { vh: CH3.end, stage: 5, position: [1.0, 6.2, 26.0], target: [-3.8, 4.6, 0], wave: 0.3, signal: 0.3, order: 0.85 },
];

const title = {
  vh: [CH3.net - 150, CH3.net - 60, CH3.net + 260, CH3.net + 340] as [number, number, number, number],
  kicker: { en: "Chapter 03 — The Mind", fr: "Chapitre 03 — L'esprit" },
  lines: [
    { en: "The ear hears.", fr: "L'oreille entend." },
    { en: "The mind", fr: "L'esprit" },
    { en: "listens.", fr: "écoute." },
  ] as Localized[],
  lede: {
    en: "Beyond reflexes, sound shapes how we feel, rest, focus and remember. The structures that follow are metaphors — not brain scans, not measurements of neural activity.",
    fr: "Au-delà des réflexes, le son façonne notre manière de ressentir, de nous reposer, de nous concentrer et de nous souvenir. Les structures qui suivent sont des métaphores — ni des images du cerveau, ni des mesures de son activité.",
  },
};

const statements: NarrativeStatement[] = [
  {
    id: "stress",
    vh: hold(CH3.stress - 20, CH3.stress + STEP * 2 - 20),
    kicker: { en: "S01 — Stress", fr: "S01 — Stress" },
    heading: { en: "Unwanted sound keeps the alarm on.", fr: "Un bruit subi maintient l'alarme allumée." },
    body: {
      en: "Noise can set off the body's stress systems — fight-or-flight hormones, and cortisol after very loud or frightening sounds — without our paying attention. Annoyance is the most common response. Whether a sound becomes noise depends on context and on the listener.",
      fr: "Le bruit peut déclencher les systèmes de stress du corps — hormones du « combat ou fuite », et cortisol après des sons très forts ou effrayants — sans même que nous y prêtions attention. La gêne est la réponse la plus fréquente. Qu'un son devienne un bruit dépend du contexte et de celui qui l'entend.",
    },
    source: ["munzel-2014", "basner-2014"],
  },
  {
    id: "sleep",
    vh: hold(CH3.sleep - 20, CH3.sleep + STEP * 3 - 20),
    kicker: { en: "S02 — Sleep", fr: "S02 — Sommeil" },
    heading: { en: "At night, the brain keeps listening.", fr: "La nuit, le cerveau continue d'écouter." },
    body: {
      en: "Noise events can cause brief arousals and awakenings, fragmenting the deep and REM sleep that recovery depends on. The cost shows the next day: more sleepiness, poorer performance.",
      fr: "Les bruits ponctuels peuvent provoquer de brefs éveils et des réveils, et fragmenter le sommeil profond et paradoxal dont dépend la récupération. Le prix se paie le lendemain : plus de somnolence, de moins bonnes performances.",
    },
    source: ["basner-mcguire-2018"],
  },
  {
    id: "focus",
    vh: hold(CH3.focus - 20, CH3.focus + STEP * 3 - 20),
    kicker: { en: "S03 — Concentration", fr: "S03 — Concentration" },
    heading: { en: "Attention is a limited resource.", fr: "L'attention est une ressource limitée." },
    body: {
      en: "Sound we try to ignore still gets in. Speech and sounds that keep changing disrupt short-term memory and reading, and children are more affected than adults.",
      fr: "Un son que l'on essaie d'ignorer entre quand même. La parole et les sons qui changent sans cesse perturbent la mémoire à court terme et la lecture, et les enfants y sont plus sensibles que les adultes.",
    },
    source: ["klatte-2013"],
  },
  {
    id: "emotion",
    vh: hold(CH3.emotion - 20, CH3.emotion + STEP * 2 - 20),
    kicker: { en: "S04 — Emotions", fr: "S04 — Émotions" },
    heading: { en: "A sound can carry a whole memory.", fr: "Un son peut porter tout un souvenir." },
    body: {
      en: "A familiar song can bring back a moment of one's life. Brain imaging links music, memory and emotion — the amygdala tracks how unpleasant a sound feels, in dialogue with the auditory cortex.",
      fr: "Une chanson familière peut faire revenir un moment de sa vie. L'imagerie cérébrale relie musique, mémoire et émotion — l'amygdale suit le caractère désagréable d'un son, en dialogue avec le cortex auditif.",
    },
    source: ["janata-2009", "kumar-2012"],
  },
  {
    id: "wellbeing",
    vh: hold(CH3.balance - 20, CH3.balance + STEP * 2 - 20),
    kicker: { en: "S05 — Well-being", fr: "S05 — Bien-être" },
    heading: { en: "Quiet is not empty. It is room to recover.", fr: "Le calme n'est pas un vide. C'est un espace pour récupérer." },
    body: {
      en: "Natural sounds — water, wind, birdsong — are associated with lower stress and annoyance and with better mood. Links between noise and depression or anxiety remain uncertain; the evidence is strongest for aircraft noise.",
      fr: "Les sons naturels — l'eau, le vent, le chant des oiseaux — sont associés à moins de stress et de gêne et à une meilleure humeur. Les liens entre bruit, dépression et anxiété restent incertains ; les données sont les plus nettes pour le bruit des avions.",
    },
    source: ["buxton-2021", "hegewald-2020", "clark-paunovic-2018"],
  },
  {
    id: "experience",
    vh: [CH3.balance + STEP * 2 - 60, CH3.balance + STEP * 2 + 20, CH3.end + 40, CH3.end + 120],
    kicker: { en: "Conclusion", fr: "Conclusion" },
    heading: { en: "What we hear changes how we experience the world.", fr: "Ce que nous entendons change notre manière de vivre le monde." },
    body: {
      en: "The same sound can be a signal, a memory or a burden. Which one depends on its level, its timing and its meaning — and on who hears it.",
      fr: "Un même son peut être un signal, un souvenir ou un fardeau. Cela dépend de son niveau, de son moment, de son sens — et de celui qui l'entend.",
    },
    source: ["basner-2014"],
  },
];

const steps: NarrativeStep[] = [
  {
    vh: CH3.net - 150,
    section: 0,
    label: { en: "Metaphor", fr: "Métaphore" },
    heading: { en: "Structures, not scans", fr: "Des structures, pas des images" },
    body: {
      en: "The particle structures of this chapter are conceptual metaphors. They do not show brain scans or measured neural activity.",
      fr: "Les structures de particules de ce chapitre sont des métaphores conceptuelles. Elles ne montrent ni des images du cerveau ni une activité nerveuse mesurée.",
    },
  },
  {
    vh: CH3.stress - 60,
    section: 1,
    label: { en: "Stress", fr: "Stress" },
    heading: { en: "A reaction without permission", fr: "Une réaction sans permission" },
    body: {
      en: "Sympathetic arousal releases adrenaline and noradrenaline; very loud or frightening sounds also raise cortisol. These reactions do not require the sound to be consciously perceived.",
      fr: "L'activation sympathique libère adrénaline et noradrénaline ; les sons très forts ou effrayants élèvent aussi le cortisol. Ces réactions ne nécessitent pas que le son soit perçu consciemment.",
    },
    evidence: "established",
    sources: ["munzel-2014"],
  },
  {
    vh: CH3.stress + STEP - 60,
    section: 1,
    label: { en: "Annoyance", fr: "Gêne" },
    heading: { en: "The most common response", fr: "La réponse la plus fréquente" },
    body: {
      en: "Annoyance is the most prevalent response to environmental noise. In Europe, about 16.9 million people are estimated to experience long-term annoyance from transport noise.",
      fr: "La gêne est la réponse la plus répandue au bruit ambiant. En Europe, environ 16,9 millions de personnes subiraient une gêne de long terme due au bruit des transports.",
    },
    evidence: "association",
    sources: ["basner-2014", "eea-2025"],
  },
  {
    vh: CH3.sleep - 60,
    section: 2,
    label: { en: "Sleep", fr: "Sommeil" },
    heading: { en: "The night keeps listening", fr: "La nuit continue d'écouter" },
    body: {
      en: "Noise events can trigger cortical arousals and awakenings, with brief rises in heart rate and blood pressure. Deep and REM sleep matter most for recovery. The stepped line is an illustrative night, not a recording.",
      fr: "Les bruits ponctuels peuvent déclencher éveils corticaux et réveils, avec de brèves hausses de la fréquence cardiaque et de la pression artérielle. Le sommeil profond et paradoxal compte le plus pour la récupération. La ligne en escalier est une nuit illustrative, pas un enregistrement.",
    },
    evidence: "established",
    sources: ["basner-mcguire-2018"],
  },
  {
    vh: CH3.sleep + STEP - 60,
    section: 2,
    label: { en: "Awakenings", fr: "Réveils" },
    heading: { en: "Every 10 dB counts", fr: "Chaque 10 dB compte" },
    body: {
      en: "In pooled sleep studies, each 10 dB increase in a noise event's indoor peak level raised the odds of waking by about 35 %, for aircraft, road and rail noise alike.",
      fr: "Dans des études du sommeil regroupées, chaque hausse de 10 dB du niveau maximal d'un bruit à l'intérieur augmentait d'environ 35 % les chances de réveil, pour les avions, la route et le rail.",
    },
    evidence: "established",
    sources: ["basner-mcguire-2018"],
  },
  {
    vh: CH3.sleep + STEP * 2 - 60,
    section: 2,
    label: { en: "The next day", fr: "Le lendemain" },
    heading: { en: "Lost sleep is paid back", fr: "Le sommeil perdu se paie" },
    body: {
      en: "Disturbed sleep brings next-day sleepiness and poorer cognitive performance. People partly get used to noise at night, but physiological reactions can persist.",
      fr: "Un sommeil perturbé entraîne de la somnolence et de moins bonnes performances cognitives le lendemain. On s'habitue en partie au bruit la nuit, mais les réactions physiologiques peuvent persister.",
    },
    evidence: "established",
    sources: ["basner-mcguire-2018", "basner-2014"],
  },
  {
    vh: CH3.focus - 60,
    section: 3,
    label: { en: "Attention", fr: "Attention" },
    heading: { en: "Irrelevant sound still gets in", fr: "Le son inutile entre quand même" },
    body: {
      en: "Short-term memory is reliably disturbed by sounds we try to ignore — speech, and sounds that keep changing. Steady broadband noise has little or no such effect.",
      fr: "La mémoire à court terme est perturbée de façon fiable par les sons que l'on cherche à ignorer — la parole, et les sons qui changent sans cesse. Un bruit large bande et stable n'a que peu ou pas cet effet.",
    },
    evidence: "established",
    sources: ["klatte-2013"],
  },
  {
    vh: CH3.focus + STEP - 60,
    section: 3,
    label: { en: "Children", fr: "Enfants" },
    heading: { en: "More affected than adults", fr: "Plus touchés que les adultes" },
    body: {
      en: "In noise, children's speech perception and listening comprehension suffer more than adults'. Noise and reverberation in classrooms are associated with poorer performance in verbal tasks.",
      fr: "Dans le bruit, la perception de la parole et la compréhension orale des enfants souffrent davantage que celles des adultes. Le bruit et la réverbération en classe sont associés à de moins bons résultats aux tâches verbales.",
    },
    evidence: "association",
    sources: ["klatte-2013"],
  },
  {
    vh: CH3.focus + STEP * 2 - 60,
    section: 3,
    label: { en: "Learning", fr: "Apprentissage" },
    heading: { en: "Chronic noise and reading", fr: "Bruit chronique et lecture" },
    body: {
      en: "Studies consistently link high aircraft-noise exposure at school with lower reading performance, though effects are small. The EEA estimates that over half a million European children have reading difficulties due to transport noise.",
      fr: "Les études associent de façon constante une forte exposition au bruit des avions à l'école à de moins bonnes performances en lecture, avec des effets modestes. L'AEE estime que plus d'un demi-million d'enfants européens ont des difficultés de lecture dues au bruit des transports.",
    },
    evidence: "association",
    sources: ["klatte-2013", "eea-2025"],
  },
  {
    vh: CH3.emotion - 60,
    section: 4,
    label: { en: "Emotion", fr: "Émotion" },
    heading: { en: "How unpleasant it feels", fr: "Le désagrément ressenti" },
    body: {
      en: "In an fMRI study, the amygdala encoded both the acoustic features of aversive sounds and how unpleasant they felt, in interaction with the auditory cortex.",
      fr: "Dans une étude en IRM fonctionnelle, l'amygdale codait à la fois les caractéristiques acoustiques de sons aversifs et leur caractère désagréable ressenti, en interaction avec le cortex auditif.",
    },
    evidence: "emerging",
    sources: ["kumar-2012"],
  },
  {
    vh: CH3.emotion + STEP - 60,
    section: 4,
    label: { en: "Memory", fr: "Mémoire" },
    heading: { en: "Songs carry memories", fr: "Les chansons portent des souvenirs" },
    body: {
      en: "Familiar songs from one's past can evoke autobiographical memories; one study found the dorsal medial prefrontal cortex tracking how strongly a song felt tied to them. The hippocampus, central to memory, also responds to sound.",
      fr: "Des chansons familières de son passé peuvent raviver des souvenirs autobiographiques ; une étude a montré le cortex préfrontal médian dorsal suivre la force de ce lien. L'hippocampe, central pour la mémoire, répond lui aussi au son.",
    },
    evidence: "emerging",
    sources: ["janata-2009", "billig-2022"],
  },
  {
    vh: CH3.balance - 60,
    section: 5,
    label: { en: "Natural sounds", fr: "Sons naturels" },
    heading: { en: "Associated with recovery", fr: "Associés à la récupération" },
    body: {
      en: "A meta-analysis found natural sounds associated with lower stress and annoyance and with better health and mood outcomes.",
      fr: "Une méta-analyse a associé les sons naturels à moins de stress et de gêne, et à une meilleure santé et une meilleure humeur.",
    },
    evidence: "association",
    sources: ["buxton-2021"],
  },
  {
    vh: CH3.balance + STEP - 60,
    section: 5,
    label: { en: "Mental health", fr: "Santé mentale" },
    heading: { en: "An open question", fr: "Une question ouverte" },
    body: {
      en: "Most evidence linking environmental noise to depression and anxiety is of very low quality. A meta-analysis found depression risk 12 % higher per 10 dB of aircraft noise; road and rail results were not significant.",
      fr: "La plupart des données reliant bruit ambiant, dépression et anxiété sont de très faible qualité. Une méta-analyse a trouvé un risque de dépression supérieur de 12 % par tranche de 10 dB de bruit d'avions ; les résultats pour la route et le rail n'étaient pas significatifs.",
    },
    evidence: "association",
    sources: ["clark-paunovic-2018", "hegewald-2020"],
  },
  {
    vh: CH3.balance + STEP * 2 - 60,
    section: 6,
    label: { en: "Experience", fr: "Expérience" },
    heading: { en: "Not only exposure", fr: "Pas seulement une exposition" },
    body: {
      en: "How a sound affects us depends on its level, its timing and its meaning — and on who hears it. Habituation differs between people and is rarely complete.",
      fr: "L'effet d'un son dépend de son niveau, de son moment et de son sens — et de celui qui l'entend. L'habituation diffère selon les personnes et reste rarement complète.",
    },
    evidence: "established",
    sources: ["basner-2014"],
  },
  {
    vh: CH3.end - 20,
    section: 6,
    label: { en: "Next", fr: "À suivre" },
    heading: { en: "Chapter 04 — The Solution", fr: "Chapitre 04 — La solution" },
    body: {
      en: "How people, buildings and cities can make room for quiet.",
      fr: "Comment les personnes, les bâtiments et les villes peuvent faire place au calme.",
    },
  },
];

export const CHAPTER03: NarrativeChapter = {
  n: 3,
  environments: [mindNetwork, mindStress, mindSleep, mindFocus, mindEmotion, mindBalance],
  beats,
  lengthVh: CH3.end,
  startVh: 120,
  title,
  statements,
  steps,
  sectionNames: [
    { en: "The mind", fr: "L'esprit" },
    { en: "Stress", fr: "Stress" },
    { en: "Sleep", fr: "Sommeil" },
    { en: "Concentration", fr: "Concentration" },
    { en: "Emotions", fr: "Émotions" },
    { en: "Well-being", fr: "Bien-être" },
    { en: "Experience", fr: "Expérience" },
  ],
  endNote: [
    { en: "End of Chapter 03 — The Mind", fr: "Fin du chapitre 03 — L'esprit" },
    { en: "Next — Chapter 04: The Solution", fr: "À suivre — Chapitre 04 : la solution" },
  ],
};
