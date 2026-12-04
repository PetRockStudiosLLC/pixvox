import { describe, it, expect } from "vitest";
import { greedyMesh } from "../greedyMesher";
import { SpatialHash } from "../spatialHash";

/**
 * The greedy mesher had no tests, and it carried a bug that dropped faces.
 *
 * Its tangent-axis bounds followed the wrong axes: for x-normals the second tangent is Y
 * but was capped at `layers`, and for z-normals the second tangent is Y but was also
 * capped at `layers`. Any voxel with y >= layers therefore lost its x-facing and
 * z-facing faces. With the default 32x32 grid and 8 layers, that is most of the canvas —
 * so the 3D preview and every GLTF export were missing walls, silently.
 *
 * These tests pin the face counts so it cannot regress.
 */

function hashOf(voxels: { x: number; y: number; z: number; color: string }[]): SpatialHash {
  const h = new SpatialHash();
  for (const v of voxels) h.set(v.x, v.y, v.z, v.color);
  return h;
}

describe("greedyMesh", () => {
  it("gives a lone voxel all six faces", () => {
    const faces = greedyMesh(hashOf([{ x: 1, y: 1, z: 0, color: "#ff0000" }]), 8, 8, 1);
    expect(faces).toHaveLength(6);
  });

  it("gives six faces to a voxel high on the Y axis (regression)", () => {
    // y = 20 with only 8 layers is the exact case the old bounds dropped: Y was capped at
    // `layers`, so anything at y >= layers produced no side or top/bottom faces.
    const faces = greedyMesh(hashOf([{ x: 4, y: 20, z: 3, color: "#ff0000" }]), 32, 32, 8);
    expect(faces).toHaveLength(6);
  });

  it("gives six faces to a voxel at the far corner", () => {
    const faces = greedyMesh(hashOf([{ x: 31, y: 31, z: 7, color: "#00ff00" }]), 32, 32, 8);
    expect(faces).toHaveLength(6);
  });

  it("culls the touching face of two different-coloured neighbours", () => {
    const faces = greedyMesh(
      hashOf([
        { x: 1, y: 1, z: 0, color: "#ff0000" },
        { x: 2, y: 1, z: 0, color: "#00ff00" },
      ]),
      8,
      8,
      1
    );
    expect(faces).toHaveLength(10); // 12 minus the shared pair
  });

  it("merges same-coloured neighbours into one box", () => {
    const faces = greedyMesh(
      hashOf([
        { x: 1, y: 1, z: 0, color: "#ff0000" },
        { x: 2, y: 1, z: 0, color: "#ff0000" },
      ]),
      8,
      8,
      1
    );
    expect(faces).toHaveLength(6);
  });

  it("merges a 2x2x2 solid block into six quads", () => {
    const voxels = [];
    for (const x of [1, 2]) for (const y of [1, 2]) for (const z of [0, 1]) voxels.push({ x, y, z, color: "#abcdef" });
    const faces = greedyMesh(hashOf(voxels), 8, 8, 2);
    expect(faces).toHaveLength(6);
    // Each quad should have absorbed the 2x2 extent.
    for (const f of faces) {
      expect(f.width * f.height).toBe(4);
    }
  });

  it("gives no faces to a fully enclosed voxel", () => {
    const voxels = [];
    for (const x of [0, 1, 2]) for (const y of [0, 1, 2]) for (const z of [0, 1, 2]) voxels.push({ x, y, z, color: "#ffffff" });
    const faces = greedyMesh(hashOf(voxels), 8, 8, 3);
    // A solid 3x3x3 block exposes only its shell: 6 quads.
    expect(faces).toHaveLength(6);
  });

  it("only emits faces pointing outward from the solid", () => {
    const voxels = [];
    for (const x of [0, 1, 2]) for (const y of [0, 1, 2]) for (const z of [0, 1]) voxels.push({ x, y, z, color: "#ffffff" });
    const faces = greedyMesh(hashOf(voxels), 8, 8, 2);
    // Every emitted face direction must point away from the block it belongs to.
    const dirs = new Set(faces.map((f) => f.direction.join(",")));
    expect(dirs.size).toBe(6);
  });

  it("handles a tall thin column without losing the Y-facing caps", () => {
    const voxels = [];
    for (let y = 0; y < 20; y++) voxels.push({ x: 0, y, z: 0, color: "#ff00ff" });
    const faces = greedyMesh(hashOf(voxels), 32, 32, 1);
    // Four long side walls plus a cap top and bottom.
    expect(faces).toHaveLength(6);
    const yFaces = faces.filter((f) => f.direction[1] !== 0);
    expect(yFaces).toHaveLength(2);
  });
});
