# Help test the last ten

A useful contribution can be as small as one pack where the expected fix failed. Reports in English or Chinese are welcome.

## Report a measurement

1. Read the [protocol](docs/PROTOCOL.md) and choose a continuous pack or a matched reload. Name the intervention before beginning. Use separate IDs for independent packs.
2. Record every attempt, including retries, tears, lifts, multiple removals and assisted pulls. Enter a question mark for an unmeasured eligible tip. Leave the cell blank when no tip was due.
3. Keep raw files under `local/`. Check a copy with `node tools/check-log.js local/my-file.csv 20`. Show the number of independent packs or blocks and flag departures from the protocol. Include the original and changed mass and gap if available.
4. Share only the anonymous rows you intend to make public. Remove identifying labels, signatures, faces, backgrounds, locations and metadata. Avoid uploading a full working PDF, home recordings or original photographs. The [measurement issue form](.github/ISSUE_TEMPLATE/measurement.md) accepts a small table.

Label a fabricated example **synthetic**. Never mix it into an observed series. A comparison without successful interventions can be particularly informative.

## Correct a source or assumption

For a transcription, give the patent or paper, edition, page, table, original unit and corrected value. Keep the origin and counting direction clear. For a model change, give a counterexample and explain which observation could distinguish the two models. State which outputs change. The [model issue form](.github/ISSUE_TEMPLATE/model.md) has a short checklist.

## Submit a change

- Work in a branch from a clean checkout. Keep original measurements, derived tables and demonstration logs separate.
- Add a test that would fail before the change. Run `npm run reproduce` and `npm run verify`. Explain any changes to results, diagrams, examples or limits.
- For reader edits, check both languages at phone and desktop widths, keyboard access and offline use. For media or forms see the [production notes](docs/REPRODUCE.md). Publish blank forms only.
- Share only material you have permission to distribute. Original contributions use the [MIT license](LICENSE). The included font has its [own license](site/OFL.txt). Link to third-party documents at their original sources.

## 中文

欢迎提交反例。请注明硬盒或软包、独立样本数、剩余张数、操作和实际改动。重试、连抽、破纸、带盒与回落可同时记录。先在本地检查匿名数据，确认愿意公开再提交。请勿上传带有个人信息的原始照片或已填写的整份 PDF。[中文步骤](docs/zh-CN.md)
