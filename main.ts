import fs from 'node:fs';

// Fastest top-10 word frequency: one pass over the raw bytes, counting in a
// custom open-addressing hash table keyed by (hash, length, exact bytes).
// No per-word string allocation; strings are built only for the final ten.
const indir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outdir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(indir)[0];
const buf = fs.readFileSync(indir + '/' + name);
const n = buf.length;

// Table capacity: sized from the file, grown if the load factor passes 0.7.
let cap = 1024;
while (cap < n / 10 && cap < 262144) cap *= 2;
let keys = new Int32Array(cap).fill(-1); // start offset of the word in buf
let lens = new Int32Array(cap);
let cnts = new Int32Array(cap);
let hashes = new Uint32Array(cap);
let used = 0;
let mask = cap - 1;

function grow() {
  const ok = keys, ol = lens, oc = cnts, oh = hashes;
  cap *= 2;
  keys = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  cnts = new Int32Array(cap);
  hashes = new Uint32Array(cap);
  mask = cap - 1;
  for (let t = 0; t < ok.length; t++) {
    if (ok[t] < 0) continue;
    let u = oh[t] & mask;
    while (keys[u] >= 0) u = (u + 1) & mask;
    keys[u] = ok[t];
    lens[u] = ol[t];
    cnts[u] = oc[t];
    hashes[u] = oh[t];
  }
}

let start = -1;
let h = 0;
for (let i = 0; i <= n; i++) {
  const c = i < n ? buf[i] : 32;
  if (c >= 97 && c <= 122) {
    if (start < 0) {
      start = i;
      h = 2166136261;
    }
    h ^= c;
    h = Math.imul(h, 16777619);
  } else if (start >= 0) {
    const len = i - start;
    const hh = h >>> 0;
    let j = hh & mask;
    for (;;) {
      const k = keys[j];
      if (k < 0) {
        keys[j] = start;
        lens[j] = len;
        cnts[j] = 1;
        hashes[j] = hh;
        if (++used > cap * 0.7) grow();
        break;
      }
      if (hashes[j] === hh && lens[j] === len) {
        let eq = true;
        for (let t = 0; t < len; t++) {
          if (buf[k + t] !== buf[start + t]) {
            eq = false;
            break;
          }
        }
        if (eq) {
          cnts[j]++;
          break;
        }
      }
      j = (j + 1) & mask;
    }
    start = -1;
  }
}

// Keep the best ten table slots: count descending, then word ascending
// (byte order, a word that begins another coming first).
function wordCmp(a, b) {
  const la = lens[a], lb = lens[b];
  const m = la < lb ? la : lb;
  const ka = keys[a], kb = keys[b];
  for (let t = 0; t < m; t++) {
    const d = buf[ka + t] - buf[kb + t];
    if (d) return d;
  }
  return la - lb;
}
const best = [];
for (let i = 0; i < cap; i++) {
  if (keys[i] < 0) continue;
  if (best.length < 10) {
    best.push(i);
  } else {
    const w = best[9];
    if (cnts[i] > cnts[w] || (cnts[i] === cnts[w] && wordCmp(i, w) < 0)) {
      best[9] = i;
    } else {
      continue;
    }
  }
  best.sort((a, b) => cnts[b] - cnts[a] || wordCmp(a, b));
}

let out = '';
for (const i of best) {
  out += buf.toString('latin1', keys[i], keys[i] + lens[i]) + ' ' + cnts[i] + '\n';
}
fs.writeFileSync(outdir + '/' + name.slice(0, -2) + 'out', out);
