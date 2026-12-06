# Pixora project handoff

## Current state

Pixora is a local-first Manifest V3 image workspace for Chrome and Brave. **v1.0.0 Part One is implemented and verified. Part Two is pending an explicit request from the user.** The five parts are milestones within the same version. Product constraints include local processing, original-byte preservation, user-controlled site access and operation without accounts, a backend or runtime AI services.

Use the [development record](project%20development%20process.md) for completed work, measurements and the file inventory. Use the [README](README.md) for setup, installation and test commands. The [project description](project_description.md) contains the full product plan. Section 21 defines which features belong to each milestone.

## What works today

The toolbar opens a quick popup that can read a one-time summary of the active page, open the native side panel or launch the dashboard. The dashboard has 14 routes. Overview, Settings, the command palette, the tour, workspace activity and local statistics have working interactions. Themes and preferences persist across surfaces. Pixie has a full 3D dashboard scene and a lightweight companion for compact surfaces and reduced motion.

The current content script returns a hostname, a truncated title and `document.images.length`. There is no scan-result or variant pipeline yet. The phase labels in `src/ui/routes.ts` identify the preview workspaces. History currently means preference and workspace activity. Statistics reads counts from the local database. Several stores are reserved for future milestones, so an empty asset or download table is expected.

## Where to make changes

| Concern | Starting point and contract |
| --- | --- |
| Browser operations | `wxt.config.ts` declares the MV3 permissions. `entrypoints/background.ts` checks the sender and dispatches `workspace.open`, `page.inspect` and `runtime.check`. Request validation lives in `src/core/validation.ts`, with reply types and UI helpers in `src/core/messaging.ts`. |
| Page access | The worker injects the built `content-scripts/page.js` into the active tab. Edit `entrypoints/page.content.ts`. Its guarded listener handles `page.summary`. Access comes from the toolbar gesture or an optional per-site grant. The build check enforces on-demand injection and optional host access. |
| Storage | `src/core/db.ts` owns the `pixora` database at schema version 2. Preference patches merge inside a transaction. Dexie live queries notify open surfaces. Extend the existing schema with a versioned migration when stored data changes. |
| UI and routes | `src/main.tsx` mounts the shared app. `src/ui/App.tsx` selects the surface and route. Compact behavior lives in `Compact.tsx`, preview layouts in `Workspaces.tsx`, and route metadata in `routes.ts`, all under `src/ui/`. Reuse the Spectrum styles and primitives. |
| Appearance and Pixie | `src/core/themes.ts` and `preferences.ts` supply palettes and defaults. `src/core/events.ts` prioritizes mascot poses and dispatches notifications. `src/graphics/Pixie.tsx` chooses the renderer and `Scene.tsx` owns the 3D rig. Keep the scene lazy and respect visibility, graphics and reduced-motion settings. |
| Offscreen work | The current `runtime.check` coalesces concurrent diagnostics, opens the local DOM parser when needed, and closes the offscreen document in a `finally` block. The parser entry point is `entrypoints/offscreen/main.ts`. |

## Run and verify

Use Node.js 22.12+ and npm with the versions in `package-lock.json`. Run `npm ci` on a fresh checkout. Use `npm run dev` for extension development or `npm run preview` for a standalone UI preview. The preview has a separate origin and database. Use the installed extension to test permissions, messaging and the native side panel.

1. Run `npm run check` for strict types, lint, foundation tests and the production build.
2. Run `node scripts/verify-build.mjs` to check the generated manifest, entry points, icons and page bridge.
3. Run `npm run e2e` against the built extension. The README explains browser installation and the `PIXORA_BROWSER` and `PIXORA_TARGET` overrides. Tests use temporary profiles and a loopback fixture.
4. Use `npm run zip` when a packaged build is needed. Load `.output/chrome-mv3` as an unpacked extension, or extract `.output/pixora-1.0.0-chrome.zip`. WXT regenerates these outputs from source.

The recorded Part One baseline passed types, lint, nine foundation tests and installed-browser checks in both Chrome and Brave. The development record contains the measured popup timings and the test boundaries.

## When the user starts Part Two

Read **Part 2 — Universal Discovery Engine & Original Quality Recovery** and its completion criteria in Section 21 of the roadmap. The first implementation boundary is the existing page bridge, followed by the validated worker messages, scan-session and asset stores, and the Discover and Original Hunt views. The roadmap calls for HTML, CSS, metadata, dynamic and permitted network sources, source provenance, verified variants, scan modes, adapters and a website overlay. Use the existing two-image fixture as a starting point for exercising the discovery-to-UI flow. The user’s next request sets the scope for that work.
