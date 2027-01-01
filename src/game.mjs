import { connectGame } from "@ekza/space-game-sdk/frame";
import {
  activity,
  deliver,
  edit,
  limit,
  moves,
  restore,
  routes,
  score,
  solution,
  step,
  trace,
  visit,
} from "./course.mjs";
import { palette, sky, art, icon } from "./art.mjs";
import { dictionary } from "./words.mjs";

const root = document.querySelector("#game");
const el = (selector) => root.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const sum = (marks) => marks.reduce((total, x) => total + x, 0);
const place = (i, n) => [(i % n) + 0.5, Math.floor(i / n) + 0.5];
const coords = (i, n) => {
  const [x, y] = place(i, n);
  return "left:" + (x * 100) / n + "%;top:" + (y * 100) / n + "%";
};
const badges = (n) =>
  [1, 2, 3].map((i) => `<span class="${i > n ? "dim" : ""}">${art("star")}</span>`).join("");
const keyMap = {
  ArrowUp: "U",
  ArrowDown: "D",
  ArrowRight: "R",
  ArrowLeft: "L",
  Backspace: "undo",
  Delete: "clear",
  " ": "run",
};

connectGame(
  (bridge) => {
    const lang = bridge.context.language,
      t = dictionary(lang);
    let state = restore(bridge.saved),
      busy = false,
      timer,
      tick,
      alive = true;
    const btn = (name, label = "", symbol = name) =>
      `<button data-action="${name}" title="${t[name]}" aria-label="${t[name]}">${icon(symbol)}${label}</button>`;
    document.documentElement.lang = lang;
    document.title = t.name;
    root.innerHTML = `${palette}${sky()}
    <header>
      <h1>${art("mail")}${t.name}</h1>
      <div class="points">${art("star")}<strong id="points"></strong></div>
      ${btn("levels", "<span>" + t.levels + "</span>")}
    </header>
    <div class="layout">
      <section id="board" aria-label="${t.route}"></section>
      <section class="deck">
        <div class="copy">
          <div class="mission"><i></i><b id="mission"></b><span id="marks"></span></div>
          <h2>${t.goal}</h2>
          <p id="notice" role="status"></p>
        </div>
        <div class="console">
          <div class="toolbar"><b>${t.route}</b><span id="counter"></span>${btn("undo")}${btn("clear")}</div>
          <div id="program"></div>
          <div class="directions">${[..."LURD"].map((dir) => `<button data-dir="${dir}" title="${t[dir]}" aria-label="${t[dir]}">${icon(dir)}</button>`).join("")}</div>
          <div class="actions">${btn("help")}${btn("run", t.start)}</div>
        </div>
      </section>
    </div>
    <small id="warning" role="alert"></small>
    <dialog aria-labelledby="modaltitle"></dialog>`;
    const board = el("#board"),
      dialog = el("dialog"),
      notice = el("#notice");
    const hintButton = el('[data-action="help"]');
    const launch = el('[data-action="run"]');
    const route = () => routes[state.level];

    function write(next, previous) {
      state = next;
      const ok = bridge.save(state, activity(state, lang, previous));
      el("#warning").textContent = ok ? "" : t.notSaved;
    }

    function drawBoard() {
      const r = route(),
        n = r.size;
      const lines = Array.from(
        { length: n },
        (_, i) => `M.5 ${i + 0.5}H${n - 0.5}M${i + 0.5} .5V${n - 0.5}`
      ).join("");
      board.style.setProperty("--n", n);
      board.innerHTML = `<svg class="tracks" viewBox="0 0 ${n} ${n}" aria-hidden="true">
      <path d="${lines}" fill="none" stroke="#797ab5" stroke-width=".023" stroke-linecap="round" stroke-dasharray=".022 .082"/>
      <polyline fill="none" stroke="#80efee" stroke-width=".061" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    ${[...r.tiles]
      .map((tile, i) => {
        const sprite = { "*": "star", "#": "rock", M: "goal" }[tile];
        return `<div data-cell="${i}" style="${coords(i, n)}">${sprite ? art(sprite) : "<i></i>"}</div>`;
      })
      .join("")}
    <div class="ship" style="${coords(r.start, n)}">${art("cat")}</div>`;
    }

    function showPath(cells) {
      board
        .querySelector("polyline")
        .setAttribute("points", cells.map((i) => place(i, route().size).join(",")).join(" "));
      for (const node of board.querySelectorAll("[data-cell]")) {
        const i = Number(node.dataset.cell);
        node.classList.toggle("end", cells.length > 1 && i === cells[cells.length - 1]);
        node.classList.toggle("visited", cells.includes(i));
      }
    }

    function show(message, kind = "") {
      notice.textContent = message;
      notice.className = kind;
    }

    function update() {
      const r = route(),
        q = state.queue,
        trail = trace(r, q);
      el("#mission").textContent = t.flight + " " + (state.level + 1) + " / " + routes.length;
      el("#points").textContent = sum(state.stars);
      el("#marks").innerHTML = badges(state.stars[state.level]);
      el("#counter").textContent = q.length + " / " + limit;
      el("#program").innerHTML = q.length
        ? [...q]
            .map(
              (dir, i) =>
                `<span class="${i >= trail.cells.length - 1 ? "wrong" : ""}" aria-label="${t[dir]}">${icon(dir)}</span>`
            )
            .join("")
        : `<span class="placeholder">${t.empty}</span>`;
      showPath(trail.cells);
      el(".ship").style.cssText = coords(r.start, r.size);
      for (const b of root.querySelectorAll("button[data-dir]")) {
        b.classList.remove("tip");
        b.disabled = busy || q.length === limit || trail.error !== "short";
      }
      for (const b of root.querySelectorAll(".toolbar button")) b.disabled = busy || !q.length;
      launch.disabled = busy || !q.length;
      hintButton.disabled = busy;
      el('[data-action="levels"]').disabled = busy;
      launch.classList.toggle("go", !trail.error);
      if (!trail.error) show(t.run, "good");
      else if (trail.error !== "short") show(t[trail.error], "bad");
      else if (q.length === limit) show(t.fewer, "bad");
      else show(q.length ? t.move : state.level > 0 ? t.collect : t.plan);
    }

    function popup(markup) {
      dialog.innerHTML = markup;
      if (!dialog.open) dialog.showModal();
    }
    function showLevels() {
      popup(`<div class="modal-head"><h2 id="modaltitle">${t.choose}</h2>${btn("close")}</div>
    <div class="levels">${state.stars.map((n, i) => `<button data-level="${i}" aria-label="${t.flight} ${i + 1}, ${n}/3" aria-current="${state.level === i}">${i + 1}<span class="medals">${badges(n)}</span></button>`).join("")}</div>
    <p>${t.tips}</p>`);
    }

    function showResult() {
      const n = score(route(), state.queue),
        all = state.stars.every(Boolean);
      popup(`<div class="result">
      <div class="prize">${badges(n)}</div>
      <h2 id="modaltitle">${all ? t.complete : t.delivered}</h2>
      <p>${n === 3 ? t.best : n === 2 ? t.better : t.collect}</p>
      <div class="result-actions">${btn("replay")}${all ? btn("levels", t.levels) : btn("next", t.next, "R")}</div>
    </div>`);
    }

    function changeLevel(index) {
      dialog.close();
      write(visit(state, index), state);
      drawBoard();
      update();
    }

    function run() {
      if (!state.queue || state.delivered || busy) return;
      busy = true;
      update();
      show(t.flying);
      board.classList.add("flying");
      const r = route(),
        trail = trace(r, state.queue);
      const chips = [...el("#program").children];
      const duration = reduced.matches ? 0 : 340;
      let position = 0;
      tick = () => {
        if (!alive || document.hidden) return;
        if (position < trail.cells.length - 1) {
          chips[position++].classList.add("passed");
          showPath(trail.cells.slice(0, position + 1));
          el(".ship").style.cssText = coords(trail.cells[position], r.size);
          timer = setTimeout(tick, duration);
          return;
        }
        tick = null;
        busy = false;
        board.classList.remove("flying");
        if (trail.error) {
          update();
          show(trail.error === "short" && state.queue.length === limit ? t.fewer : t[trail.error], "bad");
          return;
        }
        write(deliver(state), state);
        update();
        showResult();
      };
      tick();
    }

    function handle(command) {
      if (busy) return;
      if (command === "levels") return showLevels();
      if (command === "close") {
        if (state.delivered) showResult();
        else dialog.close();
        return;
      }
      if (command === "next") {
        let index = (state.level + 1) % routes.length;
        while (state.stars[index] && index !== state.level) index = (index + 1) % routes.length;
        return changeLevel(index);
      }
      if (command === "replay") return changeLevel(state.level);
      if (dialog.open) return;
      if (command === "run") return run();
      if (command === "help") {
        update();
        const path = solution(route(), state.queue) ?? solution(route(), state.queue, false);
        if (path === null) {
          const { error } = trace(route(), state.queue);
          return show(t[error === "short" ? "fewer" : error], "bad");
        }
        if (!path) return show(t.run, "good");
        el('[data-dir="' + path[0] + '"]').classList.add("tip");
        return show(t.hint + " · " + t[path[0]], "good");
      }
      if (Object.hasOwn(moves, command) && trace(route(), state.queue).error !== "short") return;
      const next = edit(state, command);
      if (next !== state && next.queue !== state.queue) write(next, state);
      update();
    }

    function click(event) {
      const button = event.target.closest("button");
      if (button) {
        if (button.disabled) return;
        if (button.hasAttribute("data-level")) {
          const i = Number(button.dataset.level);
          if (i === state.level && !state.delivered) return dialog.close();
          return changeLevel(i);
        }
        return handle(button.dataset.dir || button.dataset.action);
      }
      const cell = event.target.closest("[data-cell]");
      if (!cell || busy || dialog.open) return;
      const { cells } = trace(route(), state.queue),
        last = cells[cells.length - 1];
      const dir = Object.keys(moves).find((k) => step(route(), last, k) === Number(cell.dataset.cell));
      if (dir) handle(dir);
    }

    function keydown(event) {
      if (event.altKey || event.metaKey || event.ctrlKey || dialog.open) return;
      const button = event.target.closest("button");
      const command = keyMap[event.key] || (!button && event.key === "Enter" ? "run" : null);
      if (!command || (button && event.key === " ")) return;
      event.preventDefault();
      if (!event.repeat) handle(command);
    }
    function visible() {
      if (tick) {
        clearTimeout(timer);
        if (!document.hidden) timer = setTimeout(tick, 180);
      }
    }
    dialog.oncancel = (e) => {
      e.preventDefault();
      handle("close");
    };
    root.addEventListener("click", click);
    document.addEventListener("keydown", keydown);
    document.addEventListener("visibilitychange", visible);
    write(state);
    drawBoard();
    update();
    if (state.delivered) showResult();
    return () => {
      alive = false;
      clearTimeout(timer);
      root.removeEventListener("click", click);
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("visibilitychange", visible);
    };
  },
  { id: "moon-mail" }
);
