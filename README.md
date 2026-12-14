# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/hananggakusuma88-source/word-frequency-sprint-node/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/hananggakusuma88-source/word-frequency-sprint-node/reward.svg)

Top-10 most frequent words (count descending, then byte order) for ASCII
texts up to a few MB, in Node.js 22 standard library only. Entry for the
[make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636).

## Approach

- One pass over the raw file bytes; words are runs of `a`-`z`.
- Counting in a custom open-addressing hash table over typed arrays,
  keyed by FNV-1a hash + length + exact byte comparison (so hash
  collisions, including the planted equal-hash pairs, never merge words).
- No per-word string allocation: the table stores offsets into the file
  buffer, and strings are built only for the final ten.
- The best ten slots are kept by count, with byte-order comparison on
  ties, so ties at 10th place resolve lexicographically.

Measured locally on the 1.37 MB practice test: ~19 ms of counting work
vs ~48-56 ms for split/match + Map variants.

## Interface

Reads `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`), writes
`/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`), one `word count` per line.

## License

MIT
