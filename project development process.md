# Pixora development record

## v1.0.0 Part One — Foundation, interface and Pixie

**Status: implemented, packaged and tested in Chrome and Brave.** This is the first of five internal milestones for v1.0.0. The original scope and acceptance criteria are in the [project roadmap](project_description.md).

### What Part One added

| Roadmap area | Delivered behavior |
| --- | --- |
| 1.1 · Project foundation | WXT and Manifest V3 with React, strict TypeScript, Tailwind CSS, an npm lockfile, development and production builds, ZIP packaging, ESLint, Prettier, Vitest, Playwright and a GitHub Actions workflow. |
| 1.2 · Extension architecture | A background service worker, on-demand content script, popup, native side panel, dashboard, options page and diagnostic offscreen document. A toolbar grant lets **Read page summary** return the active HTTP(S) page’s hostname, title and HTML image-element count. Settings can grant or revoke access to an individual site. |
| 1.2 · Local state | A versioned Dexie/IndexedDB schema, a v1-to-v2 migration, validated messages and preferences, transactional writes, cross-surface preference updates, storage estimates, local notifications and a clearable 100-entry activity history. |
| 1.3 · Spectrum design system | A custom aperture mark and toolbar icons, bundled typography and landscape art, shared color and motion tokens, glass surfaces, focus states, responsive controls, dialogs, notifications, loading indicators and empty states. |
| 1.4 · Application shell | Fourteen navigable dashboard views, a collapsible sidebar, mobile navigation and a searchable command palette. Overview shows workspace shortcuts, themes, activity and local counts. History displays workspace changes and Statistics reads database totals. |
| 1.5 · Dimensions graphics | A lazy-loaded Three.js and React Three Fiber scene with lighting, floating image frames, camera movement, particles and orbital rings. Six graphics profiles control rendering cost. Visibility and motion settings govern when the 3D scene runs. |
| 1.6 · Pixie | An original procedural 3D character with articulated head and hands, expressive eyes, blinking, idle motion and prioritized reactions. Hover, click, double-click and drag interact with the character. Ten skins, material, eye color, antenna, size, visibility and a lightweight 2D rendering are configurable. |
| 1.7 · Personalization | Twenty themes with previews, editable custom presets, versioned JSON import/export and appearance reset. Accent colors, surfaces, text, borders, glow, typography, spacing and density persist across extension surfaces. |
| 1.8 · Onboarding and accessibility | A skippable, replayable seven-step tour with an interactive image comparison and preference selection. The UI supports keyboard navigation, configurable command shortcut, accessible dialogs, scalable text, high contrast and system reduced motion. |

Page summaries count elements. Collecting image URLs, identifying variants and verifying original quality belong to Part Two. In the Part One build, Discover, Original Hunt and Compare showed milestone previews. Gallery, Downloads, Vault and Collections are Part Three shells. Studio and GIF Studio are Part Four shells. Automations is a Part Five shell.

### What changed during testing

- Moved the dashboard home, database and validation code off the initial popup rendering path. The initial UI script went from approximately 386 kB to 225 kB uncompressed. The popup and side panel use the lightweight Pixie.
- Kept host access optional in the generated manifest and made the build verifier check for accidental host grants or automatic content-script injection.
- Fixed the 3D fallback so a working WebGL canvas renders the character. Context loss switches to the lightweight companion and exposes a retry action. Opening a dialog or hiding a scene pauses the covered 3D view.
- Made the side panel open directly from the button gesture. The page summary clears when the active page changes, and a late response from the previous page is discarded.

### Verification at milestone completion

Strict TypeScript checking, ESLint and all nine foundation tests passed. The installed-extension suite passed in isolated Chrome and Brave profiles on Windows. It exercised onboarding, all dashboard routes, keyboard navigation, theme round-trips and cross-surface persistence, toolbar access on a two-image fixture, native side-panel opening, offscreen cleanup, WebGL recovery and narrow layouts. The standalone dashboard, Settings and compact web preview were also checked. All 30 files in the final ZIP matched the unpacked build byte for byte.

| Popup navigation to UI mount | Samples | Median | Range |
| --- | ---: | ---: | ---: |
| Chrome | 5 | 221 ms | 82–2,218 ms |
| Brave | 5 | 246 ms | 65–592 ms |

The measurements covered initial navigation and repeated loads in the test profiles. Toolbar dispatch and physical GPU frame rates were outside the measurement.

### Files created or updated

Paths are relative to the project root. This snapshot covers the maintained implementation and handoff files, packaged build and saved browser screenshots. The supplied roadmap predates implementation. Dependencies and transient tool caches are excluded.

#### Project files

```text
.github/workflows/check.yml
.gitignore
.prettierignore
.prettierrc.json
AGENTS.md
README.md
entrypoints/background.ts
entrypoints/dashboard/index.html
entrypoints/offscreen/index.html
entrypoints/offscreen/main.ts
entrypoints/options/index.html
entrypoints/page.content.ts
entrypoints/popup/index.html
entrypoints/sidepanel/index.html
eslint.config.mjs
index.html
package-lock.json
package.json
project development process.md
public/THIRD-PARTY-NOTICES.txt
public/art/vesper-tile.webp
public/art/vesper.webp
public/icons/128.png
public/icons/16.png
public/icons/32.png
public/icons/48.png
scripts/icons.py
scripts/notices.mjs
scripts/verify-build.mjs
src/core/db.ts
src/core/events.ts
src/core/messaging.ts
src/core/preferences.ts
src/core/themes.ts
src/core/validation.ts
src/graphics/Pixie.tsx
src/graphics/Scene.tsx
src/main.tsx
src/ui/App.tsx
src/ui/Compact.tsx
src/ui/Home.tsx
src/ui/Palette.tsx
src/ui/Tour.tsx
src/ui/Workspaces.tsx
src/ui/hooks.ts
src/ui/primitives.tsx
src/ui/routes.ts
src/ui/settings.tsx
src/ui/spectrum.css
src/ui/useMedia.ts
tests/browser.mjs
tests/foundation.test.ts
tsconfig.json
vite.preview.ts
vitest.config.ts
wxt.config.ts
```

#### Packaged build

```text
.output/chrome-mv3/THIRD-PARTY-NOTICES.txt
.output/chrome-mv3/art/vesper-tile.webp
.output/chrome-mv3/art/vesper.webp
.output/chrome-mv3/assets/main-DVjygh06.css
.output/chrome-mv3/assets/space-grotesk-latin-wght-normal-BmihWDuX.woff2
.output/chrome-mv3/background.js
.output/chrome-mv3/chunks/Home-DWnoH5lp.js
.output/chrome-mv3/chunks/Palette-BkX6QbPL.js
.output/chrome-mv3/chunks/Scene-C3bCjWdj.js
.output/chrome-mv3/chunks/Tour-Bmuz5QWM.js
.output/chrome-mv3/chunks/Workspaces-CBN0H2zN.js
.output/chrome-mv3/chunks/_virtual_wxt-html-plugins-DPbbfBKe.js
.output/chrome-mv3/chunks/check-CpJlP9HM.js
.output/chrome-mv3/chunks/db-BLLFAXX_.js
.output/chrome-mv3/chunks/main-BacJL1-0.js
.output/chrome-mv3/chunks/offscreen-EBtgoeyk.js
.output/chrome-mv3/chunks/orbit-CfhjbKJK.js
.output/chrome-mv3/chunks/paintbrush-v0cAsR2w.js
.output/chrome-mv3/chunks/settings-BIrw352Y.js
.output/chrome-mv3/content-scripts/page.js
.output/chrome-mv3/dashboard.html
.output/chrome-mv3/icons/128.png
.output/chrome-mv3/icons/16.png
.output/chrome-mv3/icons/32.png
.output/chrome-mv3/icons/48.png
.output/chrome-mv3/manifest.json
.output/chrome-mv3/offscreen.html
.output/chrome-mv3/options.html
.output/chrome-mv3/popup.html
.output/chrome-mv3/sidepanel.html
.output/pixora-1.0.0-chrome.zip
```

#### Browser screenshots

```text
artifacts/brave/narrow.png
artifacts/brave/overview.png
artifacts/brave/popup.png
artifacts/brave/sidepanel.png
artifacts/chrome-testing/overview-loading.png
artifacts/chrome-testing/overview.png
artifacts/chrome-testing/popup.png
artifacts/chrome-testing/sidepanel.png
artifacts/chrome/narrow.png
artifacts/chrome/overview.png
artifacts/chrome/popup.png
artifacts/chrome/sidepanel.png
```

## v1.0.0 Part Two — Universal Discovery Engine and Original Quality Recovery

### Implemented

| Milestone area | Delivered behavior |
| --- | --- |
| HTML and responsive images | Collects images, picture sources, srcsets, linked files, lazy attributes and hidden elements. The scanner traverses open shadow trees and, in deep modes, same-origin frame documents. Results retain their source page. |
| CSS and metadata | Reads computed image properties, pseudo-elements, accessible stylesheet rules, image sets, icons, image preloads, same-origin manifests, Open Graph, JSON-LD and embedded JSON image references. |
| Dynamic sessions | Observes changing pages in batches, follows SPA navigation, accepts late-arriving images and lets the user end collection. Continuous Session follows full navigation within the approved origin. |
| Network observation | Combines resource timings with successful image responses on approved sites in the selected tab. Results include available MIME, size, status and frame evidence. Finishing the session removes the listener. |
| Original quality | Groups declared, responsive, linked and supported CDN candidates. Original Hunt checks actual image dimensions and ranks decoded results. Optional original-source preference accounts for evidence, animation, transparency and metadata. Bounded same-origin reads can supply header facts and a SHA-256 fingerprint. |
| Scan modes | Quick, Deep, Original Hunt, Live, Network, Pick, Area, Auto Scroll, Gallery, Multi-Tab, Link and Continuous Session. Auto Scroll supports pause, resume and scroll-position restoration. Link Scan uses a temporary tab. |
| Platform adapters | Bundled host and gallery rules cover search, stock photography, social, creative, GIF, e-commerce, photography, wallpaper and design sites. Users can disable individual platform rules or use universal extraction. Signed and unrecognized URL transformations are preserved. |
| Website overlay | An isolated floating toolbar shows image dimensions, outlines selected images, collects individual picks and checks originals. Drag selection collects an area. Escape finishes the session. An image context-menu action starts an Original Hunt. |
| Browser workspaces | The popup and native side panel start scans. Discover shows sessions, counters and filterable image cards. The source inspector shows evidence per candidate. Compare offers side-by-side inspection, a slider and synchronized zoom. |
| Storage and access | IndexedDB v3 adds session and asset indexes. One transaction reconciles groups and source aliases, with tab and document validation on incoming reports. Host access, tab listing and network observation are requested as needed. |

The scan gallery stores references and verification evidence on this device. Remote previews depend on continued access to the source. The download queue, managed Gallery and Vault belong to Part Three.

### Performance and verification

The page bridge yields during long DOM walks, batches result messages and coalesces mutation records. Original Hunt publishes candidates before verification finishes. Up to four candidate checks run together, repeat URLs share their verification result and each batch commits related asset and alias changes in one database transaction.

The automated checks cover type safety, linting and 50 tests across the foundation, platform rules, public CDN transformations, checked and unavailable candidates, metadata parsing, concurrent writes and database migration. Browser fixtures exercise the production scripts against local pages. A second installation supplies a loopback-only host grant for network observation, tab isolation and temporary link-tab cleanup.

The final packaged build passed the installed-extension suites in Chrome and Brave on Windows. Both browsers displayed an unverified candidate while its original was held open, then displayed decoded dimensions after release. The fixture yielded ten images with twelve source variants, including one deliberately unavailable URL. The ZIP contains 35 files and is 585,536 bytes. Each file matched the unpacked build byte for byte.

| Installed browser | Quick Scan | Deep Scan | First Original Hunt results | Original Hunt complete |
| --- | ---: | ---: | ---: | ---: |
| Chrome | 992 ms | 2,430 ms | 2,470 ms | 5,072 ms |
| Brave | 610 ms | 1,497 ms | 2,482 ms | 5,029 ms |

Each value is one local integration run, measured from the extension request until the test observed the database commit. The measurement includes browser messaging and polling. The Original Hunt fixture deliberately held one response open to verify progressive rendering. Live platform compatibility and remote image-host latency vary by site.

### Files created or updated

```text
.output/pixora-1.0.0-chrome.zip
AGENTS.md
artifacts/brave/compare.png
artifacts/brave/original-hunt.png
artifacts/chrome/compare.png
artifacts/chrome/original-hunt.png
entrypoints/background.ts
entrypoints/page.content.ts
package.json
project development process.md
project_description.md
README.md
src/core/db.ts
src/core/events.ts
src/core/messaging.ts
src/core/validation.ts
src/discovery/adapters.ts
src/discovery/contracts.ts
src/discovery/extract.ts
src/discovery/metadata.ts
src/discovery/model.ts
src/discovery/overlay.ts
src/discovery/page.ts
src/discovery/store.ts
src/discovery/worker.ts
src/ui/App.tsx
src/ui/Compact.tsx
src/ui/CompactScan.tsx
src/ui/discovery.css
src/ui/Discovery.tsx
src/ui/routes.ts
src/ui/ScanControls.tsx
src/ui/Tour.tsx
src/ui/Workspaces.tsx
tests/browser.mjs
tests/discovery-browser.mjs
tests/discovery.test.ts
tests/granted-browser.mjs
wxt.config.ts
```
