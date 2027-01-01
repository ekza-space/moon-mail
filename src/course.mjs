// A ship (S), a mailbox (M), optional stardust (*) and impassable rocks (#).
// The mailbox is a terminal tile. Only a flight ending there counts.
export const routes = [
  ["...", "..M", "S*."],
  ["M..", ".#.", ".*S"],
  ["..*", ".#.", "S#M"],
  ["S.*", "#.#", "M*."],
  ["..#M", ".*#.", "#...", "S.#."],
  ["M#..", ".#.*", ".*#.", "#..S"],
  ["..S.", ".##.", ".#*.", "*..M"],
  ["*..#", ".#..", "S#.*", "..M#"],
  ["..#..", ".#*.#", "...#M", "#*...", "S..#."],
  ["M..#S", "##.#.", ".*.#.", ".#..*", "...#."],
  ["...#M", "*#...", "...*#", "..#..", "S...."],
  ["*.S#M", ".#.#.", ".....", ".#.#*", "....."],
].map((rows) => {
  const tiles = rows.join("");
  return {
    size: rows.length,
    tiles,
    start: tiles.indexOf("S"),
    goal: tiles.indexOf("M"),
    dust: [...tiles].flatMap((t, i) => (t === "*" ? [i] : [])),
  };
});

export const limit = 12;
export const moves = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };

export function step(route, from, dir) {
  const [dx, dy] = moves[dir];
  const x = (from % route.size) + dx;
  const y = Math.floor(from / route.size) + dy;
  if (x < 0 || y < 0 || x >= route.size || y >= route.size) return -1;
  return y * route.size + x;
}

// Every intermediate position is used by both the plan preview and the animation.
export function trace(route, program) {
  const cells = [route.start];
  const picked = new Set();
  for (const dir of program) {
    const from = cells[cells.length - 1];
    if (from === route.goal) return { cells, picked, error: "extra" };
    const to = step(route, from, dir);
    if (to < 0) return { cells, picked, error: "edge" };
    if (route.tiles[to] === "#") return { cells, picked, error: "rock" };
    if (route.tiles[to] === "*") picked.add(to);
    cells.push(to);
  }
  return { cells, picked, error: cells[cells.length - 1] === route.goal ? null : "short" };
}

// Breadth first search over position and collected stars. A hint can use
// the child's own prefix even if it is different from the first optimal route.
export function solution(route, prefix = "", collect = true) {
  const { cells, picked, error } = trace(route, prefix);
  if (error !== "short" && error !== null) return null;
  const queue = [{ pos: cells[cells.length - 1], got: picked, path: "" }];
  const seen = new Set();
  for (const { pos, got, path } of queue) {
    if (pos === route.goal) {
      if (!collect || got.size === route.dust.length) return path;
      continue;
    }
    if (prefix.length + path.length >= limit) continue;
    const key = pos + ":" + route.dust.map((i) => Number(got.has(i))).join("");
    if (seen.has(key)) continue;
    seen.add(key);
    for (const dir of "RULD") {
      const next = step(route, pos, dir);
      if (next === -1 || route.tiles[next] === "#") continue;
      const dust = route.tiles[next] === "*" ? new Set(got).add(next) : got;
      queue.push({ pos: next, got: dust, path: path + dir });
    }
  }
  return null;
}

export function score(route, queue) {
  const { error, picked } = trace(route, queue);
  if (error) return 0;
  if (picked.size !== route.dust.length) return 1;
  return queue.length === solution(route).length ? 3 : 2;
}

export function restore(value) {
  const saved = value?.version === 1 ? value : {};
  const stars = routes.map((_, i) => {
    const n = Array.isArray(saved.stars) ? saved.stars[i] : 0;
    return Number.isInteger(n) && n >= 1 && n <= 3 ? n : 0;
  });
  const level = Number.isInteger(saved.level) && routes[saved.level] ? saved.level : 0;
  const queue =
    typeof saved.queue === "string" && /^[URDL]{0,12}$/.test(saved.queue) && saved.level === level
      ? saved.queue
      : "";
  const delivered = saved.delivered === true && stars[level] > 0 && score(routes[level], queue) > 0;
  return { version: 1, level, queue, stars, delivered };
}

export function visit(state, level) {
  if (!Number.isInteger(level) || !routes[level]) return state;
  return { ...state, level, queue: "", delivered: false };
}

export function edit(state, command) {
  if (state.delivered) return state;
  if (command === "undo") return { ...state, queue: state.queue.slice(0, -1) };
  if (command === "clear") return { ...state, queue: "" };
  if (!Object.hasOwn(moves, command) || state.queue.length >= limit) return state;
  return { ...state, queue: state.queue + command };
}

export function deliver(state) {
  if (state.delivered) return state;
  const earned = score(routes[state.level], state.queue);
  if (!earned) return state;
  const stars = [...state.stars];
  stars[state.level] = Math.max(stars[state.level], earned);
  return { ...state, stars, delivered: true };
}

export function activity(state, language, previous) {
  const completed = state.stars.filter(Boolean).length;
  const active = !state.delivered && (state.queue.length > 0 || completed > 0 || state.level > 0);
  const title = { ru: "Рейс", en: "Flight", zh: "航班" }[language];
  const resume = active ? title + " " + (state.level + 1) + " · " + completed + "/" + routes.length : "";
  const result = { progress: { completed, total: routes.length, active, resume } };
  if (previous && !previous.delivered && state.delivered && previous.level === state.level) {
    result.practice = { attemptId: crypto.randomUUID(), lesson: "flight-" + (state.level + 1), correct: 1 };
  }
  return result;
}
