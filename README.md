# Pixora

Every pixel. Original quality.

Pixora is a local-first Manifest V3 extension for Chrome and Brave. This build implements **Parts One and Two of v1.0.0**. Discover collects image sources into local scan sessions. Original Hunt checks candidate dimensions and source evidence, and Compare opens related variants side by side or under a slider.

## Project handoff

- [Development record](project%20development%20process.md) — implemented features, changes made during testing, verification results and file paths.
- [New-chat handoff](AGENTS.md) — current capabilities, integration points, build commands and the next milestone.
- [Full project roadmap](project_description.md) — product requirements and acceptance criteria for all five milestones.

## Install the extension

1. Build with `npm ci` and `npm run build`, or use the provided unpacked build in `.output/chrome-mv3`.
2. Open `chrome://extensions` in Chrome or `brave://extensions` in Brave and enable **Developer mode**.
3. Choose **Load unpacked** and select the `.output/chrome-mv3` directory containing `manifest.json`. For a ZIP distribution, extract the ZIP and select its extracted directory.
4. Pin Pixora from the extensions menu. Installation opens the optional workspace tour. The toolbar button opens quick access, including the side panel and dashboard.

On an ordinary HTTP or HTTPS page, click the toolbar icon and select **Read page summary** to see the domain, page title and number of HTML image elements. This performs one read in the active tab and retains no page contents.

## Discover images

1. Open a webpage and click the Pixora toolbar icon. Choose **Quick Scan** and **Start scan**. Open the side panel to watch the session gallery as results arrive.
2. Use **Deep Scan** for CSS, metadata, manifests, accessible frames and open shadow roots. **Original Hunt** checks responsive, linked and supported CDN candidates. Open a result to inspect its page, evidence, dimensions and available file details.
3. Open **Compare** and choose a saved session to compare two variants. Switch to the overlay slider or use synchronized zoom. The recommendation uses decoded dimensions and, by default, evidence of the original source and preserved image properties.
4. Use **Pick Mode** to select individual images or **Area Scan** to drag a selection rectangle. The image context menu also offers **Find original with Pixora**. **Live Scan**, **Gallery Scan**, **Auto Scroll Scan** and **Continuous Session** cover changing pages and galleries. Continuous sessions follow a selected tab on the same origin.
5. In **Discover**, use **List open tabs** to choose another tab or several for **Multi-Tab Scan**. **Link Scan** opens an approved page in a temporary tab. **Network Scan** requests observation and site access, then records matching image responses for its selected tab. **Stop scan** ends collection and keeps the results on this device.

Scan settings control duration, image limits, scroll steps and delay, floating actions, original-source preference and bundled adapters. Verification depends on what each page and image host makes accessible. Pixora displays unavailable candidates and keeps their source evidence. Same-origin files up to 8 MiB can also provide a SHA-256 fingerprint and format-specific header details.

## Personalize the workspace

- **Settings → Appearance** offers twenty palettes, a live custom theme editor, local presets and versioned JSON import and export. Preset imports receive a unique name on collision. Density, fonts, text scale and grid spacing apply across surfaces.
- **Settings → Pixie** controls ten skins, eye color, material, antenna, size and rendering mode. Click Pixie to greet, double-click to play or drag the 3D scene to rotate it.
- **Settings → Graphics** offers six rendering profiles. Automatic adjusts resolution to measured frame rate. Eco uses the lightweight companion. Small surfaces always use the lightweight version. The 3D engine loads on demand and releases its scene when hidden.
- **Settings → Accessibility** controls contrast, motion, animation intensity and the command shortcut. System reduced motion is respected. Press **Ctrl/⌘ + K** to find a workspace and **Ctrl/⌘ + B** to toggle navigation. Use the arrow keys and Enter in the command palette. Escape dismisses a dialog.
- **Settings → Storage & privacy** shows local usage, site permission management, activity cleanup, an on-demand service worker and offscreen parser diagnostic, and the replayable tour.

## Development

Use Node.js 22.12 or newer and npm. Exact dependency resolutions are in `package-lock.json`.

| Command           | Purpose                                                                 |
| ----------------- | ----------------------------------------------------------------------- |
| `npm ci`          | Install locked dependencies                                             |
| `npm run dev`     | Start WXT’s extension development session                               |
| `npm run preview` | Open the dashboard as a local web preview through the printed URL       |
| `npm run check`   | Type check, lint, test and build                                        |
| `npm run e2e`     | Exercise the installed production build in a disposable browser profile |
| `npm run zip`     | Produce an installable extension ZIP under `.output`                    |
| `npm run format`  | Format the source                                                       |

The web preview also accepts `?surface=popup` and `?surface=sidepanel`. Browser integration is available in the installed extension. The preview has its own origin and local database.

For browser tests, build first and run `npx playwright install chromium`, or set `PIXORA_BROWSER` to the path of a Chrome or Brave executable. Set `PIXORA_TARGET` to `chrome` when testing branded Chrome or `brave` for Brave. The suite uses a temporary profile, a loopback fixture and local test artifacts. It covers installation, the onboarding flow, workspace navigation, WebGL and its fallback, theme persistence and import/export, the messaging bridge, the real side panel and narrow layouts. Tests print five popup navigation-to-UI-mount timings. This measurement excludes browser toolbar dispatch.

For changes, branch from `main`, run `npm run check` and the relevant browser tests, then review the diff before merging. Generated builds, dependencies and local test artifacts are ignored by Git. CI runs the build and browser tests on pull requests.

## Part Two verification

The packaged extension passed strict TypeScript, lint, 50 unit tests and installed-extension tests in Chrome and Brave. The browser suites exercised twelve scan modes, progressive Original Hunt results, a broken candidate, variant comparison, interrupted and stopped sessions, network isolation and temporary tab cleanup. The release ZIP contains 35 files that match the unpacked build byte for byte. The [development record](project%20development%20process.md) includes fixture timings and coverage limits.

## Part One verification baseline

The packaged Part One build passed strict TypeScript checking, ESLint, nine foundation tests and the installed-extension suite in Chrome and Brave on Windows. The browser tests use isolated profiles and software WebGL. They exercised a real toolbar grant, a two-image local fixture, native side-panel opening, context loss and recovery, cross-surface theme updates, a 290 px side panel and a 375 px dashboard.

| Popup navigation to interactive UI mount | Median | Observed range |
| ---------------------------------------- | -----: | -------------: |
| Chrome, five samples                     | 221 ms |    82–2,218 ms |
| Brave, five samples                      | 246 ms |      65–592 ms |

These samples include initial navigation and repeated loads within each test profile. Browser toolbar dispatch and physical GPU frame rates were outside the timing measurement. The initial UI script is 225 kB uncompressed. The 3D renderer loads separately when a visible surface needs it.

## Architecture

| Location        | Responsibility                                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `entrypoints/`  | WXT entry points for the popup, side panel, dashboard, options, service worker, runtime-injected page bridge and offscreen document |
| `src/core/`     | Versioned database, transactional preferences, validated extension messages, theme files and prioritized mascot events              |
| `src/discovery/` | Page extraction, session orchestration, observation, platform rules, image verification and persistent evidence |
| `src/ui/`       | Shared React surfaces, responsive layout, keyboard navigation, local activity and Spectrum components                               |
| `src/graphics/` | Lazy React Three Fiber scene, procedural character rig, lighting, floating image frames, particles and CSS fallback                 |
| `tests/`        | Unit, migration, concurrency and installed-browser integration tests                                                                |

The service worker validates the sender and request before browser operations. The page bridge is installed on demand. Host access is optional and origin-specific. Diagnostics create an offscreen document for local DOM parsing and close it on completion. IndexedDB transactions preserve simultaneous writes from different surfaces. A live query propagates committed changes across open pages. The activity log retains the latest 100 entries.

## Artwork

The Vesper landscape is bundled as `public/art/vesper.webp` with a small texture variant for the floating frames. The built-in ImageGen tool generated the source artwork using the following prompt.

> Use case: stylized-concept. A wide 3:1 panoramic landscape artwork for the background of a creative desktop workspace. Depict an atmospheric alien alpine valley at blue hour, rugged lilac and plum faceted ridges with beautiful rim-lit lavender and soft peach snow crests in the lower right, misty pale periwinkle valley receding across the center, still indigo lake, foreground dark rock silhouette, a few pinprick stars, and a tiny pale moon in the upper right. Editorial sci-fi matte painting, elegant wide negative space on the left in very dark midnight indigo, top 60 percent open sky; fine film grain, inviting and luminous, premium art direction. Naturalistic terrain. No robots, people, typography, logos, grids, UI or borders.

Pixie, the aperture mark, card illustrations and theme previews are project-authored. The extension renders them locally. Bundled library and font license texts are included in `public/THIRD-PARTY-NOTICES.txt`.
