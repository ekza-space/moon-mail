// [English, Russian, Simplified Chinese]. The host supplies the language.
const words = {
  name: ["Moon Mail", "Лунная почта", "月球邮局"],
  flight: ["Flight", "Рейс", "航班"],
  goal: ["Deliver the letter!", "Доставь письмо!", "把信送到吧！"],
  plan: [
    "Use the arrows to reach the mailbox.",
    "Проложи путь к почте стрелками.",
    "用箭头规划去邮箱的路线。",
  ],
  start: ["Launch", "Старт", "出发"],
  levels: ["Flights", "Рейсы", "航班表"],
  route: ["Your route", "Твой маршрут", "你的路线"],
  run: ["Ready for takeoff!", "Можно взлетать!", "准备出发！"],
  error: ["Try again", "Попробуй ещё", "再试一次"],
  edge: [
    "Out of bounds! Change the red arrow.",
    "За краем поля! Замени красную стрелку.",
    "飞出去了！请换掉红色箭头。",
  ],
  rock: [
    "A rock! Change the red arrow.",
    "На пути камень! Замени красную стрелку.",
    "撞上石头了！请换掉红色箭头。",
  ],
  extra: [
    "You reached the mailbox. Undo the extra steps.",
    "Уже у почты! Убери лишние шаги.",
    "已经到了！撤销多余的步骤。",
  ],
  short: ["Almost! Add more arrows.", "Почта дальше. Добавь стрелки.", "快到了！再加几个箭头。"],
  fewer: ["No space left. Undo a step.", "Нет места. Убери один шаг.", "没有空位了。请撤销一步。"],
  hint: ["Try this direction", "Попробуй эту стрелку", "试试这个方向"],
  help: ["Hint", "Подсказка", "提示"],
  undo: ["Undo", "Отменить шаг", "撤销"],
  clear: ["Clear the route", "Очистить маршрут", "清空路线"],
  close: ["Close", "Закрыть", "关闭"],
  delivered: ["Mail delivered!", "Письмо у цели!", "信送到了！"],
  complete: ["All mail delivered!", "Все письма доставлены!", "全部送达！"],
  next: ["Next flight", "Следующий рейс", "下一班"],
  replay: ["Fly again", "Ещё раз", "再飞一次"],
  best: [
    "The shortest route with all the stars!",
    "Все звёзды за минимум шагов!",
    "最短路线，收集了所有星星！",
  ],
  better: ["Try again with fewer steps.", "Попробуй за меньшее число шагов.", "试试用更少的步骤。"],
  collect: ["Pick up every star on the way.", "Собери все звёзды по пути.", "沿途收集所有星星。"],
  R: ["Right", "Вправо", "向右"],
  L: ["Left", "Влево", "向左"],
  U: ["Up", "Вверх", "向上"],
  D: ["Down", "Вниз", "向下"],
  flying: ["In flight…", "Летим…", "飞行中…"],
  notSaved: ["Could not save this flight", "Не удалось сохранить рейс", "无法保存航班"],
  choose: ["Choose a flight", "Выбери рейс", "选择航班"],
  empty: ["Add your first arrow", "Нажми на стрелку", "选择第一个方向"],
  move: ["One arrow, one square.", "Одна стрелка — один шаг.", "一个箭头走一格。"],
  tips: [
    "Reach the mailbox, pick up every star and try the shortest route.",
    "Долети до почты, собери звёзды и найди самый короткий путь.",
    "到达邮箱，收集所有星星，寻找最短路线。",
  ],
};
export function dictionary(lang) {
  const i = { en: 0, ru: 1, zh: 2 }[lang] ?? 0;
  return Object.fromEntries(Object.entries(words).map(([k, v]) => [k, v[i]]));
}
