import { ADDITIONAL_FINDINGS } from './additionalFindings'

// Clinical context shared by the EEG atlas.
export const CLINICAL_FINDINGS = [
  ...ADDITIONAL_FINDINGS,

  // ══════════════ NORMAL ══════════════════════════════════════════════════
  {
    id: 'normal_awake',
    category: 'normal',
    title: 'Normal Awake Adult EEG',
    sandboxPattern: 'normal_awake',
    waveformId: 'alpha',
    tags: ['Posterior dominant rhythm', 'α 8–13 Hz', 'Berger effect'],
    color: '#00FFB0',
    description:
      'Relaxed awake adults often have a posterior dominant rhythm (PDR) maximal over the occipital regions with eyes closed. It usually attenuates with eye opening. Assess the whole background, including normal low-voltage variants.',
    keyFeatures: [
      'When present, the adult PDR is usually 8–13 Hz with similar frequency on both sides.',
      'Reactive: attenuates/blocks with eye opening',
      'Low-amplitude (< 30 µV) frontal beta',
      'No excessive slowing for age and vigilance. Brief slow waves can occur with drowsiness or normal variants.',
      'No epileptiform discharges, no focal slowing',
    ],
    etiology: [
      'Physiologic state of normal wakefulness',
      'Slight slowing with aging is within normal limits (≥ 8 Hz at any adult age)',
    ],
    differential: [
      'Slow alpha variant, often at half the alpha frequency, and posterior slow waves of youth',
      'Alpha in coma (non-reactive, diffuse) — morphologically similar but pathologic',
    ],
    pitfalls: [
      'Persistent marked asymmetry warrants review across montages. Check for electrode problems and skull defects before inferring cerebral dysfunction.',
      'If attenuation is unclear, repeat eye opening and closure and check vigilance, cooperation and the distribution of the rhythm.',
    ],
  },

  {
    id: 'drowsy',
    category: 'normal',
    title: 'Drowsiness / Stage N1',
    sandboxPattern: 'normal_drowsy',
    waveformId: 'theta',
    tags: ['Drowsy', 'Theta', 'Vertex waves'],
    color: '#88DDAA',
    description:
      'Transitional state between wakefulness and sleep. The PDR fragments, slows, and attenuates; diffuse theta appears. Slow roving eye movements appear on the electro-oculogram. Toward the end of N1, vertex sharp waves appear at Cz.',
    keyFeatures: [
      'Attenuation and fragmentation of the alpha rhythm',
      'Emergence of diffuse symmetric theta (4–7 Hz)',
      'Slow roving horizontal eye movements',
      'Vertex sharp waves (negative, Cz maximum) appear in late N1',
      'POSTS may appear at O1/O2',
    ],
    etiology: [
      'Natural sleep onset',
      'Accentuated / prolonged in sleep-deprived patients (enhances interictal yield)',
    ],
    differential: [
      'Mild encephalopathy with diffuse theta — but drowsy theta is state-reactive',
    ],
  },

  {
    id: 'normal_sleep',
    category: 'normal',
    title: 'Stage N2 Sleep',
    sandboxPattern: 'normal_sleep',
    waveformId: 'sleep_spindle',
    tags: ['Spindles', 'K-complexes', 'Mitten waves', 'N2'],
    color: '#00D4FF',
    description:
      'The defining features of N2 sleep are sleep spindles (12–14 Hz, 0.5–2 s, waxing/waning) and K-complexes (sharp negative followed by a broad positive slow wave, often followed by a spindle). Background is mixed theta/delta.',
    keyFeatures: [
      'Sleep spindles 12–14 Hz, maximal Cz/Fz, 0.5–2 s duration',
      'K-complexes: biphasic ≥ 500 ms, Fz/Cz maximum, often evoked by arousing stimuli',
      'Mitten waves: benign frontocentral NREM variants in which a spindle-related sharp component merges with a same-polarity slow wave, creating a mitten-like outline',
      'Vertex sharp waves may persist from N1',
      'Background slowed into theta–delta',
      'POSTS often present posteriorly',
    ],
    etiology: [
      'Normal feature of consolidated NREM sleep',
      'Spindles are thalamocortical — reduced in thalamic dysfunction',
    ],
    differential: [
      'Periodic K-complexes can mimic generalised periodic discharges (GPDs) when viewed out of context',
      'Dyshormia (an epileptiform K-complex): a spike or spike-wave discharge superimposed on or coupled to a K-complex; classically associated with genetic generalised epilepsy, although focal spikes may rarely couple to K-complexes',
      'Sleep spindles vs beta activity: spindles are state-dependent and waxing/waning',
    ],
    pitfalls: [
      'Spindle coma can mimic sleep. Assess the clinical state, medication exposure and EEG reactivity.',
      'Do not mistake a benign mitten wave for dyshormia: mitten components share the same polarity and are less sharply contoured, whereas dyshormia contains a distinct epileptiform spike or spike-wave discharge',
    ],
  },

  {
    id: 'slow_wave_sleep',
    category: 'normal',
    title: 'Slow Wave Sleep (N3)',
    sandboxPattern: 'slow_wave_sleep',
    waveformId: 'delta',
    tags: ['N3', 'Slow wave sleep', 'Delta ≥ 20%'],
    color: '#7B5EA7',
    description:
      'Deep NREM sleep defined polysomnographically as ≥ 20% of an epoch showing high-amplitude (> 75 µV) delta (0.5–2 Hz). K-complexes and spindles become less frequent as N3 deepens.',
    keyFeatures: [
      'High-amplitude diffuse delta (0.5–2 Hz, > 75 µV)',
      'K-complexes embedded in the slow activity',
      'Markedly reduced muscle tone on EMG reference channels',
      'No epileptiform activity should be present',
    ],
    etiology: ['Normal deep NREM sleep; most abundant in the first third of the night'],
    differential: [
      'Pathologic generalised delta slowing (awake encephalopathy) — differentiated by state and reactivity',
    ],
  },

  {
    id: 'rem_sleep',
    category: 'normal',
    title: 'REM Sleep',
    waveformId: 'theta',
    tags: ['REM', 'Saw-tooth', 'Atonia'],
    color: '#44CCFF',
    description:
      'Rapid Eye Movement sleep resembles wakefulness on EEG (low-voltage mixed-frequency activity) but with muscle atonia on chin EMG and rapid lateral eye movements on EOG. Saw-tooth waves — sharply contoured 2–6 Hz — are characteristic.',
    keyFeatures: [
      'Low-voltage, mixed-frequency (theta predominant) EEG',
      'Rapid eye movements on horizontal EOG channels',
      'Chin EMG atonia (lowest of any stage)',
      'Saw-tooth waves: serrated 2–6 Hz vertex-frontal transients',
    ],
    etiology: ['Normal REM sleep; ~20–25% of total sleep in adults'],
    differential: [
      'Drowsy wakefulness — EEG alone cannot distinguish REM from drowsy without EOG/EMG',
    ],
  },

  {
    id: 'activation_procedures',
    category: 'normal',
    title: 'Activation Procedures (HV & Photic)',
    waveformId: 'delta',
    tags: ['Hyperventilation', 'Photic driving', 'Provocation'],
    color: '#9EE493',
    description:
      'Hyperventilation (HV) and intermittent photic stimulation can reveal epileptiform activity. HV can also cause normal bilateral slowing, especially in children. During photic stimulation, the background may remain unchanged or show a rhythmic posterior response called photic driving.',
    keyFeatures: [
      'HV: diffuse rhythmic 3–6 Hz slowing, larger in children, resolves post-HV',
      'HV may provoke 3 Hz spike-wave in childhood absence',
      'Photic driving: symmetric occipital following response at the flash frequency',
      'Driving may occur at a harmonic or subharmonic of the flash rate, for example twice or half the rate.',
    ],
    etiology: [
      'Normal HV response — hypocapnia-induced cerebral vasoconstriction → slowing',
      'Photic driving is a normal visual-cortex response',
    ],
    differential: [
      'A photoparoxysmal response consists of epileptiform discharges that may outlast the flashes. Distinguish it from physiologic photic driving.',
      'Photomyogenic response: frontal EMG artifact time-locked to flash — not cerebral',
    ],
    pitfalls: [
      'Slowing can persist for several minutes after HV. Duration alone does not establish encephalopathy.',
      'Mild asymmetry of photic driving can be normal. Check a marked, reproducible asymmetry against the baseline EEG and recording conditions.',
    ],
  },

  // ══════════════ BENIGN VARIANTS ════════════════════════════════════════
  {
    id: 'fast_alpha_variant',
    category: 'benign_variant',
    title: 'Fast Alpha Variant',
    sandboxPattern: 'fast_alpha_variant',
    tags: ['Posterior', '16–18 Hz', 'Alpha harmonic', 'Benign'],
    color: '#5EEAD4',
    description:
      'A benign posterior rhythm produced by a harmonic of the underlying posterior dominant rhythm, usually near twice its frequency. It retains the spatial distribution, synchrony, waxing and waning, and eye-opening reactivity of alpha despite falling in the beta-frequency range.',
    keyFeatures: [
      'Usually 14–20 Hz, commonly around 16–18 Hz',
      'Posterior dominant at O1/O2 with symmetric parietal spread',
      'Frequency is often approximately twice the patient’s underlying alpha rhythm',
      'Waxes and wanes and attenuates with eye opening like the posterior dominant rhythm',
      'May alternate or coexist with the fundamental alpha frequency',
    ],
    etiology: [
      'Normal harmonic variant of the posterior dominant rhythm; no treatment or additional investigation is required in isolation',
    ],
    differential: [
      'Frontal beta activity — lower amplitude, anteriorly dominant, and not governed by eye opening',
      'Benzodiazepine-related beta — diffuse or frontocentral rather than posterior and alpha-reactive',
      'Photically induced driving — time-locked to an external flash frequency',
    ],
    pitfalls: [
      'Do not call it abnormal fast activity when it preserves posterior alpha distribution and reactivity',
      'Confirm symmetry and eye-opening attenuation before accepting it as a benign variant',
    ],
  },

  {
    id: 'mu',
    category: 'benign_variant',
    title: 'Mu Rhythm',
    sandboxPattern: 'mu_rhythm',
    waveformId: 'mu',
    tags: ['Central', 'Arched', 'Motor reactivity'],
    color: '#7FFFD4',
    description:
      'Central alpha-range (8–12 Hz) rhythm with a characteristic arched / comb-shaped morphology, maximal at C3/C4. It attenuates with contralateral hand movement or even the intent to move — a useful bedside confirmation. Can be unilateral or asymmetric in healthy individuals.',
    keyFeatures: [
      'Frequency 8–12 Hz (overlaps with alpha range)',
      'Arciform / comb morphology (sharp negative, rounded positive)',
      'Maximal at C3 and C4 over the rolandic strip',
      'Attenuates with contralateral movement — does NOT block with eye opening',
      'May be asymmetric; unilateral mu can occur in healthy subjects',
    ],
    etiology: ['Normal sensorimotor rhythm; seen in up to 20% of healthy adults'],
    differential: [
      'Central sharp waves or centrotemporal spikes (SeLECTS/BECTS) — true epileptiform activity',
      'Alpha rhythm — mu is reactive to movement, alpha to eye opening',
    ],
    pitfalls: [
      'Easily mistaken for sharp waves due to the arched morphology — the reactivity test is key',
    ],
  },

  {
    id: 'central_midline_theta',
    category: 'benign_variant',
    title: 'Central Midline Theta Rhythm (Ciganek Rhythm)',
    sandboxPattern: 'central_midline_theta',
    waveformId: 'central_midline_theta',
    tags: ['Cz maximum', '4–7 Hz', 'Midline', 'Non-evolving'],
    color: '#60A5FA',
    description:
      'Central midline theta is an uncommon rhythmic 4–7 Hz pattern occurring in runs over the central and parietal vertex, usually maximal at Cz. It may appear during wakefulness or drowsiness and should remain stable in frequency and field rather than evolving like an ictal discharge.',
    keyFeatures: [
      'Rhythmic, relatively monomorphic 4–7 Hz activity lasting at least several seconds',
      'Maximum at Cz, commonly extending to Pz and Fz with weaker lateral central spread',
      'Smooth or mildly arciform spindle-like morphology',
      'No progressive frequency change, spatial spread, or clinical correlate',
    ],
    etiology: [
      'Uncommon midline theta pattern historically called the Ciganek rhythm; clinical significance depends on context',
    ],
    differential: [
      'RMTD — maximal at T7/T8 rather than the vertex and associated with drowsiness',
      'Frontal midline theta during cognitive effort — frontocentral and task-related',
      'Ictal theta — shows evolution in frequency, morphology, amplitude, or spatial distribution',
    ],
    pitfalls: [
      'Do not confuse a stable Cz-maximal run with RMTD or diagnose seizure activity from rhythmicity alone',
    ],
  },

  {
    id: 'rmtd',
    category: 'benign_variant',
    title: 'Rhythmic Mid-temporal Theta of Drowsiness (RMTD)',
    sandboxPattern: 'rmtd',
    waveformId: 'theta',
    tags: ['Psychomotor variant', '5–7 Hz', 'Mid-temporal', 'Benign'],
    color: '#67E8F9',
    description:
      'Rhythmic mid-temporal theta of drowsiness (RMTD), historically called the psychomotor variant, is a benign monomorphic 5–7 Hz rhythm arising over the mid-temporal regions during drowsiness or light sleep. Runs may be unilateral or independently bilateral and can look strikingly ictal, but they do not evolve in frequency, morphology, or spatial distribution and have no clinical correlate.',
    keyFeatures: [
      'Stable 5–7 Hz rhythmic theta, often rounded, flat-topped, or mildly notched',
      'Maximal at T7/T8 with a mid-temporal phase reversal in bipolar montages',
      'Occurs in drowsiness and light sleep; runs last seconds and occasionally much longer',
      'May be unilateral, bilateral asynchronous, or independently present on either side',
      'No frequency acceleration, spatial spread, postictal slowing, or clinical change',
    ],
    etiology: [
      'Benign physiologic drowsiness variant; no treatment or additional investigation is required in isolation',
    ],
    differential: [
      'Temporal ictal theta — typically evolves in frequency, amplitude, morphology, or spatial extent and may have a clinical correlate',
      'Wicket rhythm — usually 6–11 Hz arciform temporal activity composed of wicket-shaped waves',
      'Focal temporal slowing — polymorphic rather than monomorphic and rhythmic',
    ],
    pitfalls: [
      'The obsolete name psychomotor variant can imply epilepsy; RMTD is a benign EEG variant',
      'Do not diagnose a seizure from rhythmicity alone—look for evolution, spread, disruption of background, and clinical change',
    ],
  },

  {
    id: 'wicket_rhythm',
    category: 'benign_variant',
    title: 'Wicket Rhythm / Wicket Spikes',
    sandboxPattern: 'wicket_rhythm',
    waveformId: 'wicket_rhythm',
    tags: ['Temporal', '6–11 Hz', 'Arciform', 'Benign'],
    color: '#8BE0D0',
    description:
      'Wicket rhythms are benign temporal alpha-range waves that occur singly or in brief trains, most often in drowsy or lightly sleeping adults. Their arch-like shape and sharp negative crest can resemble temporal epileptiform discharges, but wickets do not disrupt the background and are not followed by a slow wave.',
    keyFeatures: [
      'Arciform, comb-like waves at 6–11 Hz, commonly around 8–10 Hz',
      'Maximal over the anterior- to mid-temporal region, often unilateral or independently bilateral',
      'Occur as short trains (wicket rhythm) or isolated sharp-looking waves (wicket spikes)',
      'No after-going slow wave and no disturbance of the surrounding background',
      'Stable morphology and field without ictal evolution or clinical correlate',
    ],
    etiology: [
      'Benign normal variant, most often seen in adults during drowsiness or light sleep',
      'No antiseizure treatment or additional investigation is indicated in isolation',
    ],
    differential: [
      'Temporal interictal epileptiform discharge — usually has a more asymmetric sharp contour, a physiologic field, and an after-going slow wave',
      'RMTD — slower at 5–7 Hz, more monomorphic and theta-like rather than distinctly arciform',
      'Temporal ictal rhythm — evolves in frequency, amplitude, morphology, or spatial distribution',
    ],
    pitfalls: [
      'An isolated wicket may look more epileptiform than a full train; inspect the surrounding page for recurring arciform waves',
      'Do not diagnose temporal epilepsy from sharpness alone—require background disruption, a convincing field, or an after-going slow wave',
    ],
  },

  {
    id: 'sreda',
    category: 'benign_variant',
    title: 'Subclinical Rhythmic Electrographic Discharge of Adults (SREDA)',
    sandboxPattern: 'sreda',
    waveformId: 'sreda',
    tags: ['SREDA', '5–7 Hz', 'Posterior temporoparietal', 'Benign'],
    color: '#6FE7DD',
    description:
      'SREDA is an uncommon benign EEG variant seen mainly in middle-aged and older adults. It consists of a prolonged, sharply contoured rhythmic theta discharge, usually maximal over the posterior temporal and parietal regions. Despite its seizure-like appearance, it has no clinical correlate and shows little or no evolution in frequency, morphology, or spatial distribution.',
    keyFeatures: [
      'Rhythmic 5–7 Hz theta, often sharply contoured or notched',
      'Bilateral, usually synchronous posterior temporal–parietal maximum; may be asymmetric',
      'Often begins with one or more sharp or slow transients and ends relatively abruptly',
      'Runs commonly last tens of seconds and may recur during wakefulness or drowsiness',
      'No meaningful ictal evolution, clinical change, or postictal slowing',
    ],
    etiology: [
      'Benign normal variant, reported predominantly in middle-aged and older adults',
      'No antiseizure treatment or additional investigation is indicated when the pattern is confidently identified in isolation',
    ],
    differential: [
      'Focal impaired-awareness seizure pattern — usually evolves in frequency, amplitude, morphology, or distribution and may have a clinical correlate',
      'RMTD — typically shorter, more restricted to the mid-temporal region, and most prominent in drowsiness',
      'Generalized rhythmic theta or an encephalopathic pattern — interpreted in the context of background organization and clinical state',
    ],
    pitfalls: [
      'Its abrupt onset, sharp contours, and long rhythmic run can be mistaken for an electrographic seizure',
      'Do not diagnose an ictal pattern from rhythmicity alone; confirm the stable frequency and field, preserved background, absent clinical change, and lack of postictal slowing',
    ],
  },

  {
    id: 'lambda_posts',
    category: 'benign_variant',
    title: 'Lambda Waves & POSTS',
    waveformId: 'posts',
    tags: ['Occipital', 'Benign', 'Visual'],
    color: '#AADDBB',
    description:
      'Lambda waves are surface-positive sharp triangular transients at O1/O2 during visual scanning in the awake state — saccade-locked. POSTS (Positive Occipital Sharp Transients of Sleep) are the same morphology occurring in trains during N1–N2. Both are normal.',
    keyFeatures: [
      'Sharp triangular morphology, surface-POSITIVE polarity',
      'O1 / O2 maximum, bilaterally symmetric',
      'Lambda waves: awake, time-locked to saccades over patterned visual scenes',
      'POSTS: 4–5 Hz trains during light NREM sleep',
      'Benign — should not be reported as epileptiform',
    ],
    etiology: ['Normal physiologic visual-cortex responses'],
    differential: [
      'Occipital sharp waves / spike-wave (abnormal) — these are surface-NEGATIVE',
      'The positive polarity of lambda/POSTS is the key differentiator',
    ],
    pitfalls: [
      'Inverting the display or using an unusual reference can make POSTS appear negative and lead to misinterpretation',
    ],
  },

  {
    id: 'small_sharp_spikes',
    category: 'benign_variant',
    title: 'Small Sharp Spikes of Sleep (BETS)',
    sandboxPattern: 'small_sharp_spikes',
    waveformId: 'small_sharp_spikes',
    tags: ['BETS', 'SSS', 'Drowsiness', 'Benign'],
    color: '#9BE7C4',
    description:
      'Small sharp spikes of sleep (SSS), historically called benign epileptiform transients of sleep (BETS), are brief, low-amplitude temporal transients seen during drowsiness and light NREM sleep. They may be unilateral or independently bilateral and can look sharp, but they do not disrupt the background or produce a prominent after-going slow wave.',
    keyFeatures: [
      'Brief monophasic or diphasic sharply contoured transients, usually under 50 ms for the main component',
      'Low amplitude, commonly below 50 µV, with a broad temporal field',
      'Maximal over anterior- to mid-temporal electrodes; unilateral or independently bilateral',
      'Restricted to drowsiness and light sleep, especially N1–N2',
      'No prominent after-going slow wave, background disruption, ictal evolution, or clinical correlate',
    ],
    etiology: [
      'Benign sleep-related EEG variant in adults',
      'No antiseizure treatment or additional investigation is indicated in isolation',
    ],
    differential: [
      'Temporal interictal epileptiform discharge — typically higher amplitude, disrupts the background, has a more convincing field, and is often followed by a slow wave',
      'Wicket spike — arciform and usually recognizable as part of a 6–11 Hz wicket train',
      'Electrode or muscle artifact — assess the field, polarity, distribution, and relationship to nearby channels',
    ],
    pitfalls: [
      'The historical term “benign epileptiform transient” is misleading: BETS are not evidence of epilepsy',
      'Do not label isolated sharpness as epileptiform without a physiologic field, background disruption, or an after-going slow wave',
    ],
  },

  {
    id: 'phantom_spike_wave',
    category: 'benign_variant',
    title: 'Phantom Spike-Wave Discharges (6 Hz Spike-Wave)',
    sandboxPattern: 'phantom_spike_wave',
    waveformId: 'phantom_spike_wave',
    tags: ['6 Hz spike-wave', 'FOLD', 'WHAM', 'Benign variant'],
    color: '#B7E4C7',
    description:
      'Phantom spike-wave consists of brief bursts of low-amplitude 5–7 Hz spike-and-wave complexes, usually seen during relaxed wakefulness or drowsiness. The spike is characteristically tiny—sometimes nearly hidden within the following slow wave—giving the pattern its “phantom” name. The common posterior, low-amplitude FOLD form is a benign variant without a clinical correlate.',
    keyFeatures: [
      'Brief runs of 5–7 Hz spike-and-wave, commonly near 6 Hz and lasting about 0.5–2 seconds',
      'Very small spike component relative to the rounded slow wave',
      'Usually low amplitude and maximal over posterior or occipital regions during drowsiness',
      'Bilaterally synchronous and symmetric or mildly asymmetric, without meaningful evolution',
      'No clinical change, background disruption, or postictal slowing',
    ],
    etiology: [
      'FOLD: female, occipital, low-amplitude, drowsy pattern—generally regarded as benign',
      'WHAM: waking, high-amplitude, anterior, male pattern—less reassuring and warrants careful clinical correlation',
    ],
    differential: [
      'Generalized epileptic spike-wave — typically has a more prominent spike, broader field, greater amplitude, longer runs, or a clinical correlate',
      'Occipital rhythmic theta — lacks a consistent spike component',
      'SREDA — longer 5–7 Hz posterior temporoparietal runs with sharply contoured theta rather than discrete spike-wave complexes',
    ],
    pitfalls: [
      'Do not treat all 6 Hz spike-wave as interchangeable: posterior low-amplitude FOLD morphology is more reassuring than anterior high-amplitude WHAM morphology',
      'A prominent spike, anterior maximum, persistence into alert wakefulness, or other epileptiform abnormalities should prompt caution before labeling the pattern benign',
    ],
  },

  {
    id: 'positive_spikes_14_6',
    category: 'benign_variant',
    title: '14 & 6 Hz Positive Spikes',
    sandboxPattern: 'positive_spikes_14_6',
    waveformId: 'positive_spikes_14_6',
    tags: ['14 Hz', '6 Hz', 'Positive spikes', 'Benign variant'],
    color: '#A8E6CF',
    description:
      '14- and 6-Hz positive spikes are brief, comb-shaped bursts seen mainly during drowsiness and light sleep in children and adolescents. Despite their pointed components, they are a benign age-related variant without epileptogenic significance.',
    keyFeatures: [
      'Arciform or comb-shaped trains at approximately 14 Hz or 6 Hz, usually lasting 0.5–1 second',
      'Pointed component is surface-positive, unlike the usual surface-negative interictal epileptiform spike',
      'Maximal over the posterior temporal regions, often with shifting unilateral or bilateral predominance',
      'Best demonstrated with long interelectrode distances or an ipsilateral/linked-ear reference',
    ],
    etiology: ['Normal age-related EEG variant, most prevalent in childhood and adolescence; no treatment indicated'],
    differential: [
      'Temporal interictal epileptiform discharges — usually surface-negative, less regularly repetitive, and may have an after-going slow wave',
      'Wicket rhythm — broader 6–11 Hz arciform temporal waves without the characteristic alternating pointed positive components',
    ],
    pitfalls: [
      'Polarity can be misread if the montage and display convention are not checked',
      'Do not diagnose epilepsy from this pattern in isolation; correlate any separate abnormal discharges independently',
    ],
  },

  // ══════════════ EPILEPTIFORM ════════════════════════════════════════════
  // Benign developmental variant
  {
    id: 'posterior_slow_waves_youth',
    category: 'benign_variant',
    title: 'Posterior Slow Waves of Youth',
    sandboxPattern: 'posterior_slow_waves_youth',
    waveformId: 'posterior_slow_waves_youth',
    tags: ['PSWY', 'Childhood', 'Posterior delta', 'Benign variant'],
    color: '#74D3AE',
    description:
      'Posterior slow waves of youth (PSWY) are a benign developmental EEG pattern seen in healthy children and adolescents during relaxed wakefulness. They consist of intermittent high-amplitude delta waves intermixed with the posterior dominant rhythm, with a symmetric occipital maximum and preserved background organization.',
    keyFeatures: [
      'Rounded 2–4 Hz slow waves occurring singly or in brief, non-evolving runs',
      'Bilateral synchronous and broadly symmetric, maximal at O1/O2 with parietal spread',
      'Intermixed with an age-appropriate posterior dominant rhythm; superimposed alpha may notch the slow waves',
      'Most apparent during relaxed eyes-closed wakefulness and attenuates with eye opening',
      'Normal anterior–posterior organization remains preserved without persistent focal or generalized slowing',
    ],
    etiology: [
      'Normal maturational variant of childhood and adolescence that typically disappears with increasing age',
      'No treatment or additional investigation is indicated when the morphology, field, background, and clinical context are typical',
    ],
    differential: [
      'Occipital intermittent rhythmic delta activity (OIRDA) — usually more sustained, monomorphic, and rhythmic, and may be associated with generalized epilepsy',
      'Focal posterior slowing — commonly persistent or irregular, asymmetric, and associated with disruption of the local background',
      'Generalized slowing — lacks the steep posterior maximum and is accompanied by impaired background organization',
      'Occipital epileptiform discharges — sharper, usually surface-negative, and may have a clearer spike field or after-going slow wave',
    ],
    pitfalls: [
      'Do not label all posterior delta in a young patient as benign; confirm symmetry, intermittency, preserved posterior rhythm, and eye-opening attenuation',
      'Marked asymmetry, persistence with eyes open, background disruption, evolution, or an abnormal neurologic context should prompt consideration of pathologic slowing',
    ],
  },

  // EPILEPTIFORM
  {
    id: 'spike_wave_3hz',
    category: 'epileptiform',
    title: 'Generalised 3 Hz Spike-and-Wave',
    sandboxPattern: 'absence',
    waveformId: 'spike_wave',
    tags: ['Absence epilepsy', 'Generalised', 'Hyperventilation'],
    color: '#FF4444',
    description:
      'Hallmark of childhood absence epilepsy (CAE). Bilaterally synchronous, symmetric 3 Hz spike-and-wave complexes with abrupt onset and offset; 4–20 s runs during clinical seizures. Interictal EEG is typically normal.',
    keyFeatures: [
      '3 Hz (2.5–4 Hz) regular spike-and-wave complexes',
      'Bilaterally synchronous, symmetric, generalised (frontally-dominant)',
      'Abrupt onset and termination; runs 4–20 s',
      'Provoked by hyperventilation in most patients',
      'Normal interictal background',
    ],
    etiology: [
      'Childhood absence epilepsy (CAE) — peak 4–10 years, favorable prognosis',
      'Juvenile absence epilepsy — slightly older, may persist into adulthood',
    ],
    differential: [
      'Slow spike-and-wave (< 2.5 Hz) — Lennox-Gastaut syndrome',
      'Polyspike-and-wave — juvenile myoclonic epilepsy (JME)',
    ],
  },

  {
    id: 'slow_spike_wave',
    category: 'epileptiform',
    title: 'Slow Spike-and-Wave (Lennox-Gastaut)',
    sandboxPattern: 'slow_spike_wave',
    waveformId: 'spike_wave',
    tags: ['Lennox-Gastaut', '< 2.5 Hz', 'Epileptic encephalopathy'],
    color: '#FF3377',
    description:
      'Slow (1.5–2.5 Hz) generalised spike-and-wave or sharp-and-slow-wave discharges are characteristic of Lennox-Gastaut syndrome — a severe childhood epileptic encephalopathy. Also seen: generalised paroxysmal fast activity during sleep, and multiple seizure types clinically (tonic, atonic, atypical absence).',
    keyFeatures: [
      'Slow spike-and-wave < 2.5 Hz, often asymmetric and not as well-formed as 3 Hz SWD',
      'Generalised paroxysmal fast activity (10–20 Hz) in sleep — tonic seizure correlate',
      'Background slowing and multifocal discharges',
      'Interictally abundant (not just ictal)',
    ],
    etiology: [
      'Structural/metabolic/genetic brain disease (West syndrome may evolve into LGS)',
      'Developmental delay / cognitive impairment is almost universal',
    ],
    differential: [
      '3 Hz SWD (CAE) — faster, better formed, normal background',
      'Atypical benign partial epilepsy of childhood',
    ],
  },

  {
    id: 'polyspike_jme',
    category: 'epileptiform',
    title: 'Generalised Polyspike / Polyspike-and-Wave',
    sandboxPattern: 'polyspike_jme',
    waveformId: 'polyspike',
    tags: ['JME', 'Photosensitive', 'Morning myoclonus'],
    color: '#FF0066',
    description:
      'Bilaterally synchronous polyspike and polyspike-and-wave discharges at 4–6 Hz are characteristic of juvenile myoclonic epilepsy (JME). Often precipitated by sleep deprivation and photic stimulation. Myoclonic jerks on awakening are the clinical hallmark.',
    keyFeatures: [
      "Generalised 4–6 Hz polyspike-and-wave (two or more spikes per complex)",
      'Frontocentral maximum',
      'A photoparoxysmal response is common in JME. Visually triggered seizures in daily life are less common.',
      'Activated by sleep deprivation, morning hours, and alcohol withdrawal',
      'Normal background',
    ],
    etiology: ['Juvenile myoclonic epilepsy (most common idiopathic generalised epilepsy)'],
    differential: [
      '3 Hz spike-wave (absence)',
      'Myoclonic epilepsies of infancy (Dravet, progressive myoclonic epilepsies)',
    ],
  },

  {
    id: 'centrotemporal_spikes',
    category: 'epileptiform',
    title: 'Centrotemporal Spikes (SeLECTS / BECTS)',
    sandboxPattern: 'centrotemporal_spikes',
    waveformId: 'sharp_wave',
    tags: ['SeLECTS', 'BECTS', 'Rolandic'],
    color: '#FF6B35',
    description:
      'Self-limited epilepsy with centrotemporal spikes (SeLECTS; formerly BECTS / "Rolandic epilepsy") is the most common self-limited focal epilepsy of childhood. It is characterised by high-amplitude diphasic sharp waves at the centrotemporal region (C3/C4, T7/T8), markedly activated by drowsiness and sleep. Seizures are typically nocturnal, hemifacial, and resolve by mid-adolescence.',
    keyFeatures: [
      'Diphasic (sharp-then-slow) discharges at C3/T7 or C4/T8',
      'Horizontal tangential dipole (positive frontal, negative centrotemporal)',
      'Markedly activated by drowsiness / sleep — may be very rare awake',
      'Normal background and neurological examination',
      'Often bilateral independent',
    ],
    etiology: ['Age-dependent self-limited focal epilepsy; peak onset 5–9 years'],
    differential: [
      'Symptomatic focal epilepsy of the central/temporal region — background would be abnormal',
      'Sharply contoured mu rhythm — reactive to movement, not a true epileptiform discharge',
    ],
    pitfalls: [
      'Overrepresented during sleep — an awake-only EEG may miss the diagnosis',
    ],
  },

  {
    id: 'temporal_sharps',
    category: 'epileptiform',
    title: 'Temporal Interictal Epileptiform Discharges',
    sandboxPattern: 'temporal_sharps',
    waveformId: 'sharp_wave',
    tags: ['TLE', 'Anterior temporal', 'Hippocampal'],
    color: '#FF5544',
    description:
      'Focal interictal sharp waves or spike-and-slow-wave complexes at F7/T7 (left) or F8/T8 (right), often with an anterior-temporal maximum. The defining pattern of temporal lobe epilepsy (TLE), the most common focal epilepsy of adulthood, usually with hippocampal sclerosis as the underlying pathology.',
    keyFeatures: [
      'Maximum at F7/T7 or F8/T8 (anterior/mid-temporal)',
      'Sharp-wave or spike-and-slow-wave morphology',
      "An after-going slow wave supports epileptiform interpretation but is not specific",
      'Activated by sleep; often seen in N1–N2',
      'May become bilateral independent',
    ],
    etiology: [
      'Hippocampal sclerosis (most common)',
      'Temporal lobe tumor, cortical dysplasia, post-traumatic gliosis, autoimmune LE',
    ],
    differential: [
      'Wicket spikes (no after-going slow wave, arciform)',
      'Small sharp spikes of sleep (brief, low-amplitude)',
      'Temporal slowing alone (non-epileptiform)',
    ],
  },

  {
    id: 'birds',
    category: 'epileptiform',
    title: 'Brief Potentially Ictal Rhythmic Discharges (BIRDs)',
    sandboxPattern: 'birds',
    waveformId: 'birds',
    tags: ['BIRDs', 'Critical care EEG', 'Seizure risk', '> 4 Hz'],
    color: '#FF3D71',
    description:
      'BIRDs are focal or generalised rhythmic EEG activity above 4 Hz that lasts from 0.5 to less than 10 seconds, is not a known normal or benign variant, is not part of burst-suppression or burst-attenuation, and has no definite clinical correlate. The pattern must evolve, match the morphology and location of the patient’s interictal discharges or seizures, or be sharply contoured. This simulation shows the sharply contoured “possible BIRDs” form.',
    keyFeatures: [
      'Rhythmic activity > 4 Hz with at least six consecutive cycles',
      'Duration 0.5 to < 10 seconds',
      'May be focal or generalised; this simulation uses a left temporal maximum',
      'Definite BIRDs evolve or match the patient’s interictal discharges/seizures; sharply contoured runs without either feature are possible BIRDs',
      'No definite time-locked clinical correlate',
    ],
    etiology: [
      'Acute structural brain injury, including stroke, haemorrhage, tumour, or encephalitis',
      'Epilepsy and recent or impending electrographic seizures',
      'Critical illness with an increased seizure burden',
    ],
    differential: [
      'Electrographic seizure — lasts at least 10 seconds under ACNS duration criteria or has a qualifying clinical correlate',
      'Brief rhythmic artefact — lacks a physiologic field and may be time-locked to movement, muscle, pulse, or equipment',
      'Benign rhythmic variants such as RMTD or wicket rhythm — characteristic morphology, state dependence, and lack of ictal significance',
    ],
    pitfalls: [
      'BIRDs are a risk marker, not automatically an electrographic seizure; review the full recording for seizures and evolution',
      'Confirm a cerebral field and exclude artefact before reporting the pattern',
    ],
  },

  {
    id: 'hypsarrhythmia',
    category: 'epileptiform',
    title: 'Hypsarrhythmia (West Syndrome)',
    sandboxPattern: 'hypsarrhythmia',
    waveformId: 'hypsarrhythmia',
    tags: ['Infantile spasms', 'West', 'Urgent treatment'],
    color: '#FF2255',
    description:
      'Hypsarrhythmia combines high-amplitude irregular slow waves with multifocal spikes or polyspikes. It is characteristic of infantile epileptic spasms syndrome but may be absent, especially early. Review sleep and waking transitions. Suspected spasms require urgent specialist evaluation.',
    keyFeatures: [
      'High amplitude, often several hundred microvolts, with considerable variability',
      'Chaotic, disorganised slow background',
      'Multifocal asynchronous spikes and sharp waves',
      'Ictal correlate of spasms: electrodecrement ± superimposed fast activity',
      'The pattern can change with sleep stage and may be easiest to detect in sleep.',
    ],
    etiology: [
      'Tuberous sclerosis, perinatal hypoxic-ischaemic injury, cortical malformations, metabolic disorders, or cryptogenic',
    ],
    differential: [
      'Multifocal epilepsy of infancy — less amplitude, more organised background',
    ],
    prognosis:
      'Prompt recognition and treatment matter. Developmental outcome varies with the underlying cause and response to treatment.',
  },

  {
    id: 'photoparoxysmal',
    category: 'epileptiform',
    title: 'Photoparoxysmal Response',
    sandboxPattern: 'photoparoxysmal',
    waveformId: 'polyspike',
    tags: ['Photosensitivity', 'IPS', 'Generalised'],
    color: '#FF8866',
    description:
      "Generalized epileptiform discharges during intermittent photic stimulation indicate EEG photosensitivity. Correlate the response with seizure history; an EEG response alone does not establish photosensitive epilepsy.",
    keyFeatures: [
      'Generalised spike-wave or polyspike-wave during/after photic stimulation',
      'A response may stop with the flashes or persist briefly afterward.',
      'Most provoked by 15–25 Hz flash rates',
      'Generalized responses are bilateral. Focal responses may be restricted to the occipital region.',
    ],
    etiology: [
      'Genetic generalized epilepsies, including JME, and photosensitive focal epilepsies',
      'PPR is common in JME, but prevalence varies with cohort, age, medication status, and IPS protocol',
    ],
    differential: [
      'Physiologic photic driving follows the flash train, usually over both occipital regions, without epileptiform discharges.',
      'Photomyogenic response: high-frequency EMG over frontal muscles, time-locked to flash — peripheral, not cerebral',
    ],
    pitfalls: [
      'Stop stimulation immediately when a PPR appears to avoid provoking a seizure',
    ],
  },

  // ══════════════ PERIODIC (ICU) ═══════════════════════════════════════════
  {
    id: 'gpds',
    category: 'periodic',
    title: 'Generalised Periodic Discharges (GPDs)',
    sandboxPattern: 'gpds',
    waveformId: 'gpds',
    tags: ['ICU', 'Encephalopathy', 'Ictal-interictal continuum'],
    color: '#FFA552',
    description:
      'Bilaterally synchronous periodic sharp-wave or sharp-and-slow-wave complexes at regular 0.5–2 Hz intervals. They are non-specific and usually occur with acute or diffuse cerebral dysfunction. Whether GPDs qualify for the ictal-interictal continuum depends on frequency, duration, fluctuation, plus modifiers, and clinical context.',
    keyFeatures: [
      'Regular inter-discharge interval 0.5–2 s',
      'Stereotyped sharp-and-slow-wave morphology',
      'Bilaterally synchronous, generalised',
      'Background between discharges may be suppressed or slow',
      'Classify per ACNS 2021 terminology: frequency, sharpness, amplitude, modifiers (±)',
    ],
    etiology: [
      'Post-anoxic (cardiac arrest) encephalopathy',
      'Severe metabolic derangement (uremia, hepatic, sepsis)',
      'Creutzfeldt-Jakob disease (typically 1 Hz)',
      'Non-convulsive status epilepticus (NCSE) — "ictal" end of the continuum',
    ],
    differential: [
      'Triphasic waves (specific sub-morphology of GPDs)',
      'Generalised periodic K-complexes in sleep (context-dependent)',
    ],
    prognosis:
      'Post-anoxic GPDs on a suppressed background can carry poor neurologic prognosis. Definite evolution lasting at least 10 seconds, or epileptiform discharges averaging above 2.5 Hz for at least 10 seconds, may meet ACNS electrographic-seizure criteria; management still requires the full EEG and clinical context.',
  },

  {
    id: 'lpds',
    category: 'periodic',
    title: 'Lateralised Periodic Discharges (LPDs / PLEDs)',
    sandboxPattern: 'lpds',
    waveformId: 'lpds',
    tags: ['Acute focal lesion', 'Stroke', 'HSV encephalitis'],
    color: '#FF8B40',
    description:
      "Lateralized periodic discharges recur over one hemisphere. They are associated with focal cerebral pathology and increased seizure risk; frequency, plus modifiers, evolution, and clinical context guide interpretation.",
    keyFeatures: [
      'Unilateral or unilateral-predominant periodic complexes',
      'Inter-discharge interval 0.5–2 s, regular',
      'Background over the affected hemisphere is attenuated/slowed',
      "Increased seizure risk; assess frequency and plus modifiers",
    ],
    etiology: [
      'Acute middle cerebral artery stroke',
      'Herpes simplex encephalitis (classically bitemporal LPDs / BiPDs)',
      'Focal cortical lesion (tumor, abscess, contusion)',
      'Post-ictal state after a focal seizure',
    ],
    differential: [
      'GPDs (bilaterally synchronous rather than lateralised)',
      'Bilateral independent periodic discharges (BiPDs) — two separate foci',
    ],
    prognosis:
      'Strongly predicts focal seizures. Consider EEG-guided antiseizure therapy depending on frequency, sharpness, and clinical status.',
  },

  {
    id: 'triphasic',
    category: 'periodic',
    title: 'Triphasic Waves',
    sandboxPattern: 'triphasic_waves',
    waveformId: 'triphasic_waves',
    tags: ['Metabolic', 'Hepatic', 'Uremic'],
    color: '#FFB347',
    description:
      '“Triphasic morphology” is an ACNS modifier that may be applied to periodic discharges or spike-and-wave patterns. It is often seen near 1–2 Hz and has historical associations with toxic-metabolic encephalopathy, but neither the morphology nor an anterior-posterior lag is specific for a metabolic cause or excludes seizure risk.',
    keyFeatures: [
      'Check polarity in a referential montage. With negative-up display the dominant positive phase points down.',
      'Frequency 1–2 Hz, generalised',
      'Bifrontal or bioccipital maximum',
      'An anterior-posterior or posterior-anterior lag may be present',
      'Reactive: may briefly attenuate or enhance with stimulation',
    ],
    etiology: [
      'Hepatic encephalopathy (classic association)',
      'Uraemic encephalopathy',
      'Post-anoxic, septic, other metabolic',
      'Medication effects (baclofen, ifosfamide, lithium, cephalosporins)',
      'CJD (with other periodic features)',
    ],
    differential: [
      'Other GPDs or an electrographic seizure — morphology alone does not decide; assess frequency, evolution, modifiers, clinical correlation, and response when treatment is clinically indicated',
      'Other GPDs without triphasic morphology',
    ],
    pitfalls: [
      'Triphasic morphology alone neither confirms nor excludes nonconvulsive status epilepticus. Review the background, frequency, evolution and clinical findings.',
    ],
  },

  // ══════════════ NON-EPILEPTIFORM ABNORMAL ════════════════════════════════
  {
    id: 'focal_slowing',
    category: 'abnormal',
    title: 'Focal Polymorphic Delta Slowing',
    sandboxPattern: 'focal_slowing',
    waveformId: 'focal_slowing',
    tags: ['Structural', 'Focal', 'Polymorphic'],
    color: '#FFD166',
    description:
      'Continuous or near-continuous focal polymorphic delta (0.5–3 Hz), irregular and arrhythmic, indicates underlying structural pathology of the white matter or cortex below the affected electrodes. The continuous polymorphic nature differentiates it from intermittent rhythmic delta (which suggests deep/midline dysfunction).',
    keyFeatures: [
      'Continuous or near-continuous delta focally',
      'Polymorphic (irregular morphology, variable frequency)',
      'Maximal over the affected region',
      'Non-reactive to stimulation or eye opening',
      'Attenuation of faster rhythms over the same region',
    ],
    etiology: [
      'Acute ischaemic stroke (classic)',
      'Primary or metastatic brain tumor',
      'Focal encephalitis, abscess',
      'Post-surgical gliosis or contusion',
    ],
    differential: [
      'Intermittent rhythmic delta (TIRDA/FIRDA) — rhythmic bursts rather than continuous polymorphic',
      'Focal sleep activity — state-dependent',
    ],
  },

  {
    id: 'firda',
    category: 'abnormal',
    title: 'FIRDA',
    sandboxPattern: 'firda',
    waveformId: 'firda',
    tags: ['Frontal', 'Intermittent', 'Midline dysfunction'],
    color: '#FFC27A',
    description:
      'FIRDA describes intermittent runs of rhythmic delta with a frontal maximum. In critical-care terminology, a bilateral synchronous pattern of this type is frontally predominant generalized rhythmic delta activity (GRDA). It does not localize a lesion to the midline.',
    keyFeatures: [
      'Rhythmic (sinusoidal) 2–3 Hz delta',
      'Occurs in bursts of 2–10 s',
      'Bifrontal maximum (Fz, F3, F4); symmetric',
      'Typically reactive — attenuates with eye opening',
      'Interposed on an otherwise preserved or slowed background',
    ],
    etiology: [
      'Raised intracranial pressure (especially third-ventricular obstruction)',
      'Metabolic encephalopathy',
      'Deep midline tumour, thalamic infarct',
      'Sometimes seen in idiopathic generalised epilepsies as a variant',
    ],
    differential: [
      'OIRDA (occipital IRDA): same pattern, occipital maximum, seen in pediatric absence epilepsies',
      'Focal polymorphic delta — continuous rather than rhythmic and intermittent',
    ],
  },

  {
    id: 'diffuse_slowing',
    category: 'abnormal',
    title: 'Diffuse Slowing / Encephalopathy',
    sandboxPattern: 'diffuse_slowing',
    waveformId: 'theta',
    tags: ['Encephalopathy', 'Diffuse', 'Grading'],
    color: '#FFDC7A',
    description:
      'Excessive generalized slowing in an alert patient suggests diffuse cerebral dysfunction. Consider sedatives, metabolic or toxic disturbances, infection, neurodegeneration and postictal changes. The examples below illustrate a range of severity. Interpret them with age, vigilance and medication exposure in mind.',
    keyFeatures: [
      'Mild: PDR slowed to 7–8 Hz, occasional theta',
      'Moderate: Diffuse theta predominant; PDR may be 5–7 Hz or lost',
      'Severe: Continuous delta, poor reactivity, possible triphasic waves',
      'Preserved anterior-to-posterior gradient is a favorable sign',
      'Check for reproducible changes in cerebral activity with stimulation. Exclude movement and muscle artifact.',
    ],
    etiology: [
      'Hepatic, uraemic, septic, hypoxic, hypercapnic, thyroid, electrolyte',
      'Drug-induced (benzodiazepines → excess beta on a slowed background)',
      'Post-ictal state',
    ],
    differential: [
      'Drowsiness — state-reactive; the patient can be aroused',
      'Low-voltage EEG (constitutionally) — a normal variant',
    ],
  },

  {
    id: 'breach_rhythm',
    category: 'abnormal',
    title: 'Breach Rhythm',
    sandboxPattern: 'breach_rhythm',
    waveformId: 'breach_rhythm',
    tags: ['Skull defect', 'Benign', 'Post-craniotomy'],
    color: '#BFA4FF',
    description:
      'High-amplitude, sharp-contoured alpha and beta activity over a skull defect (burr hole, craniotomy) — reflecting loss of the normal attenuating effect of intact skull and scalp, NOT cerebral pathology. Frequently misinterpreted as focal epileptiform activity.',
    keyFeatures: [
      'Focally increased amplitude (2–3× surrounding channels)',
      'Prominent sharp-contoured beta and alpha',
      'Overlies a known surgical defect',
      'Usually lacks a distinct following slow wave or interruption of the background',
      'Reactive like the underlying normal rhythm',
    ],
    etiology: ['Previous craniotomy, burr hole, or skull fracture'],
    differential: [
      'Focal epileptiform discharges may coexist. Look for a consistent field, a following slow wave or other disruption of the background.',
    ],
    pitfalls: [
      'One of the most common benign mimics of focal epileptiform activity — always correlate with prior neurosurgery/imaging',
    ],
  },

  // ══════════════ COMA PATTERNS ═══════════════════════════════════════════
  {
    id: 'burst_suppression',
    category: 'coma',
    title: 'Burst-Suppression',
    sandboxPattern: 'burst_suppression',
    waveformId: 'burst_suppression',
    tags: ['Anoxic injury', 'Anaesthesia', 'Prognostic'],
    color: '#A0A0FF',
    description:
      'In ACNS adult critical-care terminology, burst-suppression alternates bursts with periods below 10 µV that occupy 50–99% of the record. Anesthesia, hypothermia and severe brain injury can all produce this pattern.',
    keyFeatures: [
      'Bursts: polymorphic mixed frequencies, often with superimposed sharps',
      'Suppression: < 10 µV, near-flat',
      'Bursts may be synchronous or asynchronous between hemispheres',
      'Assess reactivity separately and document sedative exposure',
      'The suppression percentage describes how much of the record is suppressed. Its interpretation depends on temperature, medications and clinical context.',
    ],
    etiology: [
      'Post-cardiac-arrest hypoxic-ischaemic encephalopathy',
      'Deep general anaesthesia (propofol, pentobarbital, isoflurane)',
      'Severe hypothermia',
      'End-stage metabolic encephalopathy',
    ],
    differential: [
      'Alternating pattern of tracé alternant (normal neonatal quiet sleep) — age is the key',
      'Severe diffuse slowing without true suppression',
    ],
    prognosis:
      'After cardiac arrest, persistent burst-suppression may indicate a poor outcome. Assess prognosis with multiple modalities after excluding sedation, hypothermia and other confounders. For adults, the 2023 neuroprognostication guideline advises waiting at least 72 hours after return of circulation or after rewarming if cooled.',
  },

  {
    id: 'alpha_coma',
    category: 'coma',
    title: 'Alpha / Beta / Spindle Coma',
    sandboxPattern: 'alpha_coma',
    waveformId: 'alpha',
    tags: ['Brainstem injury', 'Non-reactive alpha', 'Pontine'],
    color: '#99AACC',
    description:
      'In coma, the EEG can show rhythms resembling wakefulness or sleep despite clinical unresponsiveness. Assess distribution and reactivity, and review medication exposure, cause and time course before drawing prognostic conclusions.',
    keyFeatures: [
      'Alpha coma often shows diffuse alpha activity with frontal predominance and little reactivity',
      'Beta coma: diffuse beta, often drug-induced (benzodiazepines, barbiturates)',
      'Spindle coma features sleep-like spindles and can occur with brain injury or drug effects',
      'Clinical unresponsiveness may coexist with EEG reactivity. Test and describe both.',
    ],
    etiology: [
      'Pontine tegmentum lesions (stroke, haemorrhage)',
      'Hypoxic–ischemic injury after cardiac arrest',
      'Drug overdose (beta coma from benzodiazepines/barbiturates — better prognosis)',
    ],
    differential: [
      'Normal awake / sleep rhythms — the patient\'s clinical state and reactivity differentiate',
      'Locked-in syndrome — preserved EEG, can demonstrate voluntary vertical eye movements clinically',
    ],
  },

  {
    id: 'electrocerebral_silence',
    category: 'coma',
    title: 'Electrocerebral Inactivity (ECI)',
    sandboxPattern: 'electrocerebral_silence',
    waveformId: 'beta',
    tags: ['ECI', 'Brain death evaluation', 'Technical criteria'],
    color: '#6B7BA0',
    description:
      'Electrocerebral inactivity (ECI) describes a scalp EEG recorded under strict technical conditions. It cannot assess brainstem function. The 2023 US consensus guideline advises against using EEG as an ancillary test for brain death. Follow the applicable local protocol.',
    keyFeatures: [
      'No cerebral activity above 2 µV peak to peak for at least 30 minutes at a sensitivity of 2 µV/mm or more sensitive',
      'Electrode pairs at least 10 cm apart, with interelectrode impedance above 100 Ω and below 10 kΩ',
      'Noise, artifact, and reactivity testing per ACNS technical standards',
      'ECG, EMG, and room noise artefacts must be distinguishable and excluded',
    ],
    etiology: ['Severe global cerebral injury, including after circulatory arrest'],
    differential: [
      'Hypothermia (reversible) — must be excluded',
      'Profound suppression from sedatives or anesthetics',
      'Severe hypotension / metabolic crisis (reversible)',
    ],
    pitfalls: [
      'ECG artefact is ubiquitous — do NOT misinterpret it as cerebral activity',
      'A short, flat simulation cannot establish ECI. Exclude technical failure and reversible causes of suppression.',
    ],
  },
]

