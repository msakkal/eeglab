# EEGLab

EEGLab is an interactive learning tool for electroencephalography (EEG). It runs
in the browser and uses simulated recordings for teaching and practice. The app
supports **English**, **German (Deutsch)** and **Arabic (العربية)**. English is
the default and fallback, Arabic uses a right-to-left layout, and your language
selection is saved in your browser.

## What you can do

- Learn EEG fundamentals, frequency bands, electrode placement and montages.
- Explore a searchable atlas of normal rhythms, variants and clinical patterns,
  and compare them with common artifacts.
- Experiment with simulated multichannel recordings and seizures in the sandbox.
  Change montages and filters, and inspect scalp maps, spectra and spectrograms.
- Follow a structured EEG reading guide, test yourself with quizzes and
  electrode-placement exercises, and create editable practice report drafts.

EEGLab is for education. Teaching content, translations and generated reports
require independent review before any clinical use. See the
[content review](docs/content-review.md) and
[signal accuracy audit](docs/signal-accuracy-audit.md) for the scope of validation.

## Run locally

Use Node.js 22, matching GitHub Actions.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. React, Vite and Tailwind CSS build the site,
and signal processing runs in the browser. Local development requires neither a
backend nor an environment file.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the app and tests with ESLint |
| `npm run check:translations` | Check catalog coverage, text encoding and template parameters |
| `npm test` | Run the regression suite |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |

Use `npm.cmd` if PowerShell blocks `npm.ps1`. The app and its translations are in
`src/`, regressions are in `tests/`, and translation checks and signal
diagnostics are in `scripts/`.
