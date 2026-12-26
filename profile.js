// ===== СВОИ ДАННЫЕ ДЛЯ КОНКРЕТНОГО ЧЕЛОВЕКА =====
// Всё, что тут не указано, подставится само. Пример:
const custom = {
  "Никита Громов": { tags: ["Геймер", "Футбол", "IT"], about: "Люблю игры, футбол и технологии." }
};

const $ = id => document.getElementById(id);
const wanted = new URLSearchParams(location.search).get("n");
const p = people.find(x => x.name === wanted);

// число из имени: у каждого человека свои, но постоянные данные
const seed = [...(p ? p.name : "")].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 100003, 7);
const pick = (list, k = 0) => list[(seed + k) % list.length];

function email(name) {
  const abc = "абвгдежзийклмнопрстуфхцчшщъыьэюя";
  const lat = "a b v g d e zh z i y k l m n o p r s t u f h ts ch sh sch _ y _ e yu ya".split(" ");
  return name.toLowerCase().replace(/ё/g, "е").split(" ").slice(0, 2)
    .map(w => [...w].map(c => (lat[abc.indexOf(c)] || "").replace("_", "")).join("")).join(".") + "@school.example";
}

const line = (k, v) => `<div class="pf-line"><span>${k}</span><span>${v}</span></div>`;
const meter = (k, v) => `<div>${k} <span class="muted">${v}%</span></div><div class="meter"><i style="width:${v}%"></i></div>`;

function show() {
  if (!p) {
    $("profile").innerHTML = '<div class="card">Такого человека нет. <a class="btn" href="people.html">Открыть список</a></div>';
    return;
  }
  const student = p.group === "ученик";
  const grade = parseInt(p.info) || 9;
  const own = custom[p.name] || {};
  const tags = own.tags || (student
    ? [pick(["Футбол", "Рисование", "Музыка", "Шахматы"]), pick(["IT", "Танцы", "Книги", "Плавание"], 3)]
    : [p.group === "учитель" ? "Педагог" : "Команда школы"]);
  const about = own.about || (student
    ? pick(["Люблю учиться и участвовать в школьной жизни.", "Увлекаюсь спортом и новыми технологиями.", "Мне нравятся проекты и командная работа."])
    : "Работаю в нашей школе. " + p.info + ".");
  const birth = String(1 + seed % 28).padStart(2, "0") + "." + String(1 + seed % 12).padStart(2, "0") + "."
    + (student ? 2019 - grade : 1965 + seed % 30);

  const tabs = student ? {
    "Информация": line("Класс", p.info) + line("Средний балл", (3.8 + seed % 12 / 10).toFixed(1)) + line("Статус", p.status),
    "Успеваемость": ["Математика", "Русский язык", "Английский"].map((s, i) => line(s, pick([5, 4, 5, 4, 3], i))).join(""),
    "Кружки и мечты": line("Кружок", pick(["Робототехника", "Театральная студия", "Волейбол", "Медиацентр"]))
      + line("Любимая книга", pick(["«Два капитана»", "«Маленький принц»", "«Таинственный остров»"], 1))
      + line("Кем хочет стать", pick(["Программист", "Врач", "Инженер", "Дизайнер", "Журналист"], 2))
  } : {
    "Информация": line("Должность", p.info) + line("Стаж, лет", 3 + seed % 22) + line("Статус", p.status),
    "Кабинет и приём": line("Кабинет", 101 + seed % 40) + line("Часы приёма", "Пн–Пт, 14:00–16:00")
  };

  document.title = p.name + " | Школа №1";
  $("profile").innerHTML = `
    <section class="card">
      <div class="pf-top">
        <div class="pf-photo">${p.name.split(" ").slice(0, 2).map(w => w[0]).join("")}
          ${p.photo ? `<img src="${p.photo}" alt="${p.name}" onerror="this.remove()">` : ""}</div>
        <div class="pf-main">
          <h1>${p.name}</h1>
          <div class="muted">${p.info}</div>
          <div>${tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>
          ${line("Дата рождения", own.birth || birth)}
          ${line("Email", email(p.name))}
          <p><button class="btn" id="msg">Написать сообщение</button></p>
        </div>
      </div>
      <h3>О себе</h3><p>${about}</p>
    </section>
    <section class="card"><div class="tabs" id="tabs"></div><div id="tab"></div></section>`;

  Object.keys(tabs).forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      $("tab").innerHTML = tabs[name];
      document.querySelectorAll("#tabs button").forEach(x => x.classList.toggle("on", x === b));
    };
    $("tabs").appendChild(b);
    if (i === 0) b.click();
  });
  $("msg").onclick = e => e.target.textContent = "Чат скоро появится";

  $("side").innerHTML = `
    <div class="card"><h3>Достижения</h3><p>🏆 ${student
      ? pick(["Призёр школьной олимпиады", "Участник спортивных соревнований", "Победитель конкурса проектов"])
      : "Благодарность школы за хорошую работу"}</p></div>
    ${student ? `<div class="card"><h3>Любимые предметы</h3>${
      ["Информатика", "Физика", "Математика"].map((s, i) => meter(s, 70 + (seed + i * 11) % 29)).join("")}</div>` : ""}
    <div class="card"><h3>Фотографии</h3><div class="gallery3">${
      ["school2", "school3", "park1"].map(f => `<img src="about/${f}.jpg" alt="" onerror="this.remove()">`).join("")}</div></div>`;
}
show();

// лента активности, чтобы страница не была пустой
if (p) $("profile").insertAdjacentHTML("beforeend", `<section class="card"><h3>Недавняя активность</h3>${
  (p.group === "ученик"
    ? [["Вчера", "Отметил(а) новость в ленте школы"], ["3 дня назад", "Записался(ась) в библиотеку за новой книгой"], ["Неделю назад", "Участие в школьном мероприятии"]]
    : [["Вчера", "Обновлено расписание приёма"], ["3 дня назад", "Участие в педсовете"], ["Неделю назад", "Помощь в организации праздника"]])
  .map(x => line(x[0], x[1])).join("")}</section>`);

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
$("vote").onclick = () => $("poll-result").textContent = "Спасибо! Голос учтён ✓";
