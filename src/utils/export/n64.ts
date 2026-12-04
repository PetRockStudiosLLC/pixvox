import { CanvasState } from "../../types/voxel";
import { SpatialHash } from "../spatialHash";
import { greedyMesh } from "../greedyMesher";

/**
 * N64 export — emit a voxel model as a libdragon-ready C header.
 *
 * This is the export that makes PixVox more than a voxel editor: a model painted or
 * voxelized here drops straight into a libdragon project as vertex-coloured triangles,
 * with no intermediate tool.
 *
 * Deliberate design decisions:
 *
 *  - Greedy meshing, not one box per voxel. A 32x32x32 solid model is 32,768 boxes
 *    (393,216 triangles) naive; greedy meshing collapses each coplanar same-colour run
 *    into one quad, which is the difference between "cannot run on the hardware" and
 *    "runs at 60fps".
 *
 *  - Vertex colours in RGBA5551, not textures. The N64 RDP has 4 KB of TMEM; a
 *    per-voxel texture atlas is not viable, and shaded vertices are how libdragon's
 *    rdpq expects this.
 *
 *  - Vertices are int16 model units, CENTERED on the origin. Centering matters: a model
 *    anchored at its corner rotates around the world origin and sweeps a huge arc. This
 *    is the single most common trap when hand-writing this export.
 *
 *  - No generated draw call. libdragon's rdpq triangle API has changed shape across
 *    versions, and emitting a call for one version would be confidently wrong on
 *    another. The header ships the data and the layout; the call is yours.
 */

export interface N64ExportOptions {
  /** Base C identifier. Defaults to "pixvox_model". */
  name?: string;
  /**
   * Triangle budget. Software and hardware both choke past a few thousand at 60fps.
   * Exceeding it does not fail the export — it is reported so the caller can warn.
   */
  maxTris?: number;
  /** Include the explanatory banner. Turn off for a minimal header. */
  banner?: boolean;
}

export interface N64ExportResult {
  content: string;
  filename: string;
  mimeType: string;
  vertexCount: number;
  triangleCount: number;
  quadCount: number;
  overBudget: boolean;
  maxTris: number;
}

/** Sanitise a string into a legal C identifier. */
function toCIdent(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/^(\d)/, "_$1");
  return cleaned || "pixvox_model";
}

/** Parse "#rrggbb" or "#rrggbbaa" into 8-bit channels. */
function parseColor(color: string): { r: number; g: number; b: number; a: number } {
  const hex = color.startsWith("#") ? color.slice(1) : color;
  const r = parseInt(hex.slice(0, 2), 16) || 0;
  const g = parseInt(hex.slice(2, 4), 16) || 0;
  const b = parseInt(hex.slice(4, 6), 16) || 0;
  // PixVox stores "00" alpha as fully transparent and omits alpha otherwise.
  const a = hex.length >= 8 ? (parseInt(hex.slice(6, 8), 16) || 0) : 255;
  return { r, g, b, a };
}

/**
 * Pack to N64 RGBA5551: R5 G5 B5 A1, with A=1 meaning opaque.
 * Layout: (R5 << 11) | (G5 << 6) | (B5 << 1) | A1
 */
export function packRGBA5551(r: number, g: number, b: number, a: number): number {
  const r5 = (r >> 3) & 0x1f;
  const g5 = (g >> 3) & 0x1f;
  const b5 = (b >> 3) & 0x1f;
  const a1 = a >= 128 ? 1 : 0;
  return ((r5 << 11) | (g5 << 6) | (b5 << 1) | a1) >>> 0;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export function exportN64Header(
  canvasState: CanvasState,
  options: N64ExportOptions = {}
): N64ExportResult {
  const name = toCIdent(options.name ?? "pixvox_model");
  const maxTris = options.maxTris ?? 2000;
  const { width, height, layers, pixels } = canvasState;

  // Rebuild the spatial hash the mesher expects. Transparent voxels are skipped so they
  // do not generate faces.
  const hash = new SpatialHash();
  pixels.forEach((color, key) => {
    const [x, y, z] = key.split(",").map(Number);
    if (!(x >= 0 && x < width && y >= 0 && y < height && z >= 0 && z < layers)) return;
    const { a } = parseColor(color);
    if (a === 0) return;
    hash.set(x, y, z, color);
  });

  const empty: N64ExportResult = {
    content: "",
    filename: "",
    mimeType: "",
    vertexCount: 0,
    triangleCount: 0,
    quadCount: 0,
    overBudget: false,
    maxTris,
  };
  if (hash.size === 0) return empty;

  const faces = greedyMesh(hash, width, height, layers);
  if (faces.length === 0) return empty;

  // Quad corners, following the same convention as meshBuilder.ts so the N64 output
  // matches the GLTF preview exactly.
  const quads: { v: Vec3[]; color: string }[] = [];
  for (const face of faces) {
    const { x, y, z, width: fw, height: fh, direction, color } = face;
    let v: Vec3[];
    if (direction[0] !== 0) {
      const px = x + (direction[0] > 0 ? 1 : 0);
      v = [
        { x: px, y, z },
        { x: px, y, z: z + fw },
        { x: px, y: y + fh, z: z + fw },
        { x: px, y: y + fh, z },
      ];
    } else if (direction[1] !== 0) {
      const py = y + (direction[1] > 0 ? 1 : 0);
      v = [
        { x, y: py, z },
        { x: x + fw, y: py, z },
        { x: x + fw, y: py, z: z + fh },
        { x, y: py, z: z + fh },
      ];
    } else {
      const pz = z + (direction[2] > 0 ? 1 : 0);
      v = [
        { x, y, z: pz },
        { x: x + fw, y, z: pz },
        { x: x + fw, y: y + fh, z: pz },
        { x, y: y + fh, z: pz },
      ];
    }
    quads.push({ v, color });
  }

  // Centre on the origin.
  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  for (const q of quads) {
    for (const p of q.v) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.z < minZ) minZ = p.z;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
      if (p.z > maxZ) maxZ = p.z;
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;

  // Two triangles per quad: 0-1-2, 0-2-3 (matching meshBuilder).
  const ORDER = [0, 1, 2, 0, 2, 3];
  const positions: Vec3[] = [];
  const colors: number[] = [];

  for (const q of quads) {
    const { r, g, b, a } = parseColor(q.color);
    const packed = packRGBA5551(r, g, b, a);
    for (const i of ORDER) {
      const p = q.v[i];
      positions.push({
        x: Math.round(p.x - cx),
        y: Math.round(p.y - cy),
        z: Math.round(p.z - cz),
      });
      colors.push(packed);
    }
  }

  const vertexCount = positions.length;
  const triangleCount = vertexCount / 3;
  const quadCount = quads.length;
  const overBudget = triangleCount > maxTris;
  const guard = `${name.toUpperCase()}_H`;
  const U = name.toUpperCase();

  const L: string[] = [];

  if (options.banner !== false) {
    L.push(`/*`);
    L.push(` * ${name}.h — generated by PixVox (petrockstudios.com)`);
    L.push(` *`);
    L.push(` * ${quadCount} quads -> ${triangleCount} triangles, ${vertexCount} vertices.`);
    L.push(` * Greedy-meshed. Closed inner faces are culled; nothing is duplicated.`);
    L.push(` *`);
    L.push(` * Layout`);
    L.push(` *   positions : int16, model units, CENTRED on the origin (so the model`);
    L.push(` *               rotates about itself, not about its bottom-left corner)`);
    L.push(` *   colours   : uint32 RGBA5551 — (R5<<11)|(G5<<6)|(B5<<1)|A`);
    L.push(` *               A is 1 bit: 1 = opaque`);
    L.push(` *   winding   : triangles are (0,1,2) and (0,2,3) of each quad, CCW seen from`);
    L.push(` *               outside, so cull mode BACK with the default winding works`);
    L.push(` *`);
    L.push(` * Drawing`);
    L.push(` *   The vertices are already in triangle order: vertex i, i+1, i+2 is one`);
    L.push(` *   triangle. Walk the array in steps of 3. libdragon's rdpq triangle call`);
    L.push(` *   differs between versions, so this header deliberately does not generate`);
    L.push(` *   one — use the call your libdragon expects and feed it these arrays.`);
    if (overBudget) {
      L.push(` *`);
      L.push(` * !! WARNING: ${triangleCount} triangles exceeds the ${maxTris} budget.`);
      L.push(` *    At 60fps the RDP will struggle with this many triangles of overdraw.`);
      L.push(` *    Lower the voxel resolution or the model size before shipping.`);
    }
    L.push(` */`);
  }

  L.push(`#ifndef ${guard}`);
  L.push(`#define ${guard}`);
  L.push(``);
  L.push(`#include <stdint.h>`);
  L.push(``);
  L.push(`#define ${U}_VERT_COUNT ${vertexCount}`);
  L.push(`#define ${U}_TRI_COUNT  ${triangleCount}`);
  L.push(`#define ${U}_QUAD_COUNT ${quadCount}`);
  L.push(``);
  L.push(`typedef struct {`);
  L.push(`    int16_t  x, y, z;`);
  L.push(`    uint32_t rgba;`);
  L.push(`} ${name}_vtx_t;`);
  L.push(``);
  L.push(`static const ${name}_vtx_t ${name}_verts[${U}_VERT_COUNT] = {`);

  // 3 vertices per line keeps the file readable without exploding the column count.
  for (let i = 0; i < vertexCount; i += 3) {
    const row: string[] = [];
    for (let j = i; j < Math.min(i + 3, vertexCount); j++) {
      const p = positions[j];
      const c = colors[j].toString(16).toUpperCase().padStart(8, "0");
      row.push(`{ ${p.x}, ${p.y}, ${p.z}, 0x${c} }`);
    }
    L.push(`    ${row.join(", ")},`);
  }

  L.push(`};`);
  L.push(``);
  L.push(`#endif /* ${guard} */`);
  L.push(``);

  return {
    content: L.join("\n"),
    filename: `${name}.h`,
    mimeType: "text/x-chdr",
    vertexCount,
    triangleCount,
    quadCount,
    overBudget,
    maxTris,
  };
}
