# Issues and limitations

- Listeners monitor one document. Iframe interactions do not bubble to a parent document; configure `ownerDocument` for a same-origin embedded document. Cross-origin access is unsupported.
- Portal nodes must be explicitly included in refs or ignore; no automatic portal discovery.
- Shadow DOM composed paths and physical-device touch behavior are not validated.
- The release is tested with React 19 in jsdom, not all versions allowed by the peer dependency range.
- The full dependency audit retains one low-severity esbuild development dependency finding (GHSA-g7r4-m6w7-qqqr); production dependencies have zero reported findings.
- Gzipped minified ESM is 513 bytes with Python gzip mtime=0, above the historical 500-byte target.

Server rendering without a document and same-origin iframe target recognition were fixed for this release, with regression tests.
