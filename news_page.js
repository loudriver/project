// Логика страницы «Новости». Сами новости лежат в news.js

function initials(name) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function rowHTML(p) {
  const img = p.photo ? `<img src="${p.photo}" alt="" onerror="this.remove()">` : "";
  return `
    <div class="avatar">${initials(p.name)}${img}</div>
    <div class="info"><div class="name">${p.name}</div><div class="class">${p.info}</div></div>
    <div class="status"><span class="dot ${colors[p.status]}"></span>
      <span class="status-text">${p.status}</span></div>`;
}

document.getElementById("count-students").textContent = classSize;
document.getElementById("count-teachers").textContent = teachers;
document.getElementById("count-cooks").textContent = cooks;
document.getElementById("count-guards").textContent = guards;

const sortedNews = news.slice().sort((a, b) => b.date.localeCompare(a.date));
const allBox = document.getElementById("all-news");
const catsBox = document.getElementById("cats");

function newsLink(n, cls, html) {
  const a = document.createElement("a");
  a.className = cls;
  a.href = "news.html?id=" + n.id;
  a.innerHTML = html;
  const img = a.querySelector("img");
  img.style.objectPosition = "center 20%";
  loadPhoto(img, n.folder, n.photos[0]);
  return a;
}

// список с фильтром по категории
function showList(cat) {
  allBox.innerHTML = "";
  sortedNews.filter(n => cat === "Все новости" || n.category === cat).forEach(n => {
    allBox.appendChild(newsLink(n, "story", `
      <div class="story-img"><img alt=""></div>
      <div>
        <span class="badge">${n.category}</span>
        <h2>${n.title}</h2>
        <p>${n.text}</p>
        <div class="story-foot"><span>${formatDate(n.date)}</span><span class="more">Читать далее →</span></div>
      </div>`));
  });
  catsBox.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.textContent === cat));
}

// одна новость целиком (news.html?id=...)
function showOne(n) {
  catsBox.remove();
  document.title = n.title + " | Школа №1";
  allBox.innerHTML = `
    <article class="card full">
      <a href="news.html">← Все новости</a>
      <h2>${n.title}</h2>
      <div class="news-date">${formatDate(n.date)}</div>
      <p>${n.text}</p>
      <div class="gallery"></div>
    </article>`;
  n.photos.forEach(file => {
    const img = document.createElement("img");
    img.alt = n.title;
    allBox.querySelector(".gallery").appendChild(img);
    loadPhoto(img, n.folder, file);
  });
}

["Все новости", ...new Set(sortedNews.map(n => n.category))].forEach(cat => {
  const b = document.createElement("button");
  b.textContent = cat;
  b.addEventListener("click", () => showList(cat));
  catsBox.appendChild(b);
});

const current = news.find(n => n.id === new URLSearchParams(location.search).get("id"));
if (current) showOne(current); else showList("Все новости");

sortedNews.slice(0, 3).forEach(n => {
  document.getElementById("latest").appendChild(newsLink(n, "latest", `
    <div class="latest-img"><img alt=""></div>
    <div><b>${n.title}</b><span>${formatDate(n.date)}</span></div>`));
});

// ===== ПОИСК В ШАПКЕ =====
const searchBtn = document.getElementById("search-btn");
const searchPanel = document.getElementById("search-panel");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");

function runSearch() {
  const q = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = "";
  if (!q) {
    searchResults.innerHTML = '<div class="search-empty">Введите имя, класс или должность</div>';
    return;
  }
  const found = people.filter(p => (p.name + " " + p.info + " " + p.group).toLowerCase().includes(q));
  if (found.length === 0) {
    searchResults.innerHTML = '<div class="search-empty">Никого не найдено</div>';
    return;
  }
  found.forEach(p => {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = rowHTML(p);
    searchResults.appendChild(row);
  });
}

function closeSearch() { searchPanel.classList.remove("open"); }

searchBtn.addEventListener("click", e => {
  e.stopPropagation();
  searchPanel.classList.toggle("open");
  if (searchPanel.classList.contains("open")) { searchInput.focus(); runSearch(); }
});
searchInput.addEventListener("input", runSearch);
searchPanel.addEventListener("click", e => e.stopPropagation());
document.addEventListener("click", closeSearch);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSearch(); });

// ===== ОПРОС =====
document.getElementById("vote").addEventListener("click", () => {
  document.getElementById("poll-result").textContent = "Спасибо! Голос учтён ✓";
});