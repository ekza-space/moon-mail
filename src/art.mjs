// Vector sprites share one set of gradients. All coordinates are local to the game.
const paint = (id, stops) =>
  '<linearGradient id="' +
  id +
  '" x2=".28" y2="1">' +
  stops
    .split(" ")
    .map((color, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + color + '"/>')
    .join("") +
  "</linearGradient>";
const eyes = (x, y) =>
  [-1, 1]
    .map(
      (s) => `<g transform="translate(${50 + x * s} ${y})">
  <ellipse rx="3.3" ry="4.3" fill="#222044"/><circle cx="-1" cy="-1.7" r="1.15" fill="white"/>
  <ellipse cx="${5 * s}" cy="5.8" rx="4.8" ry="2.6" fill="#fa7887" opacity=".75"/></g>`
    )
    .join("");

const symbols = {
  star: `<path fill="url(#gold)" stroke="#ffae38" stroke-width="3" d="M43 12Q50-1 57 12L68 32L89 35Q102 37 93 48L78 64L81 85Q82 96 71 91L50 81L29 91Q17 96 19 83L22 63L7 48Q-1 37 11 35L33 32Z"/>
  <path d="M16 42L36 39L48 16" stroke="#fffacc" stroke-width="6" stroke-linecap="round" fill="none"/>
  ${eyes(11, 54)}<path d="M46 59q4 6 8 0" fill="none" stroke="#743648" stroke-width="2.5" stroke-linecap="round"/>`,
  rock: `<path d="M36 8L62 11Q69 11 73 18L91 41Q95 48 90 60L75 85Q72 90 62 91L33 87Q25 86 22 79L8 59Q4 51 9 40L23 16Q27 9 36 8" fill="url(#basalt)" stroke="#3b376e" stroke-width="3"/>
  <path d="M12 43L27 17L39 13L62 16L32 23Z" fill="#e1dfff" opacity=".55"/>
  <g fill="#4a437f" stroke="#b3a5e5" stroke-width="2">
  <ellipse cx="36" cy="36" rx="14" ry="10" transform="rotate(-32 36 36)"/>
  <circle cx="66" cy="61" r="10"/><circle cx="62" cy="30" r="5"/><circle cx="32" cy="68" r="6"/></g>`,
  mail: `<g transform="rotate(-12 48 51)" stroke="#f38257" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="21" width="86" height="58" rx="9" fill="#fff5da"/>
  <path d="M12 74L49 46L88 74" fill="none"/><path d="M10 26L44 53Q50 58 56 53L90 26" fill="#fffdf3"/>
  <circle fill="#ff6855" cx="50" cy="52" r="10" stroke="none"/></g>`,
  goal: `<circle cx="48" cy="58" r="37" fill="url(#mint)" stroke="#95ffdf" stroke-width="2"/>
  <path d="M19 48Q26 26 49 26" fill="none" stroke="#daffdc" stroke-width="4" stroke-linecap="round"/>
  <path d="M14 52Q-9 68 18 70Q47 75 84 54Q106 40 77 41" stroke="#dbffb2" stroke-width="5.5" fill="none" transform="rotate(32 48 58) translate(2 10)"/>
  <g fill="#228f9e" opacity=".42"><circle cx="27" cy="41" r="5"/><circle cx="64" cy="74" r="4"/><circle cx="34" cy="82" r="3"/></g>
  <g transform="translate(-4 2)">${eyes(12, 51)}<path d="M45 55Q50 64 55 55Z" fill="#283356" stroke="#283356" stroke-width="2.5" stroke-linejoin="round"/></g>
  <g transform="rotate(8 68 18)"><rect x="63" y="18" width="5" height="20" rx="2" fill="#733355"/>
  <path d="M43 28V18Q43 4 54 4H77Q90 4 90 18V28Z" fill="url(#red)" stroke="#ffaf7c" stroke-width="2"/>
  <path d="M43 28V18Q43 4 54 4Q65 4 65 18V28Z" fill="#af3852"/>
  <path d="M48 17H60" stroke="#502342" stroke-width="4" stroke-linecap="round"/>
  <path d="M77 19V2H86" stroke="#fff39e" stroke-width="4" stroke-linecap="round" fill="none"/></g>`,
  cat: `<ellipse cx="50" cy="91" rx="26" ry="5" fill="#101437" opacity=".45"/>
  <path d="M21 71q-15 3-10 14q12-9 23-5M79 71q15 3 10 14q-12-9-23-5" fill="#ff7760" stroke="#ff906c" stroke-width="3"/>
  <circle cx="50" cy="44" r="36" fill="url(#dome)" stroke="#a2e8ff" stroke-width="3"/>
  <path d="M22 35q2-9 13-16M41 16l2-1" stroke="white" opacity=".9" stroke-width="4" stroke-linecap="round"/>
  <path d="M24 50Q18 19 27 23L40 30Q51 26 60 30L73 23Q82 19 76 50C82 79 18 79 24 50" fill="url(#fur)" stroke="#ffebce" stroke-width="1.6"/>
  <path d="M26 40L26 28L36 33M74 40L74 28L64 33" fill="#ff9c96"/>
  ${eyes(12, 49)}
  <path d="M43 55q4 4 7-1q4 5 7 1" stroke="#783e42" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M47 57q3 10 7 0Z" fill="#ff6574"/><path d="M47 52q3-3 6 0l-3 3Z" fill="#cd5867"/>
  <path d="M22 65Q49 75 78 65L74 78H26Z" fill="#9681ff" stroke="#b899ff" stroke-width="3"/>
  <path d="M10 69Q50 78 90 69C91 90 9 90 10 69" fill="url(#red)" stroke="#ffb167" stroke-width="2"/>
  <path d="M10 70Q50 79 90 70" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="50" cy="86" rx="17" ry="2.8" fill="#79f8ff"/>
  <use href="#mail" x="35" y="58" width="30" height="30"/>`,
};
export const palette = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
  ${paint("gold", "fff6a2 ffda42 ff9b33")}${paint("basalt", "ada4e1 766bac 453b78")}
  ${paint("red", "ffb257 ff6f4f e84267")}${paint("mint", "c5ffbb 47e4bd 1990b5")}
  ${paint("fur", "fffdef ffdba6")}${paint("dome", "6fbaf5 417ac0 444599")}
  ${Object.entries(symbols)
    .map(([id, body]) => `<symbol id="${id}" viewBox="0 0 100 100">${body}</symbol>`)
    .join("")}
  </defs></svg>`;
export const art = (id) =>
  `<svg aria-hidden="true" viewBox="0 0 100 100" class="art ${id}"><use href="#${id}"/></svg>`;

const paths = {
  R: "M4 12h16m-7-7 7 7-7 7",
  undo: "M9 5 3 11l6 6M4 11h10q7 0 7 8",
  clear: "M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6",
  help: "M9 18h6m-5 3h4m-5-6c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z",
  levels: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  close: "m6 6 12 12M6 18 18 6",
  replay: "M4 10a8 8 0 1 1 2 8M3 4v7h7",
  run: "M6 4v16l14-8Z",
};
export function icon(name) {
  const arrow = "URDL".includes(name);
  return `<svg class="icon icon-${name}" viewBox="0 0 24 24" fill="${name === "run" ? "currentColor" : "none"}" stroke="currentColor"
   stroke-width="${arrow ? 3.6 : 2.25}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path transform="rotate(${{ U: -90, L: 180, D: 90 }[name] || 0} 12 12)" d="${paths[arrow ? "R" : name]}"/></svg>`;
}

export function sky() {
  const dust = Array.from({ length: 135 }, (_, i) => {
    const x = (i * 677 + 103) % 1400,
      y = (i * i * 31 + 13 * i + 49) % 900;
    const r = 1 + (i % 6) / 5;
    return i % 7
      ? `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.15 + (i % 4) * 0.16}"/>`
      : `<path transform="translate(${x} ${y}) scale(${r * 0.75})" d="M0-7Q.5-.5 5 0Q.5.5 0 7Q-.5.5-5 0Q-.5-.5 0-7"/>`;
  }).join("");
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice">
    <defs>${paint("peach", "ffaa93 b55996 493579")}${paint("globe", "a791ff 7153ba 322563")}</defs>
    <g fill="#e1eaff">${dust}</g>
    <path d="M50 560 Q500 100 1390 270M160 864Q1300 860 1320-10" fill="none" stroke="#c1bafa" opacity=".14" stroke-dasharray="4 10" stroke-width="2"/>
    <g transform="translate(1260 160) rotate(-23)" opacity=".7">
      <circle r="69" fill="url(#peach)"/>
      <path d="M-65 -17C-223 -5-48 38 100 16Q164 4 65-17" fill="none" stroke="#ffb0ac" stroke-width="10"/>
      <path d="M-55-41Q-8-22 60-33M-54-24Q-2-8 39-16" fill="none" stroke="#ef9aa8" stroke-width="7"/>
    </g>
    <path d="M70 310L215 200" stroke="#d1fbff" opacity=".25" stroke-width="3"/>
    <circle cx="70" cy="310" r="4" fill="white"/>
    <circle cx="22" cy="872" r="209" fill="url(#globe)" opacity=".7"/>
    <g fill="#493790" opacity=".5"><ellipse cx="146" cy="788" rx="38" ry="27" transform="rotate(35 146 788)"/><ellipse cx="28" cy="712" rx="45" ry="18"/></g>
  </svg>`;
}
