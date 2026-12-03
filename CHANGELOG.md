# Changelog

All notable changes to this project will be documented in this file.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [1.1.0] — 2026-05-15

### Added
- **3D model import** — Import GLTF, GLB, and OBJ models directly into the voxel canvas
- **OBJ + MTL support** — Full OBJ loading with MTL material parsing, per-material color extraction, and texture file selection
- **Blender-style voxelization** — Multi-directional surface sampling that accurately captures model geometry from all angles (not just +Z raycasting)
- **Per-mesh color preservation** — Models retain their original material colors through voxelization (trunk=brown, leaves=green, etc.)
- **Wireframe model preview** — Imported models display as wireframe in the 3D viewer before voxelization
- **Multi-format pipeline** — Two-step workflow: import model first, then voxelize separately with configurable resolution

### Fixed
- **Voxel grid alignment** — Corrected `Math.floor` shift in grid coordinate calculation, fixed bounding box return values
- **Triangle-box intersection** — Replaced flawed Separating Axis Theorem with robust AABB + vertex/edge intersection tests
- **Y-axis orientation** — Imported models now render upright (corrected coordinate system transform)
- **OBJ quad triangulation** — Triangle counter accounts for quads becoming 2 triangles, matching Three.js OBJLoader triangulation exactly

### Technical
- `src/utils/import/voxelize.ts` — Core voxelization with spatial hash, per-mesh triangle extraction, color sampling
- `src/utils/import/modelLoader.ts` — OBJ/GLTF/GLB loaders with MTL parsing, per-material mesh splitting, texture loading
- `src/hooks/useImportActions.ts` — Import/voxelize handlers with progress tracking, Y-axis flip, canvas centering
- `src/components/ModelImportDialog.tsx` — UI for model selection, MTL/texture file inputs, format detection
- `src/components/VoxelScene.tsx` — 3D viewer with wireframe preview, multi-mesh group traversal, camera auto-centering
- TypeScript compiles clean — 0 type errors

---

## [Unreleased]

---

## [1.2.0] — 2026-12-03

### Changed — brand
- **Adopted the PetRockStudios visual identity.** The UI was styled from Blender's palette
  (`#1d1d1d` greys, `#4a9eff` blue, 3px corners, system font). It now uses the studio tokens
  taken from the live site: ink purple `#1d0b33` surfaces, cream `#fff3d6` text, brand orange
  `#ff7a18` accent, brand slime `#7de22b` for success.
- **Bungee + Baloo 2** are now loaded — the same Google Fonts request petrockstudios.com uses.
  Bungee for the wordmark, Baloo 2 for all UI.
- **Added a wordmark and voxel-cube mark** (`src/components/Brand.tsx`, `public/wordmark.svg`)
  in place of the plain text "PIXVOX". The favicon and `theme-color` now match the brand.
- **Corners and type scale corrected**: 3/4px → 6/10/16px radius, base text 12px → 13px, and
  every 11px label raised to 12px.
- CSS custom properties renamed `--blender-*` → `--prs-*` (53 variable and 41 class sites).
- **App identifier** `com.pixvox` → `com.petrockstudios.pixvox` across Tauri, Android Gradle,
  the adb scripts and `.env.example`.

### Fixed
- **Canvas never resized.** `MultiCanvasView` created a `ResizeObserver` on a `containerRef`
  that was never attached to any element, so the observer effect returned on its first line
  and the canvas stayed at its initial 300×300 guess for the whole session — on desktop and
  mobile. It now observes the actual canvas wrapper, measures once synchronously, and fits the
  view to the panel (a 32×32 grid goes from 300px to 510px at 1440×900). The 20px per-pixel
  ceiling is raised to 48px so small grids fill the view instead of floating in it.

### Security
- **Removed the committed Android signing key.** `android-key.keystore` was tracked in a public
  repository while `scripts/sign-android.js` defaulted its password to a literal string, so
  anyone could sign an APK that Android would accept as PixVox. The key has been rotated and
  the new one lives outside the repo at `~/.prs-keys/pixvox.keystore`.
- **The signer no longer defaults a password.** It exits with an explanation unless
  `KEYSTORE_PASSWORD` is set, and refuses to run if the keystore is missing.
- **`.gitignore` now covers** `*.keystore`, `*.jks`, `*.p12` and the generated debris that had
  been committed.
- **CI gate** fails the build if any signing material or generated file is ever tracked again.

### Removed
- Untracked 2.5 MB of generated junk: `repomix-output.xml` (2.3 MB),
  `logcat-crash.txt`, `build-log.txt`, `tsconfig.tsbuildinfo`, and a stray `~` directory that
  had captured `~/.config/opencode/` — the studio's own agent config — into the repository.

### Added
- **GitHub Actions CI** (`.github/workflows/ci.yml`): typecheck, test and build on every push
  and PR, plus two guards that refuse tracked signing material and tracked generated files.
- `docs/AUDIT-2026-12-03.md` — the audit this release answers.

### Known gaps
- `src/components/Canvas2D.tsx` is unreferenced dead code (~700 lines); `MultiCanvasView`
  replaced it. Safe to delete in a follow-up.
- The production bundle is still one 976 KB chunk. Named Three.js imports and a manual chunk
  split are the next step.

---

## [1.0.2] — 2026-05-12

### Fixed
- **Brush preview** — Was offset by double the pan amount due to CSS transform + canvas coordinate double-application. Preview now correctly follows cursor at all times.
- **Brush centering** — Brush strokes were painting from cursor top-left instead of centered on cursor. All brushes now paint centered on the cursor position.

---

## [1.0.0] — 2026-05-11

### Added
- **9 brush tools** — point, line, eraser, circle, filled-circle, spray, blur, dither, bucket
- **Undo/Redo system** — batched drawing (one history entry per stroke), ref-based history state
- **WebGPU voxel physics engine** — Web Worker with double-buffered compute shaders for sand, fluid, stone, and rigid body simulation
- **Persistent 3D preview panel** — visible while drawing in 2D
- **Layer management** — add, duplicate, reorder, hide/show layers
- **Import image** — load external images onto the canvas
- **Download utilities** — shared `downloadBlob` / `downloadImage` for PNG export, GIF animation, and project save/load
- **Mobile UI** — native bottom tab bar layout, responsive canvas view
- **Tauri v2 integration** — native desktop and mobile app targets
- **Auto-save** — periodic canvas state persistence
- **Keyboard shortcuts** — standard edit and tool shortcuts

### Changed
- **App.tsx** — Split from 1,054 lines to 373 lines across 10 focused hooks in `src/hooks/`
- **Image exporter** — Extracted GIF encoder from 568-line monolith into separate `gifEncoder.ts` (190 → 240 split)
- **Brush system** — Refactored to pure `getChanges()` data generation pattern, no side effects
- **MultiCanvasView** — Batched pixel changes into single `setCanvasState` call per stroke

### Removed
- `ColorPickerPopover.tsx` — Dead code, zero imports
- `ControlsHelp.tsx` — Dead code, zero imports
- `useProjectActions.ts` — Split into smaller focused hooks

### Technical
- TypeScript compiles clean — 0 type errors
- All hooks follow single-responsibility: `useCanvasActions`, `useExportActions`, `useTimeline`, `useUndoRedo`, `useSaveActions`, `useImportActions`, `useMobileUI`, `useProjectState`, `useAutoSave`, `usePlayback`, `useKeyboard`

---

## [0.1.0] — Initial Release

- Initial project scaffold
- Basic 2D canvas drawing
- 3D voxel preview
- Project save/load
