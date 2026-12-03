// Логика страницы «О школе». Данные (люди, числа) лежат в data.js

// включаем плавное появление блоков (см. about.css, правило .js .reveal)
document.documentElement.classList.add("js");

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

// ===== СЧЁТЧИКИ =====
document.getElementById("count-students").textContent = classSize;
document.getElementById("count-teachers").textContent = teachers;

// ===== СВЕЖАЯ НОВОСТЬ СЛЕВА =====
(function () {
  const box = document.getElementById("mini-news");
  const n = news.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  if (!n) { box.remove(); return; }
  box.href = "news.html?id=" + n.id;
  box.innerHTML = `
    <div class="mini-news-img"><img alt=""></div>
    <div class="mini-news-title">${n.title}</div>
    <div class="mini-news-date">${formatDate(n.date)}</div>`;
  const img = box.querySelector("img");
  img.style.objectPosition = "center 20%";
  loadPhoto(img, n.folder, n.photos[0]);
})();

// ===== ФОТОГРАФИИ НА СТРАНИЦЕ =====
// Кладём фото в папку about рядом с about.html.
// Названия файлов: school2, school3, school4, park1, park2 (и по желанию hero для баннера).
// Расширение любое: jpg, jpeg, png, webp.
const ABOUT_FOLDER = "about";
const EXTS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"];

function tryLoad(name, onFound, onFail) {
  let i = 0;
  const next = () => {
    if (i >= EXTS.length) { onFail(); return; }
    const test = new Image();
    const src = ABOUT_FOLDER + "/" + name + "." + EXTS[i++];
    test.onload = () => onFound(src);
    test.onerror = next;
    test.src = src;
  };
  next();
}

document.querySelectorAll("figure[data-photo]").forEach(fig => {
  const name = fig.dataset.photo;
  const ph = fig.querySelector(".ph");
  const img = fig.querySelector("img");
  tryLoad(name, src => { img.src = src; }, () => {
    img.remove();
    fig.classList.add("nophoto");
    ph.dataset.name = ABOUT_FOLDER + "/" + name + ".jpg";
  });
});

// фото здания на фон верхнего баннера (если файл about/hero.* есть)
tryLoad("hero", src => {
  const hero = document.querySelector(".about-hero");
  hero.style.background =
    "linear-gradient(90deg, rgba(15,20,32,0.88) 0%, rgba(15,20,32,0.45) 100%), url('" + src + "') center / cover";
}, () => {});

// ===== ПЛАВНОЕ ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ =====
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add("in"));
}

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