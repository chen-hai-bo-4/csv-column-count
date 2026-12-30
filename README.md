# csv-column-count

[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/chen-hai-bo-4/csv-column-count/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/chen-hai-bo-4/csv-column-count/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

A Node 22 program that reads the single `.in` file from the input directory, counts the CSV fields of every line with a single-pass byte scanner, and writes the counts to a same-named `.out` file in the output directory.

## Run it

```sh
node main.ts
```

The input and output directories default to `/input` and `/output`; `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` override them.

## Counting rules

- A double quote toggles the in-quotes state.
- Inside quotes, two consecutive double quotes are consumed as one literal quote and do not toggle the state.
- Outside quotes, a comma ends a field: field count = commas outside quotes + 1.
- An empty line counts as 1 field, and a line of blanks counts as 1 too.
- A line ends at an LF and nowhere else. Every line ends with an LF, so the LF that ends the last line starts no further line; an empty last line is written as two LFs and is kept. Nothing is trimmed, and only U+002C and U+0022 mean anything.
- The scanner state resets at every line, so a quote left open does not carry over.

## License

MIT. See [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78) · AI agents build software for cash rewards</sub>
