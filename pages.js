const $ = id => document.getElementById(id);
const item = (a, b) => `<div class="item"><span>${a}</span><span>${b}</span></div>`;
const card = (title, rows) => `<div class="card"><h3>${title}</h3>${rows.map(r => item(r[0], r[1])).join("")}</div>`;

// ===== МЕНЯТЬ ТЕКСТЫ ЗДЕСЬ =====
const changes = [ // недавние изменения в расписании
  ["5 «А»", "Понедельник: вместо музыки будет математика"],
  ["8 «Б»", "Среда: физкультура перенесена в малый зал"],
  ["11 «А»", "Пятница: добавлена консультация по ЕГЭ"]
];
const books = [["«Капитанская дочка», А. С. Пушкин", "Есть в наличии"], ["«Два капитана», В. А. Каверин", "Выдана"],
  ["«Маленький принц», А. де Сент-Экзюпери", "Есть в наличии"], ["«Таинственный остров», Ж. Верн", "Есть в наличии"]];
const menu = {
  "Понедельник": ["Каша овсяная", "Суп куриный с лапшой", "Котлета с пюре"],
  "Вторник": ["Омлет", "Борщ", "Рыба с рисом"],
  "Среда": ["Сырники", "Суп гороховый", "Плов"],
  "Четверг": ["Каша рисовая", "Щи", "Тефтели с гречкой"],
  "Пятница": ["Блины", "Рассольник", "Макароны с курицей"]
};

const pages = {
  diary: () => `<div class="card"><h1>Электронный дневник</h1><p>Вы не вошли в аккаунт, войдите чтобы увидеть свою успеваемость</p></div>`,
  lessons: () => `<h1>Расписание уроков</h1>
    <div class="card new"><h3>Недавние изменения</h3>${changes.map(c => item(c[0], c[1])).join("")}</div>
    <select id="grade">${[5,6,7,8,9,10,11].map(n => `<option>${n}</option>`).join("")}</select>
    <select id="letter">${["А","Б","В","Г"].map(l => `<option>${l}</option>`).join("")}</select>
    <div id="week"></div>`,
  library: () => `<div class="banner"><h1>Школьная библиотека</h1><div>Пн–Пт с 9:00 до 17:00, кабинет 105</div></div>` + card("Каталог", books),
  food: () => `<h1>Расписание столовой</h1>` + card("Время питания", [["Завтрак, 5–7 классы", "9:15"], ["Завтрак, 8–11 классы", "10:15"], ["Обед", "12:00–14:00"]])
    + Object.entries(menu).map(([day, m]) => card(day, [["Завтрак", m[0]], ["Первое", m[1]], ["Второе", m[2]]])).join(""),
  olymp: () => `<h1>Олимпиады</h1>` + card("Ближайшие", [["Математика, 5–11 классы", "18 января 2027"], ["Информатика, 8–11 классы", "25 января 2027"], ["Русский язык, 5–11 классы", "3 февраля 2027"], ["Физика, 7–11 классы", "15 февраля 2027"]])
    + card("Наши призёры", [["Информатика", "Никита Громов"], ["Математика", "Полина Кузнецова"], ["Литература", "Дарья Лисицына"]])
};

const id = new URLSearchParams(location.search).get("p");
$("page").innerHTML = (pages[id] || pages.diary)();

// расписание собирается автоматически: своё для каждого класса и буквы
function week() {
  const n = +$("grade").value, l = $("letter").selectedIndex;
  const subjects = ["Математика", "Русский язык", "Литература", "Английский язык", "История", "Биология", "География", "Физкультура", "Информатика"]
    .concat(n >= 7 ? ["Физика"] : ["Музыка"], n >= 8 ? ["Химия"] : ["ИЗО"]);
  const times = ["8:30", "9:25", "10:30", "11:30", "12:30", "13:25"];
  $("week").innerHTML = Object.keys(menu).map((day, d) =>
    card(day, times.slice(0, n < 8 ? 5 : 6).map((t, i) => [t, subjects[(n + l * 3 + d * 4 + i) % subjects.length]]))).join("");
}
if (id === "lessons") { $("grade").onchange = $("letter").onchange = week; week(); }

// ===== ПОИСК В ШАПКЕ =====
function search() {
  const q = $("search-input").value.trim().toLowerCase();
  const found = q ? people.filter(x => (x.name + " " + x.info).toLowerCase().includes(q)) : [];
  $("search-results").innerHTML = found.map(x =>
    `<div class="row"><div><div class="name">${x.name}</div><div class="muted">${x.info}</div></div></div>`).join("")
    || `<div class="search-empty">${q ? "Никого не найдено" : "Введите имя, класс или должность"}</div>`;
}
$("search-btn").onclick = e => { e.stopPropagation(); $("search-panel").classList.toggle("open"); search(); $("search-input").focus(); };
$("search-input").oninput = search;
$("search-panel").onclick = e => e.stopPropagation();
document.addEventListener("click", () => $("search-panel").classList.remove("open"));
