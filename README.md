# VoidOS

Single-file web desktop. Open `VOID_OS.html` in a browser.

## Updates are signed

VOID OS only installs an update if `VOID_OS.html.sig` is a valid signature of
`VOID_OS.html` made with the VOID OS signing key. The public half of the key is
built into the first lines of `VOID_OS.html`; the private half
(`void-signing-key.json`) is never stored in this repository.

## Releasing a new version

1. Edit `VOID_OS.html` and raise `VOID_BUILD` (and `MINE` in the first script) so the new build number is higher.
2. Sign it, either way:
   - open `tools/sign-update.html` in a browser, choose `void-signing-key.json` and `VOID_OS.html`, and it downloads `VOID_OS.html.sig`; or
   - run `node tools/sign.mjs VOID_OS.html void-signing-key.json`.
3. Upload **both** `VOID_OS.html` and `VOID_OS.html.sig` to this repository.

Anything pushed without a matching signature is ignored by every install.
