# PixVox

**Turn pixel art and 3D models into voxels — then export them to your engine.**

A browser-based voxel editor from [PetRockStudios](https://petrockstudios.com). Six synced
views, a live 3D preview, and export to GLTF, OBJ or an N64 C header. No install.

![PixVox](https://img.shields.io/badge/PixVox-1.2.0-ff7a18?style=for-the-badge)
[![CI](https://github.com/PetRockStudiosLLC/pixvox/actions/workflows/ci.yml/badge.svg)](https://github.com/PetRockStudiosLLC/pixvox/actions/workflows/ci.yml)
![License](https://img.shields.io/badge/license-BSL%201.1%20%E2%86%92%20MIT%202030-1d0b33?style=for-the-badge)

---

## What it does

- **Paint in six views** — Main, Front, Left, Right, Top, Bottom, all on the same voxel grid
- **Watch it in 3D** — persistent preview camera, Fast Draft while you paint and Final Bake
  when you export
- **Start from a model** — drop in a GLB, GLTF or OBJ and voxelize it at a chosen resolution.
  Material colours survive the trip
- **Ten brushes** — Point, Line, Fill, Eraser, Circle, Filled Circle, Spray, Pattern, Blur, Dither
- **Layers and frames** — a dope sheet timeline for animated voxel models
- **Export** — GLTF/GLB with vertex colours, OBJ + MTL, animated frame sequences, sprite sheets,
  GIF, and PNG
- **Works on a phone** — native bottom tab bar and touch painting, not a shrunken desktop UI

## Where it runs

| Surface | Status |
|---|---|
| Browser (desktop + mobile) | the primary target |
| Windows desktop | Tauri v2 shell, MSI + NSIS |
| Android | Tauri v2, sideloaded APK |

## Quick start

```bash
git clone https://github.com/PetRockStudiosLLC/pixvox.git
cd pixvox
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # typecheck + production bundle
npm test             # vitest
npm run lint         # eslint
npm run tauri:dev    # native desktop shell
```

To reach it from another device on your network (a phone, a tablet):

```bash
npm run dev -- --host 0.0.0.0
```

## Controls

| Input | Action |
|---|---|
| `1`–`6` | Switch view (Main, Front, Left, Right, Top, Bottom) |
| `Q` / `E` | Step down / up a layer |
| `Tab` | Toggle the 2D/3D focus |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| Left click / drag | Paint |
| Middle drag | Pan |
| Wheel | Zoom, centred on the cursor |
| Pinch / swipe (touch) | Zoom / change view |

## Export formats

**GLTF / GLB** is the recommended path — vertex colours are preserved and it opens in
Blender, Unity, Godot and Three.js. Two modes:

- **Fast Draft** — instant preview, no merge pass
- **Final Bake** — greedy-meshed and deduplicated, for shipping

**OBJ + MTL** for tools that only read the classic pair.

**N64 header** emits a libdragon-ready C header: greedy-meshed, vertex-coloured
(RGBA5551) triangles, `int16` positions **centred on the origin** so the model rotates
about itself, plus a triangle count and a budget warning. No draw call is generated —
libdragon's rdpq triangle API has changed shape across versions, so the header ships the
data and you use the call your version expects. See
[`docs/EXAMPLE-n64-export.h`](docs/EXAMPLE-n64-export.h) for real output.

## Architecture

```
src/
  components/     React UI — Canvas views, VoxelScene, Timeline, panels
  hooks/          10 focused hooks (project state, undo, timeline, playback, …)
  utils/
    brushes/      the ten brush implementations, one file each
    export/       gltf, obj, image, animation
    import/       modelLoader, voxelize
    greedyMesher  surface extraction
  types/          voxel + canvas types
src-tauri/        native shells (Windows, Android)
```

## Android builds

```bash
npx tauri android init
npx tauri android build
```

Signing keys are **never** stored in this repository. The signer reads
`KEYSTORE_PATH` (default `~/.prs-keys/pixvox.keystore`) and requires
`KEYSTORE_PASSWORD` in the environment; it fails loudly if either is missing. See
`scripts/sign-android.js`. To create a key:

```bash
keytool -genkeypair -v -keystore ~/.prs-keys/pixvox.keystore -alias pixvox \
  -keyalg RSA -keysize 2048 -validity 10000
```

## Contributing

Issues and pull requests are welcome. Every PR must pass `npm run build` and `npm test`;
CI enforces both, plus a gate that refuses any tracked keystore.

## License

PixVox Hybrid License — **BSL 1.1** for the initial period, converting to **MIT** on
**1 January 2030**. See [LICENSE](LICENSE).

---

Built in Rhode Island by [PetRockStudios](https://petrockstudios.com).
