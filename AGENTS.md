# Pixora project handoff

## Current state

Pixora is a local-first Manifest V3 image workspace for Chrome and Brave. **v1.0.0 Parts One and Two are implemented. Part Three is the next milestone.** The five parts are milestones within the same version. Product constraints include local processing, original-byte preservation, user-controlled site access and operation without accounts, a backend or runtime AI services.

Use the [development record](project%20development%20process.md) for completed work, measurements and the file inventory. Use the [README](README.md) for setup, installation and test commands. The [project description](project_description.md) contains the full product plan. Section 21 defines which features belong to each milestone.

## What works today

The toolbar opens a quick popup that can read a one-time summary of the active page, open the native side panel or launch the dashboard. The dashboard has 14 routes. Overview, Settings, the command palette, the tour, workspace activity and local statistics have working interactions. Themes and preferences persist across surfaces. Pixie has a full 3D dashboard scene and a lightweight companion for compact surfaces and reduced motion.

Discover, Original Hunt and Compare now operate on persisted scan sessions. The page bridge performs on-demand extraction and maintains live scans, picking and area selection in the source document. The popup starts scans, the panel shows current results and the dashboard can reopen older sessions. Gallery, Downloads, Vault, Collections, Studio, GIF Studio and Automations still have milestone previews.

## Where to make changes

| Concern | Starting point and contract |
| --- | --- |
| Browser operations | `wxt.config.ts` declares the MV3 permissions. `entrypoints/background.ts` checks the sender and dispatches workspace, diagnostic and scan requests. Request validation lives in `src/core/validation.ts`, with reply types and UI helpers in `src/core/messaging.ts`. |
| Page access | The worker injects the built `content-scripts/page.js` into the active tab. Edit `entrypoints/page.content.ts`. Its guarded listener also starts and stops document-bound scan jobs. Access comes from the toolbar gesture or an optional per-site grant. The build check enforces on-demand injection and optional host access. |
| Storage | `src/core/db.ts` owns the `pixora` database at schema version 3. Preference patches merge inside a transaction. Dexie live queries notify open surfaces. Extend the existing schema with a versioned migration when stored data changes. |
| UI and routes | `src/main.tsx` mounts the shared app. `src/ui/App.tsx` selects the surface and route. Compact behavior lives in `Compact.tsx`, preview layouts in `Workspaces.tsx`, and route metadata in `routes.ts`, all under `src/ui/`. Reuse the Spectrum styles and primitives. |
| Appearance and Pixie | `src/core/themes.ts` and `preferences.ts` supply palettes and defaults. `src/core/events.ts` prioritizes mascot poses and dispatches notifications. `src/graphics/Pixie.tsx` chooses the renderer and `Scene.tsx` owns the 3D rig. Keep the scene lazy and respect visibility, graphics and reduced-motion settings. |
| Offscreen work | The current `runtime.check` coalesces concurrent diagnostics, opens the local DOM parser when needed, and closes the offscreen document in a `finally` block. The parser entry point is `entrypoints/offscreen/main.ts`. |

## Run and verify

Use Node.js 22.12+ and npm with the versions in `package-lock.json`. Run `npm ci` on a fresh checkout. Use `npm run dev` for extension development or `npm run preview` for a standalone UI preview. The preview has a separate origin and database. Use the installed extension to test permissions, messaging and the native side panel.

1. Run `npm run check` for strict types, lint, foundation and discovery tests, and the production build.
2. Run `node scripts/verify-build.mjs` to check the generated manifest, entry points, icons and page bridge.
3. Run `npm run e2e` against the built extension. The README explains browser installation and the `PIXORA_BROWSER` and `PIXORA_TARGET` overrides. Tests use temporary profiles and a loopback fixture.
4. Use `npm run zip` when a packaged build is needed. Load `.output/chrome-mv3` as an unpacked extension, or extract `.output/pixora-1.0.0-chrome.zip`. WXT regenerates these outputs from source.

The Part Two release passed types, lint, 50 unit tests and installed-browser checks in Chrome and Brave. The development record includes scan timings, package verification and the test boundaries.

## Discovery and the next milestone

- Start in `src/discovery/worker.ts` for permission checks and browser lifecycle. Only extension pages start and control sessions. The worker binds scan reports to a tab and document ID. Network observation uses a temporary, read-only listener and optional grants.
- `page.ts` schedules bounded batches, observers, candidate checks and cleanup. `extract.ts`, `adapters.ts`, `metadata.ts` and `overlay.ts` own extraction, bundled site rules, file-header evidence and direct selection. Keep adapter rules local and treat embedded JSON strictly as data.
- `store.ts` commits results, sources and URL aliases in one Dexie transaction. Asset IDs identify groups within a scan and page. The variants store maps observed URLs to those groups. Actual variant evidence lives on the asset. Separate sessions can contain the same underlying file.
- `src/ui/ScanControls.tsx`, `Discovery.tsx` and `CompactScan.tsx` connect the browser surfaces. The standalone preview can display local state. Browser operations require the installed extension.
- `tests/discovery.test.ts` covers rules, quality and persistence. `tests/discovery-browser.mjs` exercises the production extension through a toolbar grant. `tests/granted-browser.mjs` exercises network and multi-page operations with a disposable copy granted access to a loopback fixture.
- Part Three covers download jobs, the advanced Gallery, cross-session deduplication, Vault and Collections. Use the source URL and verified metadata from Part Two as inputs. The current session gallery displays remote image references and keeps scan evidence locally.
