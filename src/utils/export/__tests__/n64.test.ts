import { describe, it, expect } from "vitest";
import { CanvasState } from "../../../types/voxel";
import { exportN64Header, packRGBA5551 } from "../n64";

/**
 * These tests exist because an N64 export fails silently: the header compiles, the ROM
 * builds, and the model is simply wrong on a CRT. Every assertion here is a property that
 * would be invisible until hardware.
 */

function makeCanvas(
  width: number,
  height: number,
  layers: number,
  pixels: Record<string, string>
): CanvasState {
  return {
    width,
    height,
    layers,
    activeLayer: 0,
    pixels: new Map(Object.entries(pixels)),
    voxelTypes: new Map(),
    layerInfo: Array.from({ length: layers }, (_, i) => ({
      name: `Layer ${i + 1}`,
      visible: true,
      locked: false,
      opacity: 100,
    })),
  };
}

describe("packRGBA5551", () => {
  it("packs opaque white as 0xFFFF", () => {
    expect(packRGBA5551(255, 255, 255, 255)).toBe(0xffff);
  });

  it("packs opaque black as 0x0001 — alpha bit set, not zero", () => {
    // A regression here makes every black voxel vanish, which reads as a modelling bug.
    expect(packRGBA5551(0, 0, 0, 255)).toBe(0x0001);
  });

  it("clears the alpha bit for transparency", () => {
    expect(packRGBA5551(0, 0, 0, 0)).toBe(0x0000);
    expect(packRGBA5551(255, 255, 255, 0)).toBe(0xfffe);
  });

  it("puts red in the top 5 bits", () => {
    // Pure red -> R5=31, G5=0, B5=0, A=1 -> 0b11111_00000_00000_1
    expect(packRGBA5551(255, 0, 0, 255)).toBe(0xf801);
  });

  it("puts green in the middle 5 bits", () => {
    expect(packRGBA5551(0, 255, 0, 255)).toBe(0x07c1);
  });

  it("keeps every channel inside its 5-bit field", () => {
    for (let v = 0; v <= 255; v++) {
      const packed = packRGBA5551(v, v, v, 255);
      expect(packed).toBeLessThanOrEqual(0xffff);
      expect(packed & 0x1).toBe(1);
    }
  });
});

describe("exportN64Header", () => {
  it("returns empty content for an empty canvas", () => {
    const result = exportN64Header(makeCanvas(8, 8, 1, {}));
    expect(result.content).toBe("");
    expect(result.triangleCount).toBe(0);
  });

  it("skips fully transparent voxels", () => {
    const result = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FF000000" }));
    expect(result.content).toBe("");
  });

  it("emits 6 quads (12 triangles, 36 vertices) for a lone voxel", () => {
    // A single cube has all six faces exposed.
    const result = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FF0000" }));
    expect(result.quadCount).toBe(6);
    expect(result.triangleCount).toBe(12);
    expect(result.vertexCount).toBe(36);
  });

  it("culls the shared face between two adjacent voxels", () => {
    // Different colours on purpose: same-colour neighbours are merged into one box by the
    // greedy pass, which would hide the culling. Culling is keyed on voxel presence.
    const result = exportN64Header(
      makeCanvas(8, 8, 1, { "1,1,0": "#FF0000", "2,1,0": "#00FF00" })
    );
    // Two separate cubes = 12 quads. Sharing one face removes 2 (one per voxel).
    expect(result.quadCount).toBe(10);
    expect(result.triangleCount).toBe(20);
  });

  it("merges same-colour neighbours into a single box before meshing", () => {
    const result = exportN64Header(
      makeCanvas(8, 8, 1, { "1,1,0": "#FF0000", "2,1,0": "#FF0000" })
    );
    // Greedy meshing collapses the pair to one box: still 6 faces, not 10.
    expect(result.quadCount).toBe(6);
    expect(result.triangleCount).toBe(12);
  });

  it("greedy-meshes a solid run into one quad per side", () => {
    // A 4-voxel line should not cost 4x a single voxel.
    const pixels: Record<string, string> = {};
    for (let x = 0; x < 4; x++) pixels[`${x},1,0`] = "#00FF00";
    const result = exportN64Header(makeCanvas(8, 8, 1, pixels));
    // 6 sides, each still one quad after merging (width/height absorb the run).
    expect(result.quadCount).toBe(6);
    expect(result.triangleCount).toBe(12);
  });

  it("centres the model on the origin", () => {
    // A 2x2x2 solid block has an even extent, so it centres exactly on integers: the
    // bounding box should straddle zero symmetrically rather than sit at 0..2. An
    // uncentred export puts the model at its corner, and it then sweeps a huge arc when
    // the game rotates it around the world origin.
    const pixels: Record<string, string> = {};
    for (const x of [1, 2]) for (const y of [1, 2]) for (const z of [0, 1]) pixels[`${x},${y},${z}`] = "#FF0000";
    const result = exportN64Header(makeCanvas(8, 8, 2, pixels));

    const coords = [...result.content.matchAll(/\{\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),/g)].map(
      (m) => [Number(m[1]), Number(m[2]), Number(m[3])] as const
    );
    expect(coords.length).toBe(result.vertexCount);

    for (let axis = 0; axis < 3; axis++) {
      const vals = coords.map((c) => c[axis]);
      expect(Math.min(...vals)).toBe(-1);
      expect(Math.max(...vals)).toBe(1);
    }
  });

  it("writes a matching include guard and counts", () => {
    const result = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#123456" }), {
      name: "my model",
    });
    expect(result.filename).toBe("my_model.h");
    expect(result.content).toContain("#ifndef MY_MODEL_H");
    expect(result.content).toContain("#define MY_MODEL_H");
    expect(result.content).toContain("#endif /* MY_MODEL_H */");
    expect(result.content).toContain("#define MY_MODEL_TRI_COUNT  12");
    expect(result.content).toContain("#define MY_MODEL_VERT_COUNT 36");
  });

  it("sanitises names that would not compile as C identifiers", () => {
    const a = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FFFFFF" }), { name: "9 bad-name!" });
    expect(a.filename).toBe("_9_bad_name.h");
    const b = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FFFFFF" }), { name: "   " });
    expect(b.filename).toBe("pixvox_model.h");
  });

  it("flags a model over the triangle budget", () => {
    const over = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FF0000" }), { maxTris: 10 });
    expect(over.triangleCount).toBe(12);
    expect(over.overBudget).toBe(true);
    expect(over.content).toContain("WARNING");

    const under = exportN64Header(makeCanvas(8, 8, 1, { "1,1,0": "#FF0000" }), { maxTris: 100 });
    expect(under.overBudget).toBe(false);
    expect(under.content).not.toContain("WARNING");
  });

  it("ignores voxels outside the canvas bounds", () => {
    const result = exportN64Header(
      makeCanvas(4, 4, 1, { "1,1,0": "#FF0000", "99,99,0": "#00FF00" })
    );
    expect(result.quadCount).toBe(6); // only the in-bounds voxel
  });

  it("produces one vertex per three positions, so the array is triangle-ready", () => {
    const result = exportN64Header(makeCanvas(8, 8, 2, { "2,2,0": "#FF0000", "2,2,1": "#0000FF" }));
    expect(result.vertexCount % 3).toBe(0);
    expect(result.vertexCount).toBe(result.triangleCount * 3);
    const rows = [...result.content.matchAll(/\{\s*-?\d+,\s*-?\d+,\s*-?\d+,\s*0x[0-9A-F]{8}\s*\}/g)];
    expect(rows.length).toBe(result.vertexCount);
  });
});
