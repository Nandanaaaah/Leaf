# Leaf 🌿

**Understand unfamiliar English words as you read.**

Leaf is a Chrome extension for people reading in English. Pause on a word to see one suggested meaning, listen to the word, or save the sentence in a personal wordbook. The English lookup runs locally. Malayalam is the default translation language.

**Version 3.4.0 · Beta** — confirmed working on the developer’s Windows Chrome installation. Broader browser compatibility testing is pending. Leaf is available here for manual installation at no cost.

[![Illustrated Leaf walkthrough](docs/media/leaf-preview.png)](docs/media/leaf-walkthrough.mp4)

[Watch the 30-second illustrated walkthrough](docs/media/leaf-walkthrough.mp4)

## Try it

1. Click **[Download ZIP](https://github.com/Nandanaaaah/Leaf/archive/refs/heads/main.zip)** and extract it to a permanent folder.
2. Open `chrome://extensions`, turn on Developer mode, and choose **Load unpacked**. Select the extracted `Leaf-main/extension` folder containing `manifest.json`.
3. Open Leaf in the toolbar, choose **Test popup**, and run **Check dictionary and translations**. Hover over each highlighted occurrence of *bank*. Try selecting the word and pressing **Alt + L** if the pointer misses it.
4. Save the two meanings separately. Open **Wordbook**, search for a phrase from one sentence, and expand the matching entry.

Upgrading from an earlier Leaf version? Export your words in Settings first. Keep the original installation folder and replace its contents. Click Reload on the extension card and refresh the article tab.

## Features

- Hover lookup or select a word and press **Alt + L**.
- Context-aware rule-based definition suggestions using an offline English dictionary.
- Malayalam dictionary alternatives from Olam, optional online translation and pronunciation.
- Compact wordbook with saved meanings, original sentences, search and JSON backup.

## How it works

| File | Responsibility |
| --- | --- |
| extension/reader.js | Detect text under the pointer, collect bounded context and render a compact card in a closed shadow root |
| extension/worker.js | Load letter-indexed dictionary files on demand, resolve word forms and handle optional translation |
| extension/senses.js | Rank definitions with phrase patterns, local grammar and word overlap |
| extension/dashboard.js | Search and revisit saved meanings, including separate senses of one word |
| extension/backup.js | Validate imported records and skip previously saved meanings |

The 82,730 dictionary headwords are distributed across 26 files. Lexical rules can pick the wrong sense. Idioms, specialised vocabulary and text split between elements are challenging. Images, built-in PDF viewers, browser settings and some web applications are unsupported. Voices vary by device. The language selector lists 68 options. Malayalam offline alternatives come from the [Olam dataset](extension/olam/NOTICE.txt), containing 42,054 English word forms in the derived index (32,018 also match WordNet headwords directly). These alternatives may represent multiple senses. Context-specific glosses are included for selected senses. Online results depend on the provider and its limits. A manual fallback opens the English definition in Google Translate only on request.

## Verification

Run `node tests/run.cjs` with Node 22 or newer. No package install is required. The suite checks definition fragments in 100 hand-authored sentences, local translation examples, permission handling, voice selection, simulated hover paths, wordbook search and backup compatibility. These are regression tests. They do not measure general language accuracy.

For an actual browser test in an isolated profile, run the following in a Python virtual environment.

```sh
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py
```

The included GitHub Actions workflow runs both suites on push or pull request. The browser test uses an ephemeral localhost page, checks hover and keyboard lookup, and exercises bookmarking and the wordbook. Verify on Windows Chrome as well before release.

## Data and distribution

See [Privacy](docs/PRIVACY.md) and [Beta checklist](docs/TESTING.md). The dictionary is adapted from Princeton WordNet 3.0 via NLTK. Retain the [WordNet notice](extension/WordNet-LICENSE.txt). The Olam derivative database is under ODbL 1.0. See its [notice](extension/olam/NOTICE.txt) and [license](extension/olam/ODbL.txt). The application code has no separate open-source license at present; the included data retains its own license.
