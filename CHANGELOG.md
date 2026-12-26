# Changelog

## Unreleased

### Runtime and Platform Flow

- [src/main.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/main.js): replaced the macOS-only startup gate with a `macOS || Windows` runtime check.
- [src/main.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/main.js): enabled recording initialization, tray creation, login-item handling, and window-close background behavior for Windows in addition to macOS.
- [src/launch-intent.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/launch-intent.js): changed the settings-window auto-open logic so Windows launch behavior matches the supported desktop platforms.
- [src/platform/index.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/platform/index.js): added shared platform helpers for OS checks, display labels, and heartbeat open-mode labeling.

### OCR and Capture

- [src/screen-stills/stills-markdown-extractor.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/screen-stills/stills-markdown-extractor.js): split the still-markdown extractor into platform-specific providers.
- [src/screen-stills/stills-markdown-extractor.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/screen-stills/stills-markdown-extractor.js): kept Apple Vision as the macOS path and added a Windows extractor returning `windows_ai_text_recognizer`.
- [src/ocr/windows-ai-ocr.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/ocr/windows-ai-ocr.js): added Windows OCR helper resolution, stdio execution, JSON parsing, and Familiar markdown generation.
- [scripts/windows-ai-ocr-helper/Familiar.WindowsAiOcrHelper.csproj](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/scripts/windows-ai-ocr-helper/Familiar.WindowsAiOcrHelper.csproj): added a Windows App SDK helper project targeting `net8.0-windows10.0.26100.0`.
- [scripts/windows-ai-ocr-helper/Program.cs](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/scripts/windows-ai-ocr-helper/Program.cs): added the initial native helper entrypoint that loads an image, calls the Windows AI text recognizer, and emits JSON.
- [src/screen-stills/recorder.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/screen-stills/recorder.js): changed capture behavior so a window-detection failure now degrades to “capture without app context” instead of aborting the still.

### Shell Open, Permissions, and Updates

- [src/utils/open-in-textedit.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/utils/open-in-textedit.js): generalized file opening so macOS uses `open -a TextEdit`, Windows uses `cmd /c start`, and Linux uses `xdg-open`.
- [src/utils/open-text-in-textedit.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/utils/open-text-in-textedit.js): updated the helper text/file-open flow to use the new platform-neutral behavior.
- [src/heartbeats/open-run-target.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/heartbeats/open-run-target.js): switched heartbeat output open mode from a hardcoded `textedit` value to a platform-derived mode label.
- [src/heartbeats/failure-details.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/heartbeats/failure-details.js): updated failure-detail open behavior and logging to refer to the default editor instead of TextEdit specifically.
- [src/screen-capture/permissions.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/screen-capture/permissions.js): changed Windows permission status from `unavailable` to a usable granted state and adjusted settings messaging accordingly.
- [src/updates/index.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/updates/index.js): enabled updater support on Windows packaged builds instead of Darwin-only.
- [src/security/rg-redaction.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/src/security/rg-redaction.js): added Windows `rg` binary naming support and an extra local-dev lookup path.

### Build, Packaging, and Tests

- [package.json](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/package.json): updated the app description to reflect macOS and Windows support.
- [package.json](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/package.json): added `build:windows-ai-ocr-helper`, `prepare:runtime`, `pre-dist:win`, and `dist:win`.
- [package.json](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/package.json): moved helper packaging resources to platform-specific `mac.extraResources` and `win.extraResources`.
- [package.json](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/package.json): switched `prestart`, `predev`, and `test:e2e` to the new runtime-preparation entrypoint.
- [scripts/prepare-runtime.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/scripts/prepare-runtime.js): added a platform-aware build-prep script for dashboard assets and native helpers.
- [scripts/dev.js](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/scripts/dev.js): replaced the shell-specific watch command with a Node launcher that works cross-platform.
- [scripts/build-windows-ai-ocr-helper.ps1](/mnt/c/Users/harsh/Documents/building_cursor_2026_02_06/ai_rewind/familiar/scripts/build-windows-ai-ocr-helper.ps1): added the Windows helper publish/copy script.
- Updated tests across `test/` to cover Windows OCR selection, Windows file opening, Windows permission behavior, Windows packaging scripts, and the new platform-aware heartbeat open modes.

### Reconciliation into main

- Merged the `windows-ocr-helper` branch into `main` on top of the platform capability registry, Windows v1 scope gate, and Windows packaging targets.
- [src/platform/capabilities.js](src/platform/capabilities.js): extended the capability registry so Windows reports support for app runtime, screen capture, screen recording permission, tray, login items, and window close-to-tray; startup and capture gating now runs through the registry instead of the separate `supportsTrayRuntime` checks.
- [src/screen-capture/permissions.js](src/screen-capture/permissions.js): Windows permission requests auto-grant through the capability gate while the status probe stays `unavailable` because Windows has no system screen-recording permission state.
- [package.json](package.json): combined the multi-architecture Windows dist scripts with the Windows OCR helper build step, and merged the NSIS/portable `win` build config with the OCR helper `extraResources`.
- Untracked the regenerable Windows OCR helper build output (`scripts/windows-ai-ocr-helper/obj/`, `scripts/bin/`) and extended `.gitignore` so it stays out of the repository; `npm run build:windows-ai-ocr-helper` regenerates the helper.
- [test/stills-markdown-extractor-type-default.test.js](test/stills-markdown-extractor-type-default.test.js): pinned the default-extractor test to an explicit `darwin` platform so the suite passes on any host OS.

### Known Gaps

- Windows OCR helper compilation/runtime has not yet been validated on a Windows 11 machine.
- Windows active-window detection and installed-app enumeration still need native implementations.
- Some TextEdit-specific naming remains in internal APIs, tests, and E2E helpers.
