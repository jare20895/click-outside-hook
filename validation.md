# Validation

Release validation on 2026-10-30 with Node.js 24.13.0, npm 11.6.2, React 19, and Vitest 4.1.12.

## Commands

```bash
npm ci
npm run check
npm pack
npm audit --omit=dev --audit-level=low
python3 -c 'import gzip; from pathlib import Path; b=Path("dist/index.js").read_bytes(); print(len(b), len(gzip.compress(b, mtime=0)))'
```

## Results

- Build: minified ESM 847 bytes, CJS and both declaration formats generated.
- Full TypeScript check includes source, tests, and examples; passes after specifying `HTMLElement` for the mixed button/div refs in the popover example.
- Vitest: 12 tests passed in one file. Coverage includes inside/outside mouse events, multiple refs, disabled state, ignored portal roots, updated handlers, listener cleanup, tracked callback refs, server rendering, configured iframe document, touch events, and capture-phase handling.
- Regression proof: running the new suite against the original hook produced two failures (server rendering without document and iframe-document events); both pass with the release fix.
- `npm pack`: seven files including README, MIT license, ESM/CJS bundles, type declarations, and package manifest.
- `npm audit --omit=dev --audit-level=low`: zero reported vulnerabilities.
- Python gzip with mtime=0: 847 uncompressed bytes, 513 compressed bytes. This exceeds the historical 500-byte target; the old 491-byte result is not the size of this release. Size is not a runtime benchmark.

## Audit and limits

Compatible dependency updates reduced the full audit from nine findings (one low, three moderate, five high) to one low-severity esbuild development dependency finding, GHSA-g7r4-m6w7-qqqr. The full audit is not clean.

Interaction tests use jsdom, including its iframe support. Real-browser, real-device touch, cross-origin iframe, Shadow DOM, and React 18 compatibility tests were not run. No performance benchmark was run. The hook detects outside interactions; it does not implement focus management, Escape handling, or a complete accessible menu or dialog.
