# VOID OS tests

Smoke tests that load `VOID_OS.html` in a real browser with all network access blocked, so nothing touches the live relay.

```
pip install playwright
python3 tests/run.py          # set CHROME=/path/to/chrome if it isn't /usr/bin/google-chrome
```

They check that:
- every app opens and closes without errors
- Voidcord session keys live in IndexedDB as non-extractable keys, never in `localStorage`
- saved chat history, friends and group keys are ciphertext on disk, and decrypt after a reload

Run them before every release, then sign the file (see the main README).
