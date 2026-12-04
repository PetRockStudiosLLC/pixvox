import { it } from "vitest";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { CanvasState } from "../../../types/voxel";
import { exportN64Header } from "../n64";

/**
 * Not a test — a fixture generator. Run with:
 *   npx vitest run src/utils/export/__tests__/emit-example.test.ts
 * It writes docs/EXAMPLE-n64-export.h from a small deterministic model so the export
 * format can be reviewed without opening the app.
 */
it("emits the example header", () => {
  // A 3x3x3 hollow-ish shell with two colours, a few layers deep.
  const pixels = new Map<string, string>();
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) {
      pixels.set(`${x},${y},0`, "#ff7a18");
      pixels.set(`${x},${y},1`, "#ffce00");
    }
  }
  const canvas: CanvasState = {
    width: 8,
    height: 8,
    layers: 2,
    activeLayer: 0,
    pixels,
    voxelTypes: new Map(),
    layerInfo: [
      { name: "Layer 1", visible: true, locked: false, opacity: 100 },
      { name: "Layer 2", visible: true, locked: false, opacity: 100 },
    ],
  };

  const result = exportN64Header(canvas, { name: "example_voxels" });
  mkdirSync(join(process.cwd(), "docs"), { recursive: true });
  writeFileSync(join(process.cwd(), "docs", "EXAMPLE-n64-export.h"), result.content, "utf8");
});
