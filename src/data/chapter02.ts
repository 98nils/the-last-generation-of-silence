/**
 * Chapter 02 — The Human Body.
 *
 * Follows Chapter 01 on the same scroll track and the same particle engine:
 * the siren's particles reorganise into a field of waves, then into a body,
 * then into the ear, the brain, the heart and the nervous system, and back.
 *
 * Positions are authored in vh from the start of the chapter; story.ts places
 * them after Chapter 01 and normalises everything to one progress value.
 *
 * Colour: chapters 02–04 leave the sound palettes to Chapter 01 and take the
 * neutral ink identity (palette.ts → NEUTRAL). The waveform is a metaphor
 * throughout; its pulse is the same illustrative rhythm as the heart's —
 * never a recording.
 *
 * Every claim carries its source (soundLevels.ts → SOURCES) and an evidence
 * status: established physiology, observed associations, or emerging research.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import type { Localized } from "@/i18n";
import type { SourceId } from "./soundLevels";
import { hold, type Beat, type NarrativeChapter, type NarrativeStatement, type NarrativeStep } from "./narrative";
import { signalField } from "@/scenes/environments/signalField";
import { humanBody, humanBodyOutro } from "@/scenes/environments/humanBody";
import { ear } from "@/scenes/environments/ear";
import { brain } from "@/scenes/environments/brain";
import { heart } from "@/scenes/environments/heart";
import { nervousSystem } from "@/scenes/environments/nervousSystem";
import { REGION, SYSTEM_RANGE, type SystemId } from "@/scenes/anatomy/regions";
import { BODY_ANCHORS } from "@/scenes/anatomy/body";

/** Appended after Chapter 01's environments (stage = offset + index). */
export const CHAPTER02_ENVIRONMENTS: EnvironmentDefinition[] = [
  signalField, // 0 · threshold: the world as vibration
  humanBody, // 1 · intro
  ear, // 2 · S01
  brain, // 3 · S02
  heart, // 4 · S03
  nervousSystem, // 5 · S04
  humanBodyOutro, // 6 · conclusion
];

export type { Evidence } from "./narrative";
export type Ch2Beat = Beat;

const MORPH = 260;
const STEP = 180;

// Camera poses: the subject sits right of centre, the text column on the left.
const BODY_FAR: [Vec3, Vec3] = [[5.2, 5.6, 21.5], [-3.3, 4.5, 0]];
const BODY_TURN: [Vec3, Vec3] = [[-6.2, 5.8, 20.2], [-2.2, 4.6, 2.4]];

/** Section starts (vh from chapter start). */
export const CH2 = {
  field: MORPH,
  body: MORPH * 2 + 170,
  ear: 0,
  brain: 0,
  heart: 0,
  nerves: 0,
  outro: 0,
  end: 0,
};
CH2.ear = CH2.body + 320 + MORPH;
CH2.brain = CH2.ear + STEP * 4 + MORPH;
CH2.heart = CH2.brain + STEP * 3 + 100 + MORPH;
CH2.nerves = CH2.heart + STEP * 3 + MORPH;
CH2.outro = CH2.nerves + STEP * 4 + MORPH;
CH2.end = CH2.outro + 420;

export const CH2_LENGTH_VH = CH2.end;

const R = SYSTEM_RANGE;
export const CH2_BEATS: Ch2Beat[] = [
  // threshold: the city dissolves into vibration
  { vh: CH2.field, stage: 0, position: [1.2, 5.6, 17.5], target: [-3.4, 4.6, 0], wave: 0.55, wind: 0.45 },
  { vh: CH2.field + 170, stage: 0, position: [0.4, 5.2, 16.2], target: [-3.4, 4.6, 0], wave: 0.45, wind: 0.45 },
  // intro: a body emerges from the waves, slowly turning
  { vh: CH2.body, stage: 1, position: BODY_FAR[0], target: BODY_FAR[1], wave: 0.28 },
  { vh: CH2.body + 160, stage: 1, position: [-0.4, 5.8, 22.0], target: [-3.0, 4.6, 1.2], wave: 0.28 },
  { vh: CH2.body + 320, stage: 1, position: BODY_TURN[0], target: BODY_TURN[1], wave: 0.3, focus: R.ear, focusAmt: 0.35 },
  // S01 · ear: from the head, into the ear
  { vh: CH2.ear, stage: 2, position: [3.6, 6.0, 17.5], target: [-3.6, 4.4, 0], wave: 0.42, signal: 1, focus: [1, 2], focusAmt: 0.75 },
  { vh: CH2.ear + STEP, stage: 2, position: [1.6, 5.4, 13.0], target: [-3.2, 4.6, 0], wave: 0.45, signal: 1, focus: [3, 3], focusAmt: 0.85 },
  { vh: CH2.ear + STEP * 2, stage: 2, position: [4.6, 4.8, 12.5], target: [-2.4, 4.2, 0.4], wave: 0.5, signal: 1, focus: [4, 4], focusAmt: 0.85 },
  { vh: CH2.ear + STEP * 3, stage: 2, position: [7.0, 5.6, 14.5], target: [0.4, 4.6, -0.2], wave: 0.5, signal: 1, focus: [5, 5], focusAmt: 0.85 },
  { vh: CH2.ear + STEP * 4, stage: 2, position: [6.4, 6.2, 17.0], target: [-0.6, 4.6, -0.2], wave: 0.45, signal: 1, focus: [1, 5], focusAmt: 0.2 },
  // S02 · brain: perception, interpretation, emotion and memory
  { vh: CH2.brain, stage: 3, position: [8.6, 6.4, 14.0], target: [-2.4, 4.2, -0.2], wave: 0.38, signal: 1, focus: [6, 6], focusAmt: 0.6 },
  { vh: CH2.brain + STEP, stage: 3, position: [5.6, 7.6, 14.6], target: [-2.8, 4.5, 0.4], wave: 0.38, signal: 1, focus: [8, 8], focusAmt: 0.6 },
  { vh: CH2.brain + STEP * 2, stage: 3, position: [10.2, 4.2, 9.8], target: [-1.4, 3.8, 0.2], wave: 0.42, signal: 1, focus: [7, 7], focusAmt: 0.65 },
  { vh: CH2.brain + STEP * 3 + 100, stage: 3, position: [9.0, 6.2, 15.5], target: [-2.6, 4.3, -0.3], wave: 0.4, signal: 1, focus: R.brain, focusAmt: 0.1 },
  // S03 · heart: the body responds
  { vh: CH2.heart, stage: 4, position: [6.8, 6.0, 15.5], target: [-3.0, 5.0, 0.2], wave: 0.36, pulse: 1, signal: 1, focus: R.heart, focusAmt: 0.3 },
  { vh: CH2.heart + STEP, stage: 4, position: [4.4, 5.4, 13.6], target: [-2.6, 4.6, 0.4], wave: 0.4, pulse: 1, signal: 1, focus: R.heart, focusAmt: 0.5 },
  { vh: CH2.heart + STEP * 2, stage: 4, position: [-3.2, 6.6, 14.6], target: [-3.6, 5.2, 0], wave: 0.42, pulse: 1, signal: 1, focus: [11, 11], focusAmt: 0.6 },
  { vh: CH2.heart + STEP * 3, stage: 4, position: [-1.0, 7.6, 16.5], target: [-3.8, 5.6, 0], wave: 0.42, pulse: 1, signal: 1, focus: [13, 14], focusAmt: 0.65 },
  // S04 · nervous system: mobilise, restore, regulate
  { vh: CH2.nerves, stage: 5, position: [5.6, 6.0, 19.5], target: [-3.0, 5.0, 0], wave: 0.42, pulse: 0.6, signal: 1, focus: [12, 15], focusAmt: 0.2 },
  { vh: CH2.nerves + STEP, stage: 5, position: [-13.0, 6.4, -4.5], target: [0.85, 5.8, -2.35], wave: 0.62, pulse: 0.8, signal: 1, focus: [13, 13], focusAmt: 0.8 },
  { vh: CH2.nerves + STEP * 2, stage: 5, position: [6.5, 7.4, 11.0], target: [-1.9, 6.6, 1.1], wave: 0.22, pulse: 0.4, signal: 1, focus: [14, 14], focusAmt: 0.8 },
  { vh: CH2.nerves + STEP * 3, stage: 5, position: [4.0, 6.0, 19.0], target: [-3.0, 4.8, 0], wave: 0.3, pulse: 0.5, signal: 1, focus: [12, 15], focusAmt: 0.35 },
  { vh: CH2.nerves + STEP * 4, stage: 5, position: [3.2, 5.8, 20.5], target: [-3.2, 4.7, 0], wave: 0.32, pulse: 0.5, signal: 0.8, focus: [12, 15], focusAmt: 0.1 },
  // conclusion: back to the whole figure; the waveform leads again
  { vh: CH2.outro, stage: 6, position: BODY_FAR[0], target: BODY_FAR[1], wave: 0.7, pulse: 0.8, signal: 0.6 },
  { vh: CH2.outro + 240, stage: 6, position: [4.4, 5.8, 25.5], target: [-4.2, 4.6, 0], wave: 0.62, pulse: 0.7, signal: 0.4 },
  { vh: CH2.end, stage: 6, position: [3.6, 6.0, 29.0], target: [-5.0, 4.6, 0], wave: 0.2, pulse: 0.3, signal: 0.2 },
];

// ── Editorial statements (left column) ───────────────────────────────────
export type Ch2Statement = NarrativeStatement;

/** Chapter title card (rendered in the title face, like the Chapter 01 hero). */
export const CH2_TITLE = {
  vh: [CH2.field - 110, CH2.field - 20, CH2.body - 60, CH2.body + 20] as [number, number, number, number],
  kicker: { en: "Chapter 02 — The Human Body", fr: "Chapitre 02 — Le corps humain" },
  lines: [
    { en: "The body", fr: "Le corps" },
    { en: "does not", fr: "ne reste pas" },
    { en: "stay silent.", fr: "silencieux." },
  ] as Localized[],
  lede: {
    en: "Sound does not stop at the surface. Every vibration enters a complex biological system, where mechanical signals become neural information and physiological responses.",
    fr: "Le son ne s'arrête pas à la surface. Chaque vibration entre dans un système biologique complexe, où les signaux mécaniques deviennent information nerveuse et réponses physiologiques.",
  },
};

export const CH2_STATEMENTS: Ch2Statement[] = [
  {
    id: "listening-body",
    vh: hold(CH2.body + 40, CH2.body + 230),
    kicker: { en: "Four systems", fr: "Quatre systèmes" },
    heading: { en: "One sound, a whole body listening.", fr: "Un son, tout un corps à l'écoute." },
    body: {
      en: "The ear converts it, the brain interprets it, the heart and the nervous system respond to it. Select a marker to explore a system, or keep scrolling.",
      fr: "L'oreille le convertit, le cerveau l'interprète, le cœur et le système nerveux y répondent. Sélectionnez un repère pour explorer un système, ou continuez à faire défiler.",
    },
  },
  {
    id: "vibration",
    vh: hold(CH2.ear - 20, CH2.ear + STEP * 2 - 20),
    kicker: { en: "S01 — The ear", fr: "S01 — L'oreille" },
    heading: { en: "Everything begins with a vibration.", fr: "Tout commence par une vibration." },
    body: {
      en: "Sound waves travel down the ear canal and set the eardrum vibrating. Three tiny bones — malleus, incus and stapes — amplify the motion and pass it to the fluid-filled cochlea.",
      fr: "Les ondes sonores parcourent le conduit auditif et font vibrer le tympan. Trois minuscules osselets — marteau, enclume et étrier — amplifient ce mouvement et le transmettent à la cochlée, remplie de liquide.",
    },
    source: ["nidcd-hearing"],
  },
  {
    id: "hair-cells",
    vh: hold(CH2.ear + STEP * 2, CH2.ear + STEP * 4 + 40),
    kicker: { en: "S01 — Cochlea", fr: "S01 — Cochlée" },
    heading: { en: "Motion becomes an electrical signal.", fr: "Le mouvement devient signal électrique." },
    body: {
      en: "A travelling wave runs along the basilar membrane. Hair cells riding on it bend, channels open, and an electrical signal leaves through the auditory nerve. Human hair cells do not grow back.",
      fr: "Une onde progressive parcourt la membrane basilaire. Les cellules ciliées qu'elle porte s'inclinent, des canaux s'ouvrent, et un signal électrique part par le nerf auditif. Chez l'humain, les cellules ciliées ne repoussent pas.",
    },
    source: ["nidcd-hearing", "nidcd"],
  },
  {
    id: "meaning",
    vh: hold(CH2.brain - 20, CH2.brain + STEP * 2 - 20),
    kicker: { en: "S02 — The brain", fr: "S02 — Le cerveau" },
    heading: { en: "The brain gives sound its meaning.", fr: "Le cerveau donne au son sa signification." },
    body: {
      en: "Relay after relay — brainstem, midbrain, thalamus — the signal reaches the auditory cortex. Comparing both ears, the brain locates the source. Whether the sound becomes noise depends on context and on the listener.",
      fr: "Relais après relais — tronc cérébral, mésencéphale, thalamus — le signal atteint le cortex auditif. En comparant les deux oreilles, le cerveau localise la source. Qu'un son devienne un bruit dépend du contexte et de celui qui l'entend.",
    },
    source: ["statpearls-auditory", "basner-2014"],
  },
  {
    id: "feeling",
    vh: hold(CH2.brain + STEP * 2, CH2.heart - MORPH + 60),
    kicker: { en: "S02 — Emotion · memory", fr: "S02 — Émotion · mémoire" },
    heading: { en: "Some sounds are felt before they are named.", fr: "Certains sons sont ressentis avant d'être nommés." },
    body: {
      en: "Imaging shows the amygdala responding to unpleasant sounds, in exchange with the auditory cortex. The hippocampus, central to memory, also responds to sound — a field of research still taking shape.",
      fr: "L'imagerie montre l'amygdale réagir aux sons désagréables, en dialogue avec le cortex auditif. L'hippocampe, central pour la mémoire, répond lui aussi au son — un champ de recherche encore en construction.",
    },
    source: ["kumar-2012", "billig-2022"],
  },
  {
    id: "respond",
    vh: hold(CH2.heart - 20, CH2.heart + STEP * 2 - 20),
    kicker: { en: "S03 — The heart", fr: "S03 — Le cœur" },
    heading: { en: "The body responds before we realize it.", fr: "Le corps répond avant que nous en ayons conscience." },
    body: {
      en: "Auditory signals also reach brainstem networks that regulate the heart and breathing. We recognise, evaluate and react to sounds even while asleep. Acute noise can raise heart rate and blood pressure.",
      fr: "Les signaux auditifs atteignent aussi les réseaux du tronc cérébral qui règlent le cœur et la respiration. Nous reconnaissons, évaluons et réagissons aux sons même pendant le sommeil. Un bruit aigu peut élever la fréquence cardiaque et la pression artérielle.",
    },
    source: ["munzel-2014"],
  },
  {
    id: "long-term",
    vh: hold(CH2.heart + STEP * 2, CH2.nerves - MORPH + 60),
    kicker: { en: "S03 — Over years", fr: "S03 — Au fil des années" },
    heading: { en: "Brief responses, long-term associations.", fr: "Des réponses brèves, des associations au long cours." },
    body: {
      en: "Studies associate long-term exposure to environmental noise with hypertension, heart attack and stroke. These are associations across populations, not a fate: sensitivity differs between people.",
      fr: "Des études associent l'exposition prolongée au bruit environnemental à l'hypertension, à l'infarctus et à l'AVC. Ce sont des associations observées sur des populations, pas une fatalité : la sensibilité varie d'une personne à l'autre.",
    },
    source: ["munzel-2014", "basner-2014"],
  },
  {
    id: "network",
    vh: hold(CH2.nerves - 20, CH2.nerves + STEP * 2 - 20),
    kicker: { en: "S04 — The nervous system", fr: "S04 — Le système nerveux" },
    heading: { en: "An invisible network of responses.", fr: "Un réseau invisible de réponses." },
    body: {
      en: "The autonomic nervous system works without conscious control. Its sympathetic branch prepares for action — “fight or flight” — and speeds the heart; its parasympathetic branch, largely through the vagus nerve, slows it — “rest and digest”.",
      fr: "Le système nerveux autonome agit sans contrôle conscient. Sa branche sympathique prépare à l'action — « combat ou fuite » — et accélère le cœur ; sa branche parasympathique, en grande partie par le nerf vague, le ralentit — « repos et digestion ».",
    },
    source: ["statpearls-ans"],
  },
  {
    id: "balance",
    vh: hold(CH2.nerves + STEP * 2, CH2.outro - MORPH + 60),
    kicker: { en: "S04 — Regulation", fr: "S04 — Régulation" },
    heading: { en: "Regulation is a balance.", fr: "La régulation est un équilibre." },
    body: {
      en: "Noise can tip it: heart rate rises through sympathetic activation, parasympathetic withdrawal, or both. Getting used to noise varies between people and is rarely complete.",
      fr: "Le bruit peut le faire basculer : la fréquence cardiaque monte par activation sympathique, retrait parasympathique, ou les deux. L'habituation au bruit varie selon les personnes et reste rarement complète.",
    },
    source: ["munzel-2014", "basner-2014"],
  },
  {
    id: "every-sound",
    vh: [CH2.outro - 60, CH2.outro + 20, CH2.end + 40, CH2.end + 120],
    kicker: { en: "Conclusion", fr: "Conclusion" },
    heading: { en: "Every sound leaves a response.", fr: "Chaque son laisse une réponse." },
    body: {
      en: "Most of these responses are brief and pass unnoticed. Repeated night after night, year after year, they become a matter of health — which is why WHO counts sleep disturbance and cardiovascular effects among the consequences of noise.",
      fr: "La plupart de ces réponses sont brèves et passent inaperçues. Répétées nuit après nuit, année après année, elles deviennent une question de santé — c'est pourquoi l'OMS compte les troubles du sommeil et les effets cardiovasculaires parmi les conséquences du bruit.",
    },
    source: ["who-europe"],
  },
];

// ── HUD steps: readout + bottom-right panel ──────────────────────────────
export type Ch2Step = NarrativeStep;

export const CH2_STEPS: Ch2Step[] = [
  {
    vh: CH2.field - 80,
    section: 0,
    label: { en: "Vibration", fr: "Vibration" },
    heading: { en: "From the world to the body", fr: "Du monde au corps" },
    body: {
      en: "Every sound of the first chapter reaches us as a vibration of air. This chapter follows it inside.",
      fr: "Chaque son du premier chapitre nous parvient comme une vibration de l'air. Ce chapitre la suit à l'intérieur.",
    },
  },
  {
    vh: CH2.body - 60,
    section: 0,
    label: { en: "The human body", fr: "Le corps humain" },
    heading: { en: "A listening system", fr: "Un système à l'écoute" },
    body: {
      en: "Ear, brain, heart, nervous system: four systems take part in every response to sound. Inner structures are simplified and not to scale.",
      fr: "Oreille, cerveau, cœur, système nerveux : quatre systèmes participent à chaque réponse au son. Les structures internes sont simplifiées et pas à l'échelle.",
    },
  },
  {
    vh: CH2.ear - 60,
    section: 1,
    label: { en: "Outer ear", fr: "Oreille externe" },
    heading: { en: "Collecting", fr: "Capter" },
    body: {
      en: "The outer ear funnels sound waves into the ear canal, which leads to the eardrum.",
      fr: "L'oreille externe canalise les ondes sonores dans le conduit auditif, qui mène au tympan.",
    },
    evidence: "established",
    sources: ["nidcd-hearing"],
  },
  {
    vh: CH2.ear + STEP - 60,
    section: 1,
    label: { en: "Middle ear", fr: "Oreille moyenne" },
    heading: { en: "Amplifying", fr: "Amplifier" },
    body: {
      en: "The eardrum vibrates and passes the motion to the malleus, incus and stapes. These three bones amplify it and couple it to the fluid of the inner ear.",
      fr: "Le tympan vibre et transmet le mouvement au marteau, à l'enclume et à l'étrier. Ces trois os l'amplifient et le transmettent au liquide de l'oreille interne.",
    },
    evidence: "established",
    sources: ["nidcd-hearing"],
  },
  {
    vh: CH2.ear + STEP * 2 - 60,
    section: 1,
    label: { en: "Cochlea", fr: "Cochlée" },
    heading: { en: "Sorting by pitch", fr: "Trier par hauteur" },
    body: {
      en: "A travelling wave forms along the basilar membrane. Hair cells near the wide base detect high pitches; those toward the centre of the spiral, low ones.",
      fr: "Une onde progressive se forme le long de la membrane basilaire. Les cellules ciliées proches de la base, plus large, détectent les sons aigus ; celles vers le centre de la spirale, les sons graves.",
    },
    evidence: "established",
    sources: ["nidcd-hearing"],
  },
  {
    vh: CH2.ear + STEP * 3 - 60,
    section: 1,
    label: { en: "Auditory nerve", fr: "Nerf auditif" },
    heading: { en: "Signalling", fr: "Signaler" },
    body: {
      en: "Bending stereocilia open pore-like channels; chemicals rush in and create an electrical signal, which the auditory nerve carries to the brain. Most noise-induced hearing loss comes from damage to these hair cells.",
      fr: "En s'inclinant, les stéréocils ouvrent des canaux ; des substances s'y engouffrent et créent un signal électrique que le nerf auditif porte au cerveau. La plupart des pertes auditives liées au bruit viennent de lésions de ces cellules ciliées.",
    },
    evidence: "established",
    sources: ["nidcd-hearing", "nidcd"],
  },
  {
    vh: CH2.brain - 60,
    section: 2,
    label: { en: "Auditory pathway", fr: "Voie auditive" },
    heading: { en: "Perceiving", fr: "Percevoir" },
    body: {
      en: "Cochlear nuclei, superior olive, inferior colliculus, medial geniculate body, auditory cortex. Most relays combine both ears; timing differences between them locate a source.",
      fr: "Noyaux cochléaires, olive supérieure, colliculus inférieur, corps genouillé médian, cortex auditif. La plupart des relais combinent les deux oreilles ; les écarts de temps entre elles localisent une source.",
    },
    evidence: "established",
    sources: ["statpearls-auditory"],
  },
  {
    vh: CH2.brain + STEP - 60,
    section: 2,
    label: { en: "Interpretation", fr: "Interprétation" },
    heading: { en: "Sound or noise?", fr: "Son ou bruit ?" },
    body: {
      en: "Whether a sound is heard as noise depends on its context and on the listener. Annoyance is the most widespread response to environmental noise.",
      fr: "Qu'un son soit perçu comme un bruit dépend de son contexte et de celui qui l'écoute. La gêne est la réponse la plus répandue au bruit environnemental.",
    },
    evidence: "established",
    sources: ["basner-2014"],
  },
  {
    vh: CH2.brain + STEP * 2 - 60,
    section: 2,
    label: { en: "Amygdala · hippocampus", fr: "Amygdale · hippocampe" },
    heading: { en: "Feeling, remembering", fr: "Ressentir, se souvenir" },
    body: {
      en: "The amygdala encodes both the acoustic features of a sound and how unpleasant it is, in interaction with the auditory cortex. The hippocampus also responds to sound. Network links drawn here are illustrative, not measured activity.",
      fr: "L'amygdale encode à la fois les caractéristiques acoustiques d'un son et son caractère désagréable, en interaction avec le cortex auditif. L'hippocampe répond lui aussi au son. Les liens du réseau sont illustratifs, pas une activité mesurée.",
    },
    evidence: "emerging",
    sources: ["kumar-2012", "billig-2022"],
  },
  {
    vh: CH2.heart - 60,
    section: 3,
    label: { en: "Heart", fr: "Cœur" },
    heading: { en: "Responding", fr: "Répondre" },
    body: {
      en: "Acute noise can increase blood pressure, heart rate and cardiac output, likely through the release of stress hormones such as catecholamines. The rhythm shown is illustrative.",
      fr: "Un bruit aigu peut augmenter la pression artérielle, la fréquence cardiaque et le débit cardiaque, probablement via la libération d'hormones de stress comme les catécholamines. Le rythme affiché est illustratif.",
    },
    evidence: "established",
    sources: ["munzel-2014"],
  },
  {
    vh: CH2.heart + STEP - 60,
    section: 3,
    label: { en: "Sleep", fr: "Sommeil" },
    heading: { en: "Unnoticed responses", fr: "Des réponses inaperçues" },
    body: {
      en: "During sleep, sounds with maximum levels as low as 33 dB can induce physiological reactions, such as brief rises in heart rate and blood pressure.",
      fr: "Pendant le sommeil, des sons dont le niveau maximal ne dépasse pas 33 dB peuvent provoquer des réactions physiologiques, comme de brèves hausses de la fréquence cardiaque et de la pression artérielle.",
    },
    evidence: "established",
    sources: ["munzel-2014"],
  },
  {
    vh: CH2.heart + STEP * 2 - 60,
    section: 3,
    label: { en: "Vessels", fr: "Vaisseaux" },
    heading: { en: "Over the long term", fr: "Sur le long terme" },
    body: {
      en: "Epidemiological studies associate chronic noise exposure with hypertension, myocardial infarction and stroke. Associations across populations, not individual predictions.",
      fr: "Des études épidémiologiques associent l'exposition chronique au bruit à l'hypertension, à l'infarctus du myocarde et à l'AVC. Des associations à l'échelle des populations, pas des prédictions individuelles.",
    },
    evidence: "association",
    sources: ["munzel-2014", "basner-2014"],
  },
  {
    vh: CH2.heart + STEP * 3 - 60,
    section: 3,
    label: { en: "Cardiac nerves", fr: "Nerfs cardiaques" },
    heading: { en: "Two brakes, one accelerator", fr: "Un frein, un accélérateur" },
    body: {
      en: "Sympathetic cardiac nerves raise heart rate and contractility; vagal branches slow it. Both reach the heart without conscious control.",
      fr: "Les nerfs cardiaques sympathiques accélèrent le cœur et renforcent sa contraction ; les branches du nerf vague le ralentissent. Tous deux atteignent le cœur sans contrôle conscient.",
    },
    evidence: "established",
    sources: ["statpearls-ans"],
  },
  {
    vh: CH2.nerves - 60,
    section: 4,
    label: { en: "Autonomic system", fr: "Système autonome" },
    heading: { en: "Two branches, one balance", fr: "Deux branches, un équilibre" },
    body: {
      en: "The sympathetic and parasympathetic branches act in opposition to keep the body in balance (homeostasis), without conscious control.",
      fr: "Les branches sympathique et parasympathique agissent en opposition pour maintenir l'équilibre du corps (homéostasie), sans contrôle conscient.",
    },
    evidence: "established",
    sources: ["statpearls-ans"],
  },
  {
    vh: CH2.nerves + STEP - 60,
    section: 4,
    label: { en: "Sympathetic", fr: "Sympathique" },
    heading: { en: "Mobilising", fr: "Mobiliser" },
    body: {
      en: "Its neurons arise from the spinal cord between T1 and L2, relayed by chains of ganglia beside the spine. “Fight or flight”: faster heart, stronger contraction.",
      fr: "Ses neurones naissent de la moelle épinière entre T1 et L2, relayés par des chaînes de ganglions le long de la colonne. « Combat ou fuite » : cœur plus rapide, contraction plus forte.",
    },
    evidence: "established",
    sources: ["statpearls-ans"],
  },
  {
    vh: CH2.nerves + STEP * 2 - 60,
    section: 4,
    label: { en: "Parasympathetic", fr: "Parasympathique" },
    heading: { en: "Restoring", fr: "Restaurer" },
    body: {
      en: "It arises from cranial nerves III, VII, IX and X — the vagus — and from the sacral cord, S2 to S4. “Rest and digest”: the heart slows.",
      fr: "Il naît des nerfs crâniens III, VII, IX et X — le nerf vague — et de la moelle sacrée, de S2 à S4. « Repos et digestion » : le cœur ralentit.",
    },
    evidence: "established",
    sources: ["statpearls-ans"],
  },
  {
    vh: CH2.nerves + STEP * 3 - 60,
    section: 4,
    label: { en: "Regulation", fr: "Régulation" },
    heading: { en: "Noise and balance", fr: "Bruit et équilibre" },
    body: {
      en: "Noise can raise heart rate through sympathetic activation and/or parasympathetic withdrawal. Habituation differs between individuals and is rarely complete.",
      fr: "Le bruit peut élever la fréquence cardiaque par activation sympathique et/ou retrait parasympathique. L'habituation diffère selon les individus et reste rarement complète.",
    },
    evidence: "established",
    sources: ["munzel-2014", "basner-2014"],
  },
  {
    vh: CH2.outro - 80,
    section: 5,
    label: { en: "Every sound", fr: "Chaque son" },
    heading: { en: "A response, every time", fr: "Une réponse, à chaque fois" },
    body: {
      en: "WHO lists sleep disturbance, cardiovascular effects, reduced performance and hearing impairment among the health effects of noise.",
      fr: "L'OMS cite les troubles du sommeil, les effets cardiovasculaires, la baisse des performances et les atteintes auditives parmi les effets du bruit sur la santé.",
    },
    evidence: "established",
    sources: ["who-europe"],
  },
  {
    vh: CH2.outro + 280,
    section: 5,
    label: { en: "Next", fr: "À suivre" },
    heading: { en: "Chapter 03 — The Mind", fr: "Chapitre 03 — L'esprit" },
    body: {
      en: "Stress, sleep, attention, emotion and the quiet we seek: what sound does to the mind.",
      fr: "Stress, sommeil, attention, émotion et le calme que nous cherchons : ce que le son fait à l'esprit.",
    },
  },
];

export const SECTION_NAMES: Localized[] = [
  { en: "The body", fr: "Le corps" },
  { en: "The ear", fr: "L'oreille" },
  { en: "The brain", fr: "Le cerveau" },
  { en: "The heart", fr: "Le cœur" },
  { en: "Nervous system", fr: "Système nerveux" },
  { en: "Response", fr: "Réponse" },
];

// ── Explorable markers (on the body figure) ──────────────────────────────
export interface Ch2Marker {
  system: SystemId;
  anchor: keyof typeof BODY_ANCHORS;
  index: string;
  label: Localized;
  /** close-up camera on the body figure */
  camera: { position: Vec3; target: Vec3 };
  heading: Localized;
  body: Localized;
  sources: SourceId[];
  /** where "Read the section" scrolls to (vh from chapter start) */
  sectionVh: number;
}

export const CH2_MARKERS: Ch2Marker[] = [
  {
    system: "ear",
    anchor: "ear",
    index: "01",
    label: { en: "Ear", fr: "Oreille" },
    camera: { position: [3.6, 8.7, 5.2], target: [-0.7, 8.25, 0] },
    heading: { en: "The ear converts", fr: "L'oreille convertit" },
    body: {
      en: "Air vibrations become fluid waves, then electrical signals. Outer, middle and inner ear each have their role.",
      fr: "Les vibrations de l'air deviennent ondes dans un liquide, puis signaux électriques. Oreille externe, moyenne et interne ont chacune leur rôle.",
    },
    sources: ["nidcd-hearing"],
    sectionVh: CH2.ear + 20,
  },
  {
    system: "brain",
    anchor: "brain",
    index: "02",
    label: { en: "Brain", fr: "Cerveau" },
    camera: { position: [2.8, 9.6, 5.6], target: [-0.9, 8.5, 0] },
    heading: { en: "The brain interprets", fr: "Le cerveau interprète" },
    body: {
      en: "From the brainstem to the auditory cortex, signals are relayed, located and given meaning — and some reach emotional centres.",
      fr: "Du tronc cérébral au cortex auditif, les signaux sont relayés, localisés et chargés de sens — et certains atteignent les centres émotionnels.",
    },
    sources: ["statpearls-auditory", "kumar-2012"],
    sectionVh: CH2.brain + 20,
  },
  {
    system: "heart",
    anchor: "heart",
    index: "03",
    label: { en: "Heart", fr: "Cœur" },
    camera: { position: [3.4, 7.1, 9.0], target: [-1.3, 6.3, 0.2] },
    heading: { en: "The heart responds", fr: "Le cœur répond" },
    body: {
      en: "Heart rate and blood pressure can rise with acute noise, even during sleep. Long-term exposure is associated with cardiovascular disease.",
      fr: "La fréquence cardiaque et la pression artérielle peuvent monter avec un bruit aigu, même pendant le sommeil. L'exposition prolongée est associée aux maladies cardiovasculaires.",
    },
    sources: ["munzel-2014"],
    sectionVh: CH2.heart + 20,
  },
  {
    system: "nerves",
    anchor: "nerves",
    index: "04",
    label: { en: "Nerves", fr: "Nerfs" },
    camera: { position: [4.2, 6.0, 12.5], target: [-1.6, 5.3, 0] },
    heading: { en: "The nerves regulate", fr: "Les nerfs régulent" },
    body: {
      en: "Sympathetic and parasympathetic branches adjust the heart, breathing and digestion, without conscious control.",
      fr: "Les branches sympathique et parasympathique ajustent le cœur, la respiration et la digestion, sans contrôle conscient.",
    },
    sources: ["statpearls-ans"],
    sectionVh: CH2.nerves + 20,
  },
];

/** Body stages (local) on which markers may appear. */
export const MARKER_STAGES = [1, 6];
export { REGION };

export const CHAPTER02: NarrativeChapter = {
  n: 2,
  environments: CHAPTER02_ENVIRONMENTS,
  beats: CH2_BEATS.map((b) => ({ ...b })),
  lengthVh: CH2_LENGTH_VH,
  startVh: 150,
  title: CH2_TITLE,
  statements: CH2_STATEMENTS,
  steps: CH2_STEPS,
  sectionNames: SECTION_NAMES,
  endNote: [
    { en: "End of Chapter 02 — The Human Body", fr: "Fin du chapitre 02 — Le corps humain" },
    { en: "Next — Chapter 03: The Mind", fr: "À suivre — Chapitre 03 : l'esprit" },
  ],
};
