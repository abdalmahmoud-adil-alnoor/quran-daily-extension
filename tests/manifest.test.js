import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));

test("manifest is valid Manifest V3", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.ok(manifest.name.length > 0);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.ok(manifest.description.length > 0);
});

test("manifest description honestly states the sample data approach", () => {
  assert.match(manifest.description, /[Ss]ample/);
  assert.match(manifest.description, /no verse text is bundled/);
});

test("every file referenced by the manifest exists", () => {
  const referenced = [
    manifest.action.default_popup,
    manifest.options_page,
    manifest.background.service_worker,
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon)
  ];
  for (const path of referenced) {
    assert.ok(existsSync(join(root, path)), `missing file: ${path}`);
  }
});

test("permissions are the minimum needed and no host access is requested", () => {
  assert.deepEqual([...manifest.permissions].sort(), ["alarms", "notifications", "storage"]);
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.content_scripts, undefined);
});

test("popup and options pages load their module scripts and stylesheet", () => {
  const popup = readFileSync(join(root, "src/popup.html"), "utf8");
  const options = readFileSync(join(root, "src/options.html"), "utf8");
  assert.match(popup, /popup\.js/);
  assert.match(popup, /styles\.css/);
  assert.match(options, /options\.js/);
  assert.match(options, /styles\.css/);
  assert.match(options, /No verse text/);
});
