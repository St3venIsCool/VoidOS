# VOID OS tests

Smoke tests that build the page from `src/` and load it in a real browser with all network access blocked, so nothing touches the live relay.

```
pip install playwright
python3 tests/run.py          # set CHROME=/path/to/chrome if it isn't /usr/bin/google-chrome
```

They check that:
- every app opens and closes without errors
- Voidcord session keys live in IndexedDB as non-extractable keys, never in `localStorage`
- saved chat history, friends and group keys are ciphertext on disk, and decrypt after a reload
- restoring a backup brings back old versions of files, including big ones
- windows stay fully on screen when the screen gets small
- PINs are stored salted, old PINs are upgraded, and wrong guesses lock you out for a while
- a zip with unsafe paths or a huge expansion is refused

Run them before every release, then sign the file (see the main README).
