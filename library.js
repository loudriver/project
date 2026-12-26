const $ = id => document.getElementById(id);
$("s1").textContent = classSize;
$("s2").textContent = teachers;

// ===== КНИГИ: название, автор, раздел, цвет обложки =====
const books = [
  ["Обломов", "И. А. Гончаров", "Художественная", "#8a7a62"],
  ["Преступление и наказание", "Ф. М. Достоевский", "Художественная", "#4a4a32"],
  ["Война и мир", "Л. Н. Толстой", "Художественная", "#41607a"],
  ["Мастер и Маргарита", "М. А. Булгаков", "Художественная", "#7a2a22"],
  ["Евгений Онегин", "А. С. Пушкин", "Художественная", "#6d7486"],
  ["Алгебра, 9 класс", "Учебник", "Учебная", "#2f5d50"],
  ["Физика, 10 класс", "Учебник", "Учебная", "#35508c"],
  ["Краткая история времени", "С. Хокинг", "Научная", "#252b55"],
  ["Занимательная физика", "Я. И. Перельман", "Научная", "#7a5a20"],
  ["Толковый словарь", "С. И. Ожегов", "Другое", "#5b3a5e"]
];

$("profile").innerHTML = `
  <div class="banner">
    <div><h1>Библиотека</h1><div>Книги. Знания. Возможности.</div></div>
    <div class="hours">Режим работы:<br>Пн–Пт: 08:00 – 17:00</div>
  </div>
  <input id="q" placeholder="Поиск по книгам, авторам и категориям..." autocomplete="off">
  <div class="cats">${["Художественная", "Учебная", "Научная", "Другое"].map(c =>
    `<button data-c="${c}">${c === "Другое" ? c : c + " литература"}</button>`).join("")}</div>
  <div class="head"><h2 id="title">Популярные книги</h2><button class="btn small" id="all">Все книги →</button>
    <button class="arrow" id="prev" aria-label="Назад">←</button><button class="arrow" id="next" aria-label="Вперёд">→</button></div>
  <div class="books" id="books"></div>
  <div class="card"><h3>Как взять книгу?</h3><p>Просто найдите нужную книгу, обратитесь к библиотекарю или заполните форму на выдачу.</p>
    <button class="btn" id="more">Подробнее →</button></div>`;

$("side").innerHTML = `
  <div class="card"><h3>Актуальное</h3><div class="news-pic"></div><b>Новые поступления в библиотеку!</b><span class="muted">15 декабря 2026</span></div>
  <div class="card"><h3>График работы</h3><p>Понедельник – Пятница<br><b>08:00 – 17:00</b></p><p>Суббота, Воскресенье<br><span class="muted">Выходной</span></p></div>
  <div class="card"><h3>Контакты</h3><p>+7 (000) 000-00-00</p><p>г. Пушкино,<br>ул. Школьная, д. 1</p></div>`;

let cat = "";
function draw() {
  const q = $("q").value.trim().toLowerCase();
  const found = books.filter(b => (!cat || b[2] === cat) && b.join(" ").toLowerCase().includes(q));
  $("books").innerHTML = found.map(b =>
    `<div class="book"><div class="cover" style="background:${b[3]}">${b[0]}</div><b>${b[0]}</b><span>${b[1]}</span></div>`).join("")
    || '<div class="search-empty">Ничего не найдено</div>';
}
$("q").oninput = draw;
document.querySelectorAll(".cats button").forEach(b => b.onclick = () => {
  cat = cat === b.dataset.c ? "" : b.dataset.c;
  document.querySelectorAll(".cats button").forEach(x => x.classList.toggle("on", x.dataset.c === cat));
  draw();
});
$("all").onclick = () => $("all").textContent = $("books").classList.toggle("all") ? "Свернуть" : "Все книги →";
$("prev").onclick = () => $("books").scrollBy(-330, 0);
$("next").onclick = () => $("books").scrollBy(330, 0);
$("more").onclick = e => e.target.outerHTML = "<p>1. Найдите книгу в каталоге. 2. Подойдите к библиотекарю. 3. Верните книгу через 14 дней.</p>";
draw();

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
