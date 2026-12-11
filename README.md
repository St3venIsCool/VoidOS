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

## Updates

Installed copies check `VOID_OS.html` in this repository (see `UPD_URL` in `src/kernel/16-updater.js`) and install it when the build number is higher. Updates are **not** signed any more, so anyone who can push to this repository can push code to every install. Keep two-factor authentication on the GitHub account.

### One-time bridge for builds before .98

Builds .97 and older still demand a signature. Build .98 is the first that doesn't, so **.98 must be signed once** or those installs will refuse it:
open `tools/sign-update.html`, choose `void-signing-key.json` and the built `VOID_OS.html`, and upload the downloaded `VOID_OS.html.sig` next to it. After that, `tools/sign-update.html`, `tools/sign.mjs` and the `.sig` file can be deleted.

## Releasing a new version

1. Edit files in `src/`, then `python3 tools/bump.py <new build number>` and update `VOID_NOTES` (in `src/kernel/16-updater.js`).
2. `python3 tests/run.py` must pass.
3. `python3 tools/build.py` writes `dist/VOID_OS.html`.
4. Put it in the repository root as `VOID_OS.html`, commit, and push.
