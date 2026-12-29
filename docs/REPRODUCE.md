# Reproduce version 1.0.0

[Research design](METHODS.md) · [Data](DATA.md) · [Measurements](PROTOCOL.md)

## Read offline

Download [index.html](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/index.html) and open the saved file in a modern browser. It includes the diagrams, scenario functions, event positions, two languages, logging code, fonts and licenses. The browser does not contact the project unless a reader follows a source link. Export before closing. The reader does not persist attempts across reloads.

To get all source files, use the [bundle](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/the-last-ten-v1.0.0.zip) and [checksum](https://github.com/AlexYeh-Z/the-last-ten/releases/download/v1.0.0/the-last-ten-v1.0.0.zip.sha256) or clone tag `v1.0.0`. The checksum applies to the named bundle we supplied. GitHub generates separate source archives.

```sh
shasum -a 256 -c the-last-ten-v1.0.0.zip.sha256
unzip the-last-ten-v1.0.0.zip
cd the-last-ten
```

## No installation for the core study

Run from the repository root with Node.js 20 or newer and Python 3.9 or newer. No additional packages, account or network access required.

```sh
npm test
npm run example
python3 audit/review.py
npm run verify
```

`npm run verify` regenerates tables, schedule, vector figures, three binary STL files and the single-file lab in a temporary folder. It compares them with the release, then runs the Node tests and independent standard-library Python audit. The PDF and four animated WebP files have separate production steps and structural checks. The inputs in `data/source-*.csv` are transcribed, never regenerated. Inspect the cited originals separately.

The Python audit independently reconstructs counts from the source film rows and the Cartesian product from explicit factor levels. It checks the reference rows in SI units and the scenario counts with ten-bit pass masks. The JS solver has no random seed. It uses binary64 arithmetic and rounds archived numeric output to six decimal places. A different math library could change a last digit. Inspect the named difference before interpreting it. The release was built on arm64 macOS with Node 26.15.0. The audit was tested with Python 3.9.6.

`npm run study` intentionally replaces derived tables and the order file. `npm run build` refreshes the figures, meshes and HTML. `npm run reproduce` does both. Use a clean disposable checkout for modified studies. Keep the originals and update text, films and print guide when modifying cited results.

## Check local records

Keep physical observations under `local/` or `measurements/`. Both are ignored by Git. Use the header in [blank.csv](../examples/blank.csv). The published [synthetic example](../examples/synthetic.csv) includes retries, a torn sheet, a double and missing data.

```sh
node tools/check-log.js examples/synthetic.csv
node tools/check-log.js local/pulls.csv 20
```

The optional number is the grip target in mm. The JSON contains pooled attempts, individual blocks, matched main effects and individual pack results. See [interpretation](PROTOCOL.md#read-the-export). A malformed input exits unsuccessfully. The local tool sends nothing.

## Optional media and PDF tools

The following dependencies are needed only for publishing and visual tests. Install in an isolated checkout. The release used these versions with a Chromium-based browser and a system Chinese font.

```sh
npm install --no-save --package-lock=false sharp@0.35.5 playwright@1.62.1
npx playwright install chromium
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install pypdf==6.21.4
npm run movies
npm run test:browser
npm run brief
```

Set `BROWSER_BIN` to a local Chromium-family executable if desired. On macOS, the script also checks for installed Edge. Use a normal non-root user with browser sandbox support. Set `PYTHON` to a Python executable for the PDF script if needed. The publisher used Python 3.12.14 with pypdf. System fonts such as PingFang SC or Noto Sans CJK SC must cover the Chinese page. Font rendering, PDF timestamps and system encoders make binary identity of the media platform-dependent.

The browser checks both languages, five widths, the scrollable chart, keyboard input, reduced motion, scenario exports, malformed and duplicate imports, form submission, undo after a retry, CSV round trips, and no unrequested network traffic. `node test/browser.js --capture` additionally writes local screenshots. `npm run brief` produces the nine-page guide and a **synthetic filled proof** in `build/proof.pdf`. The publisher checks 350 field names, blank widgets, appearances and saved values. Inspect the guide and the filled form at print size.

## Worksheet to CSV

Use a trusted local copy of the full nine-page form. Save as a fillable PDF, without flattening or printing to PDF. Fill page 7, page 8 or both. The converter requires Node and the optional Python packages above. Use a new output filename.

```sh
mkdir -p local
python3 tools/from-form.py local/filled.pdf local/pulls.csv
node tools/check-log.js local/pulls.csv
```

Page 7 gives each block its own series by appending a hyphen and block number to the ID. Page 8 uses the stated series and a starting attempt number. For a longer run, continue with the same series on a new page 8 using a new first attempt. Leave page 7 blank on continuation copies. Import the resulting files in order. The HTML reader validates the combined sequence before appending. A PDF with no measurements is rejected. The converter will not overwrite a CSV.

For a disposable software test only, use `build/proof.pdf` as input. Its 16 bench and 20 continuous rows exercise conversion. Keep these fabricated records separate from observations.

## Integrity and reporting

Report the release or commit, operating system and runtime versions. If the calculation differs, include the full setting and first differing row. If a measurement differs, include actual weight, observed gap if visible, angle, opening, paper and any interventions. Review photos and row identifiers before sharing. See [Contributing](../CONTRIBUTING.md).
