# Content and sources

## Principles

1. **Illustrative reference points, not measurements.** Every dB value is shown with a typical range and a source. Real levels depend on distance from the source, room acoustics, duration, frequency weighting (A-weighting, dB(A)) and measurement method.
2. **Keep the quantities distinct.**
   - *Sound pressure level* (dB) is what the counter shows.
   - *Intensity* rises ×10 for every +10 dB.
   - *Perceived loudness* roughly doubles for every +10 dB.
   - *Frequency* (pitch) isn't represented in this chapter.
3. **The waveform is a visual metaphor.** Its amplitude and complexity grow with the dB value. It isn't a recording, a spectrum or a pressure trace. The UI says so on screen: "Visual metaphor of intensity — not an acoustic recording".
4. A claim enters the experience only once a source has been opened and read. Each one gets a verification date.

## Sources verified (opened in Brave on 2026-12-09)

| ID | Source | What it supports |
|---|---|---|
| `nidcd` | NIDCD (NIH), *Noise-Induced Hearing Loss*: https://www.nidcd.nih.gov/health/noise-induced-hearing-loss | ≤ 70 dBA unlikely to cause hearing loss even after long exposure; long or repeated exposure ≥ 85 dBA can cause hearing loss; normal conversation 60–70 dBA; movie theatre 74–104; motorcycles 80–110; concerts and sporting events 94–110; sirens 110–129; fireworks 140–160 dBA |
| `purdue` | Purdue University Chemistry, *Noise Sources and Their Effects*: https://www.chem.purdue.edu/chemsafety/Training/PPETrain/dblevels.htm (compiled from Temple University, FICON 1992, Branch et al. 1970) | Breathing 10 dB (barely audible); whisper and rustling leaves 20; quiet rural area 30; library, bird calls (44 dB) and "lowest limit of urban ambient sound" 40; quiet suburb and conversation at home 50; restaurant conversation and office 60; freeway at 50 ft 76, vacuum 70; factory, freight train, diesel truck 80–89; motorcycle at 25 ft 90; each −10 dB ≈ "half as loud" |
| `who-europe` | WHO Regional Office for Europe, *Noise* fact sheet (2011): https://www.who.int/europe/news-room/fact-sheets/item/noise | < 30 dB(A) in bedrooms at night for good-quality sleep; < 35 dB(A) in classrooms; < 40 dB(A) Lnight outside bedrooms (night noise guidelines); health effects: sleep disturbance, cardiovascular effects, cognitive effects in children |

> CDC, *What Causes Noise-Induced Hearing Loss* (https://www.cdc.gov/hearing-loss/causes/index.html) was also opened. The current page gives no numeric levels, so it isn't cited for values.

## Chapter 01 narrative values

| dB | Environment | Typical range shown | Sources | Notes |
|---|---|---|---|---|
| 10 | Quiet cabin, windless night | 0–15 | Purdue | Purdue lists *breathing* at 10 dB. Real cabins at night are usually above 10 dB(A) because of background noise, which is why the text frames it as "close to the threshold of hearing" |
| 20 | Calm forest, leaves in light wind | 15–25 | Purdue | "Whisper, rustling leaves: 20" |
| 30 | Library reading room | 30–40 | Purdue, WHO | ⚠️ Discrepancy: the brief places the library at 30 dB, while Purdue lists *library* at 40 dB and *quiet rural area* at 30 dB. We keep 30 as the narrative step and show the 30–40 range explicitly. The panel text names both rural areas and reading rooms |
| 40 | Quiet home in the city | 40–45 | Purdue, WHO | Implemented (2026-12-09). Purdue gives no "home" value: its 40 dB row is "library, bird calls (44 dB); lowest limit of urban ambient sound". The scene is therefore framed as *a quiet urban home where the city becomes background*, and the text cites the urban-ambient floor, not a measured living room. Fridge, clock and steam are illustrative props with no dB values attached |
| 50 | Quiet suburb | 50–60 | Purdue | Implemented. Purdue: "quiet suburb, conversation at home: 50". The NIDCD 60–70 dBA "normal conversation" figure is used at 60 dB instead, so the two sources no longer conflict on one scene |
| 60 | Busy restaurant | 60–70 | Purdue, NIDCD | Implemented. Purdue: "conversation in restaurant, office: 60"; NIDCD: normal conversation 60–70 dBA |
| 70 | City street | 70–77 | Purdue, NIDCD | Implemented. Purdue: vacuum 70, freeway at 50 ft 76 (passing car at 25 ft 77). NIDCD: ≤ 70 dBA unlikely to harm hearing |
| 80 | Dense traffic | 80–89 | Purdue | Implemented. Purdue: heavy traffic, freight train at 15 m, average factory ≈ 80; diesel truck at 50 ft 84 |
| 90 | Motorcycle at 25 ft | 80–110 | Purdue, NIDCD | Implemented. Purdue: motorcycle at 25 ft 90; NIDCD: motorcycles 80–110 dBA. Strongly distance-dependent, which the panel says |
| 100 | Concert | 94–110 | NIDCD, Purdue | Implemented. NIDCD: concerts and sporting events 94–110 dBA; Purdue's 100 dB row notes serious damage possible within an 8-hour exposure |
| 110 | Siren at close range | 110–129 | NIDCD, Purdue | Implemented. NIDCD: sirens 110–129 dBA; Purdue: ~110 average human pain threshold. The rings drawn around the siren are an illustration, not a measured sound field, and the panel says so |
## On-screen statements and their basis

| Statement | Basis |
|---|---|
| "Silence is rarely absolute." Even far from any road, the ear registers breath and air | Purdue: breathing 10 dB, "barely audible" |
| "Every ten decibels, ten times the energy." 20 dB = 10× the intensity of 10 dB, perceived as about twice as loud | Definition of the decibel (10·log₁₀ of the intensity ratio). Purdue: −10 dB ≈ "half as loud" |
| "Quiet is a condition for rest." < 30 dB(A) bedrooms at night, < 35 dB(A) classrooms | WHO Europe fact sheet |
| "Forty decibels is where the city begins." Lowest limit of urban ambient sound ≈ 40 dB; WHO night-noise guideline < 40 dB(A) Lnight outside bedrooms | Purdue (40 dB row, re-read 2026-12-09); WHO Europe fact sheet (quoted line re-checked 2026-12-09) |
| "A conversation is a measure, too." (60 dB) | NIDCD: normal conversation 60–70 dBA |
| "Up to 70 dBA, hearing is unlikely to be harmed." (70 dB) | NIDCD: ≤ 70 dBA unlikely to cause hearing loss, even after long exposure |
| "From 85 dBA, time becomes the risk." (90 dB) | NIDCD: long or repeated exposure ≥ 85 dBA can cause hearing loss; the louder, the shorter the time |
| "Eight times as loud. A thousand times the energy." (100 dB) | +30 dB = 10³ intensity; perceived loudness ≈ ×2 per +10 dB, so ≈ ×8. Purdue (half as loud per −10 dB) |
| "Beyond comfort, sound becomes pain." (110 dB) | Purdue: ~110 dB average pain threshold; NIDCD: sirens 110–129 dBA. "Ten billion times the intensity" = +100 dB from 10 dB |

## dB scale thresholds (right edge)

| Marker | Source |
|---|---|
| < 30 dB(A), bedroom at night | WHO Europe |
| ≤ 70 dBA, unlikely to harm hearing | NIDCD |
| ≥ 85 dBA, risk with long exposure | NIDCD |

## To verify before later chapters

- WHO *Environmental Noise Guidelines for the European Region* (2018): source-specific recommendations (e.g. road traffic Lden). Open the primary PDF before citing any value.
- NIOSH REL (85 dBA, 8 h, 3 dB exchange rate) versus OSHA PEL (90 dBA, 5 dB exchange). Primary pages to be opened.
- Mental-health and cardiovascular evidence (WHO 2018 systematic reviews, European Environment Agency noise reports).
- WHO *Guidelines for Community Noise* (1999), indoor dwelling values (e.g. 35 dB LAeq daytime living areas). The IRIS PDF page did not load in Brave on 2026-12-09, so this is **not cited yet**.
- Brave Search returned a CAPTCHA on 2026-12-09; sources were opened directly by URL instead.
- The "normal conversation" discrepancy (Purdue 50 at home versus NIDCD 60–70) is handled by framing: 50 dB is a quiet suburb, 60 dB a restaurant. A measurement-based source would still be welcome.

## Colour and the science

The five colour regimes (see `ART_DIRECTION.md`) change at 35, 65, 85 and 105 dB. Those boundaries were chosen to sit on or next to sourced thresholds (WHO rest values, NIDCD 70 and 85 dBA, ~110 dB pain threshold), but colour is a reading aid, not a health classification. No source defines "loud" or "very loud" with these exact limits.

## French version

- Every value, range and source is identical in both languages. Only the wording changes.
- Imperial distances from Purdue are converted and the original value is kept in brackets: 25 ft → 7,6 m (25 ft), 50 ft → 15 m (50 ft).
- Source document titles stay in English (they name English publications). The publisher is translated only where it has an official French name: WHO → OMS, "Purdue University" → "Université Purdue".
- "Lnight" and "dB(A)" / "dBA" are kept as written in the sources.

## Chapter 02 — The Human Body (sources opened in Brave on 2026-12-10)

| ID | Source | What it supports |
|---|---|---|
| `nidcd-hearing` | NIDCD (NIH), *How Do We Hear?*: https://www.nidcd.nih.gov/health/how-do-we-hear | Ear canal → eardrum vibrates → malleus, incus, stapes amplify the vibration to the fluid-filled, snail-shaped cochlea → travelling wave on the basilar membrane → hair cells near the wide end detect high pitches, those near the centre low pitches → stereocilia bend, pore-like channels open, chemicals rush in, electrical signal → auditory nerve to the brain |
| `nidcd` | NIDCD, *Noise-Induced Hearing Loss* (also Chapter 01) | Most NIHL comes from damage to hair cells; human hair cells don't grow back |
| `statpearls-auditory` | StatPearls, *Neuroanatomy, Auditory Pathway*: https://www.ncbi.nlm.nih.gov/books/NBK532311/ | Cochlear nuclei → superior olivary nuclei → lateral lemniscus → inferior colliculus → medial geniculate nucleus → auditory cortex; mostly binaural; the superior olive uses interaural timing to localise sound |
| `statpearls-ans` | StatPearls, *Physiology, Autonomic Nervous System*: https://www.ncbi.nlm.nih.gov/books/NBK538516/ | Sympathetic ("fight or flight") and parasympathetic ("rest and digest") act in opposition for homeostasis without conscious control; sympathetic from T1–L2; parasympathetic from cranial nerves III, VII, IX, X and S2–S4; sympathetic raises heart rate and contractility, parasympathetic lowers them |
| `munzel-2014` | Münzel et al., *Cardiovascular effects of environmental noise exposure*, Eur Heart J 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC3971384/ | Auditory input reaches brainstem cardio-respiratory networks and, via the thalamus, the cortex: "we recognize, evaluate, and react to environmental sounds even while asleep"; acute noise can raise blood pressure, heart rate and cardiac output, likely via catecholamines; LAmax as low as 33 dB can induce physiological reactions during sleep; heart rate rises via sympathetic activation and/or parasympathetic withdrawal; epidemiological associations with hypertension, myocardial infarction, stroke |
| `basner-2014` | Basner et al., *Auditory and non-auditory effects of noise on health*, The Lancet 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC3988259/ | Whether sound is perceived as noise depends on context and the individual; annoyance is the most prevalent response; habituation differs between individuals and is rarely complete; mammalian hair cells cannot regenerate |
| `kumar-2012` | Kumar et al., *Features versus Feelings*, J Neurosci 2012: https://pmc.ncbi.nlm.nih.gov/articles/PMC3505833/ | fMRI: the amygdala encodes acoustic features and perceived unpleasantness of aversive sounds, interacting with the auditory cortex (the JNeurosci site showed a bot challenge; the PMC copy was used) |
| `billig-2022` | Billig et al., *The hearing hippocampus*, Prog Neurobiol 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC10510040/ | The hippocampus responds to sound in passive listening and learning; presented as **emerging research** |
| `who-europe` | WHO Europe *Noise* fact sheet (also Chapter 01) | Health effects of noise: sleep disturbance, cardiovascular effects, performance, hearing impairment |

### How claims are framed
- Every bottom-right step shows an evidence status: **Established** (physiology, acute responses), **Observed association** (epidemiology: chronic exposure and cardiovascular disease, never an individual prediction), **Emerging research** (hippocampus, network-level interpretation).
- No invented measurements: the only number in Chapter 02 besides anatomy (T1–L2, S2–S4, cranial nerves) is the 33 dB LAmax sleep finding, quoted from Münzel et al.
- The heart's rhythm (≈ 63 beats per minute in the shader), the travelling signals and the brain network flicker are **visual metaphors**. The readout says "the pulse is illustrative, not a heart recording"; the brain step says links are illustrative, not measured activity.
- Anatomy is procedural, simplified and not to scale (top-right label and the body step).
- Chapters 02–04 use a neutral ink identity: colour carries no physiological meaning there (user decision, 2026-12-10).

## Chapter 01 additions (2026-12-10)

| ID | Source | What it supports |
|---|---|---|
| `neitzel-2009` | Neitzel et al., *Exposures to transit and other sources of noise among New York City residents*, AJPH 2009: https://pmc.ncbi.nlm.nih.gov/articles/PMC2707461/ | Mean transit levels 75.1–80.4 dBA; subway cars 79.3, platforms 81.1; individual in-car readings up to 87.9 dBA (the 85 dB metro level and its 75–88 range) |
| `purdue`, `nidcd-hearing` | (see above) | The logarithm statement separates sound pressure level (dB), perceived loudness and pitch (frequency) |

## Chapter 03 — The Mind (sources opened in Brave on 2026-12-10)

| ID | Source | What it supports |
|---|---|---|
| `munzel-2014`, `basner-2014` | (see Chapter 02) | Stress: sympathetic arousal, cortisol with very loud or frightening sounds, reactions without conscious perception; annoyance the most common response; context and listener |
| `basner-mcguire-2018` | Basner & McGuire, *WHO Environmental Noise Guidelines: a systematic review on environmental noise and effects on sleep*, IJERPH 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC5877064/ | Cortical arousals and awakenings; odds of awakening ≈ 1.35 per 10 dBA indoor Lmax (aircraft, road, rail); deep and REM sleep for recovery; next-day sleepiness and performance; partial habituation |
| `klatte-2013` | Klatte, Bergström & Lachmann, *Does noise affect learning?*, Front Psychol 2013: https://pmc.ncbi.nlm.nih.gov/articles/PMC3757288/ | Irrelevant speech and changing-state sounds disrupt short-term memory, steady broadband noise little; children more affected; classroom noise and reverberation associated with poorer verbal tasks; chronic aircraft noise associated with lower reading (small effects) |
| `kumar-2012` | (see Chapter 02) | Amygdala encodes perceived unpleasantness (emerging) |
| `janata-2009` | Janata, *The neural architecture of music-evoked autobiographical memories*, Cereb Cortex 2009: https://pmc.ncbi.nlm.nih.gov/articles/PMC2758676/ | Familiar songs evoke autobiographical memories; dorsal medial prefrontal cortex tracks their salience (emerging) |
| `billig-2022` | (see Chapter 02) | The hippocampus responds to sound (emerging) |
| `buxton-2021` | Buxton et al., *A synthesis of health benefits of natural sounds*, PNAS 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC8040792/ | Natural sounds associated with lower stress and annoyance, better health and mood |
| `hegewald-2020` | Hegewald et al., *Noise and depression and anxiety*, IJERPH 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7503511/ | Depression risk +12 % per 10 dB Lden for aircraft noise; road and rail not significant |
| `clark-paunovic-2018` | Clark & Paunovic, WHO systematic review on mental health, IJERPH 2018: https://pmc.ncbi.nlm.nih.gov/articles/PMC6266190/ | Most evidence on noise and mental health is very low quality |
| `eea-2025` | EEA, *Environmental noise in Europe 2025* | 16.9 million with long-term annoyance; over half a million children with reading difficulties |

All Chapter 03 structures are labelled as **metaphors, not brain scans** (title card, first panel step, top-right label). The stepped "night" is an illustrative hypnogram, not a recording.

## Chapter 04 — The Solution (sources opened in Brave on 2026-12-10)

| ID | Source | What it supports |
|---|---|---|
| `who-safe-listening` | WHO, *Deafness and hearing loss: safe listening* (Q&A) | 80 dB safe up to 40 h/week, 90 dB 4 h/week; volume ≤ 60 %; well-fitted noise-cancelling headphones; earplugs; distance from loudspeakers; breaks help the sensory cells recover; arm's-length test; one extreme exposure can harm; quiet breaks at work |
| `who-hearing` | WHO *Deafness and hearing loss* fact sheet | Over 1 billion young adults at risk of avoidable hearing loss from unsafe listening |
| `niosh-controls` | CDC / NIOSH, *Implement engineering controls* | Hard surfaces reflect, porous materials absorb; vibration isolation; keep sources away from walls and corners; enclosures and barriers |
| `who-europe` | WHO Europe noise fact sheet | < 35 dB(A) in classrooms |
| `bb93` | UK Department for Education, *BB93: acoustic design of schools – performance standards* | Acoustic performance standards for schools under the building regulations |
| `eea-2025` | EEA, *Environmental noise in Europe 2025* | Over 20 % (over 30 % against WHO recommendations) exposed to harmful transport noise; 92 million above 55 dB Lden from road; high annoyance down only ~3 % 2017–2022 against a 30 % target for 2030 |
| `eea-2025-press` | EEA press release, 2025 | Measures: lower urban speeds, low-noise tyres, rail maintenance, aircraft operations, buffer zones, quiet and green areas, public transport, walking and cycling |
| `ec-end` | European Commission, *Environmental Noise Directive* | Noise maps and action plans every five years, public consultation, preserving quiet areas; no EU limit values |
| `who-noise-guidelines` | WHO Europe, *Environmental Noise Guidelines* (2018), landing page | General statement that noise harms health; **no numeric value from it is cited** (primary document not verified) |

The acoustic room's rays thin out with each reflection: an illustration of absorption, labelled "an illustration, not a simulation".
