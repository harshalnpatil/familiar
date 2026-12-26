# Product Backlog

## Windows Port Follow-ups

- Implement a native Windows active-window / visible-window helper so capture privacy and app labeling work with real Windows metadata instead of graceful degradation.
- Implement Windows installed-app discovery and icon extraction so the dashboard blacklist UI can show real apps on Windows.
- Build and validate the Windows OCR helper against the exact `Microsoft.Windows.AI.Imaging.TextRecognizer` runtime/package combination on a Windows 11 machine.
- Add Windows `rg` bundle generation to `scripts/build-rg-bundle.sh` and package the resulting binaries for `x64` and `arm64`.
- Rename remaining TextEdit-specific identifiers, IPC names, and E2E helper names to platform-neutral terminology.
- Update user-facing microcopy and README/setup docs to describe macOS and Windows support accurately.
- Add Windows-specific E2E coverage for launch, capture, OCR extraction, heartbeat file open, and packaging smoke tests.
- Decide whether Windows should support login-at-startup hidden/background behavior differently from macOS and document the chosen UX.
- Verify `electron-updater` behavior for Windows NSIS builds end to end, including publish metadata and install/restart flow.
- Add a Windows icon asset and confirm installer, tray, and packaged app branding on Windows.

## Nice to Have

- Introduce a formal platform adapter layer for installed apps, OCR, window detection, and shell open behavior instead of the current incremental branching.
- Add capability reporting in the settings UI so unsupported platform features are clearly surfaced.
- Add helper build CI jobs for macOS and Windows native companion binaries.
