# electron-playwright-tests

An example of how to set up Playwright with an Electron app.

It's a tiny todo app (Electron + React + SQLite) with a Playwright test suite wired up against the built app. Use it as a starting point if you're trying to figure out how to test your own Electron project.

## Run it

```bash
npm install
npm run build
npm start
```

## Run the tests

```bash
npm run test:integration             # full suite
npm run test:integration:ui          # Playwright UI mode
npm run test:integration:report      # open last HTML report
SKIP_BUILD=true npm run test:integration   # skip the build step
```

Each test launches a fresh Electron process via `_electron.launch`, points it at its own user-data dir so the SQLite DB is isolated, and tears it all down afterwards.

## Notes

- Needs Node 20+ and a display. For headless CI, run under `xvfb-run`.
- `better-sqlite3` has native bindings, so `postinstall` runs `electron-rebuild` to match Electron's Node ABI.
- Look in `src/tests/` for the Playwright fixtures and specs, and `src/main/`, `src/preload/`, `src/renderer/` for the app itself.
