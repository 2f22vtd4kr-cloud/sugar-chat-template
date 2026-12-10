import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const companionPublic = path.join(repoRoot, "artifacts/companion-app/public/companions");
const galleryPrivate = path.join(repoRoot, "artifacts/api-server/private/companions/vivienne-sterling");
const shopPublic = path.join(repoRoot, "artifacts/companion-app/public/shop");
const tarotPublic = path.join(repoRoot, "artifacts/companion-app/public/tarot/sugar");

const expectedOriginals = [
  ["Unknown 6.jpeg", "portrait-01.jpeg.enc", "vivienne-gallery-01-preview.webp"],
  ["Unknown.jpeg", "portrait-02.jpeg.enc", "vivienne-gallery-02-preview.webp"],
  ["Unknown 2.jpeg", "portrait-03.jpeg.enc", "vivienne-gallery-03-preview.webp"],
  ["Unknown 5.jpeg", "portrait-04.jpeg.enc", "vivienne-gallery-04-preview.webp"],
];

const expectedShopItems = [
  "blush_aura_massager", "noir_curve_massager", "lavender_duo_trainer",
  "lavender_cascade_trainer", "crystal_touch_wand", "rose_arc_wearable",
  "petal_curve_massager", "sculpted_glow_massager", "rose_lace_babydoll",
  "blush_satin_chemise",
];

const expectedTarotFronts = [
  "wanderer", "maker", "listener", "gardener", "crossing",
  "voyager", "lantern", "tide", "break", "constellation",
];

test("gallery manifest maps the four exact supplied originals to matching teasers", () => {
  const manifest = JSON.parse(readFileSync(path.join(galleryPrivate, "assets-manifest.json"), "utf8"));
  assert.equal(manifest.companion_id, "vivienne-sterling");
  assert.equal(manifest.originals.length, 4);
  for (const [source, encrypted, preview] of expectedOriginals) {
    const record = manifest.originals.find((item) => item.source_filename === source);
    assert.ok(record, `missing source mapping for ${source}`);
    assert.equal(record.encrypted_filename, encrypted);
    assert.equal(record.preview_url, `/companions/${preview}`);
    const encryptedPath = path.join(galleryPrivate, encrypted);
    assert.ok(existsSync(encryptedPath), `missing encrypted original ${encrypted}`);
    assert.equal(statSync(encryptedPath).size, record.source_bytes + 28, "AES-GCM nonce and tag must be retained");
    const previewPath = path.join(companionPublic, preview);
    assert.ok(existsSync(previewPath), `missing blurred preview ${preview}`);
    assert.ok(statSync(previewPath).size > 1000, `preview ${preview} is unexpectedly small`);
  }
});

test("the public companion artwork maps the exact Unknown 4 source portrait and dithered banner", () => {
  const manifest = JSON.parse(readFileSync(path.join(galleryPrivate, "assets-manifest.json"), "utf8"));
  assert.deepEqual(manifest.portrait, {
    source_filename: "Unknown 4.jpeg",
    source_sha256: "f44b9f51b2e84b46bd3b314ca3f0587fc5cc082d7837fbe708a5ad0958dc4abb",
    source_bytes: 252645,
    public_filename: "vivienne-sterling.webp",
    public_dimensions: [912, 1216],
  });
  for (const file of ["vivienne-sterling.webp", "vivienne-dither-banner.webp"]) {
    assert.ok(existsSync(path.join(companionPublic, file)), `missing ${file}`);
  }
});

test("the shop exposes only the ten current pink-backed product artworks", () => {
  const files = readdirSync(shopPublic).filter((file) => file.endsWith(".webp")).sort();
  assert.deepEqual(files, expectedShopItems.map((id) => `${id}.webp`).sort());
});

test("the SUGAR Ten tarot deck has ten original fronts and one shared back", () => {
  const files = readdirSync(tarotPublic).filter((file) => file.endsWith(".svg")).sort();
  assert.deepEqual(files, [...expectedTarotFronts.map((id) => `${id}.svg`), "card-back.svg"].sort());
  assert.ok(!existsSync(path.join(repoRoot, "artifacts/companion-app/public/tarot/rws")), "classic tarot deck must not ship");
});
