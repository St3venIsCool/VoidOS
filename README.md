# VoidOS

Single-file web desktop. Open `VOID_OS.html` in a browser.

## Source layout

`VOID_OS.html` is generated. Edit the files in `src/` and build it:

```
src/index.html                page skeleton, with @@include markers
src/boot.js                   the tiny update-check script at the top of the page (contains the public signing key)
src/css/                      cursor.css, main.css
src/assets/                   big embedded blobs (only decoded when used)
src/kernel/NN-name.js         the OS itself, in load order (storage, windows, apps, games, Voidcord, ...)
tools/build.py                joins src/ into dist/VOID_OS.html
tools/bump.py                 sets the build number in both places it lives
tests/run.py                  browser smoke tests
```

The kernel files are joined in order into one script, so they share one scope. They are not separate `import` modules yet, which is why a later file can use anything an earlier one defines.
Rule of thumb: add new features as a new numbered file, and keep each file ending with a newline.

## Updates are signed

VOID OS only installs an update if `VOID_OS.html.sig` is a valid signature of
`VOID_OS.html` made with the VOID OS signing key. The public half of the key is
built into `src/boot.js`; the private half (`void-signing-key.json`) is never stored in this repository.

## Releasing a new version

1. Edit files in `src/`, then `python3 tools/bump.py <new build number>` and update `VOID_NOTES` (in `src/kernel/16-updater.js`).
2. `python3 tests/run.py` must pass.
3. `python3 tools/build.py` writes `dist/VOID_OS.html`.
4. Sign `dist/VOID_OS.html`, either way:
   - open `tools/sign-update.html` in a browser, choose `void-signing-key.json` and the built file, and it downloads `VOID_OS.html.sig`; or
   - run `node tools/sign.mjs dist/VOID_OS.html void-signing-key.json` and move the `.sig` next to the file.
5. Put **both** `VOID_OS.html` and `VOID_OS.html.sig` in the repository root, commit, and push.

Anything pushed without a matching signature is ignored by every install.
