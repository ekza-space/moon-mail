import test from "node:test";
import assert from "node:assert/strict";
import {
  activity,
  deliver,
  edit,
  limit,
  restore,
  routes,
  score,
  solution,
  trace,
  visit,
} from "../src/course.mjs";
import { readFileSync } from "node:fs";

const start = restore(null);
const plan = (queue) => [...queue].reduce(edit, start);
const app = JSON.parse(readFileSync(new URL("../app.json", import.meta.url)));

test("all maps have one start and goal, and a perfect solution within the budget", () => {
  assert.equal(routes.length, app.units);
  assert.equal(app.steps, 1);
  assert.equal(new Set(routes.map((r) => r.tiles)).size, routes.length);
  for (const r of routes) {
    assert.equal(r.tiles.length, r.size ** 2);
    assert.equal(r.tiles.split("M").length, 2);
    assert.equal(r.tiles.split("S").length, 2);
    assert.ok(r.dust.length);
    const path = solution(r);
    assert.ok(path && path.length <= limit, r.tiles);
    assert.equal(score(r, path), 3);
    for (let i = 0; i < path.length; i++) {
      const prefix = path.slice(0, i);
      const hint = solution(r, prefix);
      assert.equal(score(r, prefix + hint), 3);
      assert.equal(hint.length, path.length - i);
    }
  }
});

test("no horizontal wrap, tunneling, extra instructions, or double pickup", () => {
  assert.equal(trace(routes[0], "L").error, "edge");
  assert.equal(trace(routes[0], "RRR").error, "edge");
  assert.equal(trace(routes[1], "LU").error, "rock");
  assert.equal(trace(routes[0], "RRUL").error, "extra");
  assert.equal(trace(routes[0], "R").error, "short");
  assert.equal(trace(routes[0], "RLRRU").picked.size, 1);
  assert.equal(solution(routes[0], "L"), null);
  assert.equal(solution(routes[0], "RRU"), "");
  assert.equal(score(routes[0], "URR"), 1);
  assert.equal(score(routes[0], "RLRRU"), 2);
  assert.equal(score(routes[0], "RRU"), 3);
});

test("edits never award progress. Programs survive closing at any step", () => {
  for (const q of ["", "R", "RL", "RRLU", "LL", "RRU"]) {
    assert.deepEqual(restore(plan(q)), plan(q));
    assert.deepEqual(edit(plan(q), "undo"), plan(q.slice(0, -1)));
    assert.deepEqual(edit(plan(q), "clear"), start);
  }
  assert.equal(plan("R".repeat(20)).queue.length, limit);
  assert.equal(edit(start, "constructor"), start);
  assert.deepEqual(deliver(plan("R")), plan("R"));
  assert.equal(activity(start, "en").progress.active, false);
  assert.equal(activity(plan("R"), "ru").progress.active, true);
});

test("a completed flight creates one attempt. Reopen, replay and switch preserve best marks", () => {
  const ready = plan("RRU");
  const done = deliver(ready);
  const event = activity(done, "en", ready);
  assert.equal(event.practice.correct, 1);
  assert.match(event.practice.attemptId, /^[a-f0-9-]{36}$/);
  assert.equal(event.practice.lesson, "flight-1");
  assert.equal(event.progress.completed, 1);
  assert.equal(deliver(done), done);
  assert.equal(activity(done, "en", done).practice, undefined);
  assert.equal(activity(restore(done), "en").practice, undefined);
  assert.equal(edit(done, "L"), done);
  const replay = deliver([..."URR"].reduce(edit, visit(done, 0)));
  assert.equal(replay.stars[0], 3);
  assert.equal(activity(replay, "en").progress.completed, 1);
  assert.equal(visit(replay, 1).queue, "");
  assert.deepEqual(restore(done), done);
});

test("ignore invalid snapshots and foreign fields", () => {
  for (const s of [
    null,
    [],
    { version: 2, queue: "D" },
    { version: 1, level: -1, queue: "R" },
    { ...start, queue: "💥", delivered: true, stars: [4, -1, 1.3, "2"] },
    { ...start, queue: "RRU".repeat(9) },
    { ...start, delivered: true, unrelated: "text" },
  ])
    assert.deepEqual(restore(s), start);
});

test("all twelve deliveries are playable, replayable and bounded by the course contract", () => {
  let state = start;
  for (const [i, r] of routes.entries()) {
    const attempt = [...solution(r)].reduce(edit, visit(state, i));
    state = deliver(attempt);
    assert.equal(activity(state, "zh", attempt).progress.completed, i + 1);
    assert.equal(activity(state, "zh", attempt).practice.correct, 1);
    assert.deepEqual(restore(state), state);
  }
  assert.equal(
    state.stars.reduce((sum, n) => sum + n, 0),
    36
  );
  assert.ok(JSON.stringify(state).length < 256);
});
