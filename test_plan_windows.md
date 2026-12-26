# Windows Test Plan

## Goal

Validate that Familiar launches, records, extracts OCR, opens files, packages correctly, and degrades safely on Windows 11 using the new Windows-native OCR path.

## Environment

- Windows 11 machine.
- `x64` at minimum; also test `arm64` if that target will ship.
- Latest app branch with this Windows work.
- .NET SDK installed for the OCR helper build.
- Node/npm dependencies installed.

## Build and Startup

- Run `npm install`.
- Run `npm run build:windows-ai-ocr-helper`.
- Confirm `scripts/bin/familiar-windows-ocr-helper.exe` is produced.
- Run `npm run start`.
- Verify the app launches instead of exiting with the old macOS-only guard.
- Verify the tray icon appears and the settings window can open.
- Verify the app can be closed to tray and does not fully exit when all windows are closed.

## OCR Helper Validation

- Confirm the Windows OCR helper can process a known screenshot with readable text.
- Verify helper stdout is valid JSON and includes `meta` and `lines`.
- Verify the app uses `windows_ai_text_recognizer` instead of `apple_vision_ocr` in generated still markdown.
- Test screenshots with:
  - normal UI text
  - dense text blocks
  - mixed app chrome and body text
  - low-contrast text
  - no text present
- Verify no-text images produce stable markdown and do not crash the extractor.

## Screen Capture and Recording

- Enable recording from settings.
- Verify stills are captured into the expected Familiar folder.
- Verify still markdown files are generated alongside captured stills.
- Confirm recording continues on Windows without a macOS permission flow blocking startup.
- Verify pause/resume from the tray works.
- Verify idle/presence behavior still works if that feature is used on Windows.

## Window/App Context and Privacy

- Verify captures still succeed if window detection is unavailable.
- Check whether app names, bundle/app ids, titles, and visible window names are present or missing in still markdown.
- Test capture privacy with a blacklisted app configured.
- Document current behavior:
  - if blacklist matching works with available metadata
  - if captures continue without enough app metadata
- Verify the app fails safely and logs clearly if the native Windows app/window helper is still missing.

## File Opening and Heartbeats

- Run or simulate a successful heartbeat.
- Click the heartbeat output from the tray.
- Verify the output file opens in the Windows default associated app.
- Trigger a failed heartbeat.
- Verify failure details open via the default editor/file association path.
- Verify no TextEdit-specific behavior or messaging blocks the flow.

## Updates and Login Behavior

- Verify the app enables update checks on packaged Windows builds.
- If using a real packaged build, run a manual “check for updates” flow.
- Verify login-at-startup can be enabled and does not error on Windows.
- Confirm background/tray behavior after login is acceptable for the intended UX.

## Packaging

- Run `npm run dist:win`.
- Confirm the NSIS artifact is generated in `dist/`.
- Install the packaged build.
- Verify the packaged app includes:
  - Electron app files
  - `familiar-windows-ocr-helper.exe`
  - required runtime assets
- Launch the installed build and repeat a smoke test for startup, capture, OCR, and heartbeat file open.

## Logging and Failure Cases

- Temporarily remove or rename the Windows OCR helper and verify the app fails gracefully.
- Verify logs clearly report missing helper binaries.
- Test helper invalid JSON output if possible and verify extraction errors are logged without crashing the app.
- Verify still capture continues even when OCR extraction fails for a given image.

## Regression Checks Against Existing Behavior

- Verify storage paths and cleanup still work on Windows.
- Verify redaction still runs before still markdown is written.
- Verify tray menu labels, dashboard navigation, and settings save behavior still work.
- Verify no macOS-only strings are shown in normal Windows flows unless intentionally left as placeholders.

## Record Results

For each section above, record:

- pass/fail
- Windows version and architecture
- app build used
- logs or screenshots for failures
- whether the issue is a blocker, major bug, or follow-up backlog item
