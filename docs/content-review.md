# EEGLab content review

Reviewed on 19 December 2026. This review covers selected teaching claims,
the corresponding German and Arabic text, and the behavior of the examples
and report presets described below. The signals are simulated. Clinical use
would require independent validation of the material, translations and reports.

## Recording and interpretation

- The concepts lessons explain how cortical folding, synchrony and source
  geometry influence scalp signals. The minimum visible area varies with
  the source. See the [review of extracellular fields](https://www.nature.com/articles/nrn3241)
  and the studies of [temporal](https://pubmed.ncbi.nlm.nih.gov/15857432/)
  and [frontal](https://pubmed.ncbi.nlm.nih.gov/24417775/) discharges.
- The synaptic examples describe how [glutamate receptors](https://www.ncbi.nlm.nih.gov/books/NBK10802/)
  and [GABA receptors](https://www.ncbi.nlm.nih.gov/books/NBK10977/) affect ion
  flow. [Inhibition](https://www.ncbi.nlm.nih.gov/books/NBK11117/) can reduce a
  cell’s response to excitation without a large change in membrane voltage.
- The placement guide distinguishes the 19 scalp positions in the conventional
  10–20 array from the 25-electrode IFCN array. It also distinguishes a low
  contact impedance from a possible conductive bridge. The recording and
  display settings follow the [IFCN–ILAE routine EEG recommendations](https://pmc.ncbi.nlm.nih.gov/articles/PMC10006292/).
  The map shows approximate scalp locations. [Anatomical correspondence varies](https://pubmed.ncbi.nlm.nih.gov/2435517/).
- Focal and diffuse slowing are described in terms of distribution, age,
  vigilance and possible causes. See the [AES atlas of abnormal EEG](https://www.ncbi.nlm.nih.gov/books/NBK390357/)
  and [clinical correlates of FIRDA](https://pubmed.ncbi.nlm.nih.gov/20673647/).
  A skull defect can make a [cerebral discharge resemble an electrode artifact](https://pmc.ncbi.nlm.nih.gov/articles/PMC6104203/).
- The artifact guide compares eye movements, ECG timing and photomyogenic
  responses with the cerebral field. The [IFCN glossary](https://pmc.ncbi.nlm.nih.gov/articles/PMC6123891/)
  describes the range of photoparoxysmal responses. See also the
  [review of EEG monitoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC10563901/)
  and [blink-to-threat study](https://pubmed.ncbi.nlm.nih.gov/1532602/).
- [Normal responses to photic stimulation](https://www.ncbi.nlm.nih.gov/books/NBK390343/)
  include no change and posterior driving. Mild asymmetry can occur, and
  slowing after hyperventilation can last several minutes. See the review
  of [normal variants and artifacts](https://onlinelibrary.wiley.com/doi/10.1002/epd2.20040).

## Epilepsy and critical care

- The epilepsy examples distinguish interictal activity from clinical events.
  The ILAE references cover [childhood absence epilepsy](https://www.epilepsydiagnosis.org/syndrome/cae-eeg.html),
  [juvenile myoclonic epilepsy](https://www.epilepsydiagnosis.org/syndrome/jme-eeg.html)
  and [infantile epileptic spasms syndrome](https://www.epilepsydiagnosis.org/syndrome/west-syndrome-eeg.html).
  Suspected infantile spasms warrant [urgent evaluation](https://pubmed.ncbi.nlm.nih.gov/35882373/).
- The triphasic example has progressively longer negative, positive and
  negative phases, with a dominant positive phase. The demo and buffered
  generator now share the same implementation. The live example models
  the same polarity with a different waveform. Montage subtraction can
  change the appearance. See the [ACNS 2021 terminology](https://www.acns.org/UserFiles/file/ACNSStandardizedCriticalCareEEGTerminology_rev2021.pdf)
  for morphology, background voltage, suppression, sporadic discharges and
  seizure definitions. [Morphology alone cannot determine seizure risk](https://pubmed.ncbi.nlm.nih.gov/26294138/).
- For coma after cardiac arrest, interpret EEG with other modalities and
  account for medications, temperature and timing. See the
  [2023 neuroprognostication guideline](https://pmc.ncbi.nlm.nih.gov/articles/PMC10241762/).
- The [ACNS technical standards for electrocerebral inactivity](https://www.acns.org/UserFiles/file/Guideline6-MinimumTechnicalStandardsforEEGRecordinginSuspectedCerebralDeath_v1.pdf)
  describe the recording conditions. The [2023 US consensus guideline](https://www.health.ny.gov/professionals/hospital_administrator/determining_brain_death/docs/aan_brain_death_guidelines.pdf)
  advises against EEG as an ancillary test for brain death. Local requirements
  vary. A short simulated trace cannot establish electrocerebral inactivity.

## Regression checks

Run `npm run check:translations` and `npm test`. The checks cover decoded text,
template parameters, localized rendering, selected report combinations and
triphasic waveform polarity. They cannot establish clinical validity or the
quality of every translation. Review custom text and all report sections together
before interpreting a draft.
