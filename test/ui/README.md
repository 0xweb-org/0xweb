# UI tests

From the repository root:

```sh
npm run test:ui
```

Requires installed project dependencies, Node.js 22+ and a local Chrome or Chromium installation. The runner does not download a browser or add a browser automation dependency. It uses Node's built-in WebSocket client to drive Chrome through CDP.

The command starts its own development server and headless Chrome on dynamically assigned ports. Chrome uses a fresh temporary profile with extensions disabled. The runner stops its own processes and deletes that profile after success, failure, timeout, or Ctrl+C. Existing development servers and browser sessions are left alone. Force-killing the runner itself can prevent cleanup.

Each browser suite has a 90-second limit. Failures produce a nonzero exit code; the runner continues through the remaining suites. Logs, failure screenshots/diagnostics, DevBook screenshots, and process metadata are saved under `artifacts/ui/<run>/` (gitignored).

## Focused runs

Pass one or more suite names:

```sh
npm run test:ui -- wallet intent
```

Available browser suites: `devbook`, `loading`, `spinner`, `form-fields`, `wallet`, `intent`, `intent-icons`, `intents-list`.

The full run also checks `HttpClient`/`IntentsClient` and runs the mocked submission tests in `test/www/intent-submission.spec.cjs`.

## Configuration

Chrome is discovered in common Windows, macOS, and Linux installation locations. Override the executable path or timeout using environment variables. PowerShell example:

```powershell
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:UI_TEST_TIMEOUT_MS = '120000'
npm run test:ui
```

`UI_TEST_TIMEOUT_MS` must be at least `1000`. Startup has a separate readiness timeout.

## Coverage and limitations

Checks cover component bindings, modal focus and dismissal, browser-level mouse events after account selection, loading/error/empty states, spinner animation, mobile overflow, icon rendering/alignment, intent review, and transaction progress.

Wallets and API data are mocked. Unexpected browser fetches to `/api/` fail instead of reaching the real API. These checks do not request wallet signatures, broadcast transactions, or alter the intent/receipt stores. The submission tests exercise hash/receipt reporting, rejection, mismatches, and save retries using mocked writers; they are not an end-to-end blockchain test.

Add a browser suite in `test/ui/suites/` and register its name in `run.cjs`. Suites receive the shared CDP helpers from `browser.cjs`; they must not contain fixed server/debugging ports. The old ignored `dev/verify-*.cjs` scripts are superseded by this tracked runner.
