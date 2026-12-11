/**
 * Anatomical region ids carried by every Chapter 02 particle (PointCloud.regions).
 * The shader highlights an id range; markers and sections refer to ranges.
 * 0 means untagged (Chapter 01, plinth, air).
 */
export const REGION = {
  pinna: 1,
  canal: 2,
  middleEar: 3, // eardrum + ossicles
  cochlea: 4, // cochlea + vestibular canals (inner ear)
  auditoryNerve: 5,
  auditoryCortex: 6,
  limbic: 7, // amygdala + hippocampus
  attention: 8, // thalamus + prefrontal cortex
  brain: 9, // rest of the brain, network
  heart: 10,
  vessels: 11,
  cns: 12, // brain + spinal cord, as part of the nervous system
  sympathetic: 13,
  parasympathetic: 14, // vagus nerve
  peripheral: 15,
  body: 16,
} as const;

/** Id ranges for each explorable system. */
export const SYSTEM_RANGE = {
  ear: [1, 5] as [number, number],
  brain: [6, 9] as [number, number],
  heart: [10, 11] as [number, number],
  nerves: [12, 15] as [number, number],
  body: [16, 16] as [number, number],
};

export type SystemId = keyof typeof SYSTEM_RANGE;
