// The number in Settings comes from package.json, and the app's from build.gradle. In 1.3 only one of them was raised.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
test("Settings, the built page and the Android app show the same version", () => {
  const v = JSON.parse(read("package.json")).version;
  assert.equal(read("android/app/build.gradle").match(/versionName = "([^"]+)"/)[1], v);
  assert.ok(read("index.html").includes(`Bright Freight ${v}`) || read("index.html").includes(`"${v}"`), "run npm run build");
});
