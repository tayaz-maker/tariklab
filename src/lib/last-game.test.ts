import assert from "node:assert/strict";
import test from "node:test";
import { GAMES } from "./games.ts";
import { gameAt } from "./last-game.ts";

test("every way in to a game leads to its book, and nothing else does", () => {
  for (const game of GAMES) assert.equal(gameAt(game.href!), game.status === "live" ? game.slug : null, game.slug);
  assert.equal(gameAt("/oyna/hanedan"), "hanedanian", "an old address");
  assert.equal(gameAt("/oyna/son-kasaba"), "son-kasaba");
  assert.equal(gameAt("/oyna/racon/"), "racon");
  for (const path of ["/", "/credits.html", "/oyna", "/oyna/yok", "/reset-password"]) assert.equal(gameAt(path), null, path);
});
