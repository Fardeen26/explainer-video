import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const expectedScripts = [
  "scripts/analyze-overlay-layout.ts",
  "scripts/extract-cutouts.ts",
  "scripts/prepare-overlay-project.ts",
  "scripts/validate-overlay-storyboard.ts",
  "scripts/validate-project.ts",
  "assets/remotion-overlay-template/scripts/analyze-overlay-layout.ts",
  "assets/remotion-overlay-template/scripts/finalize-render.ts",
  "assets/remotion-overlay-template/scripts/preflight.ts",
  "assets/remotion-overlay-template/scripts/render-layout-stills.ts",
];

test("all Node utility scripts are TypeScript sources", () => {
  for (const relativePath of expectedScripts) {
    assert.equal(fs.existsSync(path.join(root, relativePath)), true, relativePath);
  }
});

test("the old JavaScript utility scripts are no longer present", () => {
  const oldScripts = [
    ...fs.readdirSync(path.join(root, "scripts")).filter((file) => file.endsWith(".mjs")),
    ...fs.readdirSync(path.join(root, "assets/remotion-overlay-template/scripts"))
      .filter((file) => file.endsWith(".mjs")),
  ];
  assert.deepEqual(oldScripts, []);
});
