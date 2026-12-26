import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";

// Resolve Metro asset imports as local paths without reading media into Node.
function loadModule(name) {
  const result = {};
  const source = readFileSync("src/data/" + name + ".ts", "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  runInNewContext(outputText, {
    exports: result,
    require(asset) {
      const file = asset.replace(/^@\//, "src/");
      assert.ok(statSync(file).size > 0, file);
      return file;
    },
  });
  return result;
}
const { makeQueue, advance, playNext } = loadModule("queue");
const catalog = loadModule("catalog");
const { tracks, artists, albums, forAlbum, forArtist, fold, clock } = catalog;

test("each local audio file belongs to one track and album", () => {
  const media = readdirSync("src/albuns", { recursive: true })
    .filter((f) => /\.(mp3|m4a)$/i.test(f))
    .map((f) => join("src/albuns", f).normalize());
  assert.equal(media.length, tracks.length);
  assert.deepEqual(new Set(tracks.map((t) => t.source.normalize())), new Set(media));
  assert.equal(new Set(tracks.map((t) => t.id)).size, tracks.length);
  assert.equal(artists.flatMap(forArtist).length, tracks.length);
  assert.ok(albums.every((album) => forAlbum(album).length > 0));
  assert.ok(tracks.every((t) => t.seconds > 0 && t.title));
});
test("selection, backward and forward wrap in each album", () => {
  for (const album of albums) {
    const list = forAlbum(album);
    const first = makeQueue(list, list[0]);
    const last = advance(first, -1);
    assert.equal(last.index, list.length - 1);
    assert.equal(advance(last, 1).index, 0);
    for (const t of list) {
      const q = makeQueue(list, t);
      assert.equal(q.order[q.index], t);
      assert.equal(advance(advance(q, 1), -1).index, q.index);
    }
  }
});
test("shuffle retains current song and plays each track once per cycle", () => {
  const q = makeQueue(tracks, tracks[17], true);
  assert.equal(q.order[0], tracks[17]);
  assert.equal(q.order.length, tracks.length);
  assert.equal(new Set(q.order).size, tracks.length);
  const linear = makeQueue(q.original, q.order[4]);
  assert.equal(linear.order[linear.index], q.order[4]);
});
test("play next can move an earlier track or insert another album", () => {
  const list = forAlbum(albums[0]);
  const q = makeQueue(list, list[3]);
  for (const song of [list[0], list[5], tracks.at(-1)]) {
    const result = playNext(q, song);
    assert.equal(result.order[result.index], list[3]);
    assert.equal(result.order[advance(result, 1).index], song);
    assert.equal(new Set(result.order).size, result.order.length);
  }
  assert.equal(playNext(q, list[3]), q);
});
test("accent-insensitive search and player clock", () => {
  assert.equal(fold("  DELÍRIO "), "delirio");
  assert.equal(clock(125.8), "2:05");
});
