// ===== ПРОФИЛЬ: мой (profile.html), чужой (?id=5) и из списка школы (?n=Имя) =====
const API = "https://school-auth.loudriver623.workers.dev";
const custom = { "Никита Громов": { hobbies: "Геймер, Футбол, IT", about: "Люблю игры, футбол и технологии." } };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const params = new URLSearchParams(location.search);
let token = "";
try { token = localStorage.getItem("token") || ""; } catch {}

async function api(path, body) {
  const r = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", authorization: "Bearer " + token },
    body: body ? JSON.stringify(body) : undefined
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d;
}

const line = (k, v) => `<div class="pf-line"><span>${k}</span><span>${esc(v || "не указано")}</span></div>`;
const rows = text => String(text || "").split("\n").filter(s => s.trim());

function status(u) {
  if (u.data.status) return u.data.status;
  return Date.now() - u.last_seen < 5 * 60000 ? "В сети" : "Не в сети";
}
function seen(t) {
  if (!t) return "давно не заходил(а)";
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 5) return "сейчас на сайте";
  if (m < 60) return m + " мин. назад";
  if (m < 1440) return Math.floor(m / 60) + " ч. назад";
  return new Date(t).toLocaleDateString("ru-RU");
}

function render(u, mine) {
  const d = u.data, st = status(u);
  const dot = { "В сети": "#3ddc84", "Болеет": "#ff6b6b", "Отпуск": "#f5c542", "Удалённо": "#6ea8ff", "На месте": "#3ddc84" }[st] || "#8d99b5";
  const badge = `<span class="st"><i style="background:${dot}"></i>${esc(st)}</span>`;
  document.title = u.name + " | Свои";
  const tabs = {
    "Информация": line("Класс", u.info) + line("Классный руководитель", d.teacher) + line("Средний балл", d.average)
      + `<div class="pf-line"><span>Статус</span>${badge}</div>` + (u.last_seen != null ? line("Активность на сайте", seen(u.last_seen)) : ""),
    "Успеваемость": rows(d.grades).map(r => `<div class="pf-line">${esc(r)}</div>`).join("") || "<p class='muted'>Пока не заполнено</p>",
    "Достижения": rows(d.achievements).map(r => `<p>🏆 ${esc(r)}</p>`).join("") || "<p class='muted'>Пока нет</p>"
  };
  const subjects = [d.subject1, d.subject2, d.subject3].filter(Boolean);
  const hidden = u.hidden && !mine;

  $("profile").innerHTML = `
    <section class="card">
      <div class="pf-top">
        <div class="pf-photo">${esc(u.name.split(" ").map(w => w[0]).join("").slice(0, 2))}
          ${u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : ""}${hidden ? "" : badge}</div>
        <div class="pf-main">
          <h1>${esc(u.name)}</h1>
          <div class="muted">${esc(u.info)}</div>
          ${u.role ? `<span class="tag role">${esc(u.role)}</span>` : ""}
          ${(u.hobbies || "").split(",").filter(s => s.trim()).map(s => `<span class="tag">${esc(s.trim())}</span>`).join("")}
          ${hidden ? "<p class='muted'>🔒 Пользователь скрыл свой профиль</p>"
            : line("Дата рождения", d.birth) + line("Телефон", d.phone) + line("Email", d.email)
              + (u.tg_user ? `<div class="pf-line"><span>Telegram</span><span><a href="https://t.me/${esc(u.tg_user)}" target="_blank" rel="noopener">@${esc(u.tg_user)}</a>${mine && d.hidetg ? " (скрыт от других)" : ""}</span></div>` : "")}
          <p>${mine ? `<button class="btn" id="edit">✏️ Редактировать</button> <button class="btn" id="out">Выйти</button> <button class="btn" id="tg">${u.linked ? "Telegram привязан ✓" : "Привязать Telegram"}</button>`
            : `<button class="btn" id="msg">Написать сообщение</button>`}</p>
        </div>
      </div>
      ${hidden ? "" : `<h3>О себе</h3><p>${esc(u.about || "Пока не заполнено")}</p>`}
    </section>
    <div id="editor"></div>
    ${hidden ? "" : `<section class="card"><div class="tabs" id="tabs"></div><div id="tab"></div></section>`}`;

  $("side").innerHTML = hidden ? "" : `
    <div class="card"><h3>🏆 Достижения</h3><p>${esc(rows(d.achievements)[0] || "Пока нет")}</p></div>
    <div class="card"><h3>Любимые предметы</h3>${subjects.map((s, i) => `<p>${["🥇 1", "🥈 2", "🥉 3"][i]} место: ${esc(s)}</p>`).join("") || "<p class='muted'>Пока не выбраны</p>"}</div>
    ${u.id ? `<div class="card"><h3>Этот ученик: ${["🤓 Отличник", "⚽ Спортсмен", "🎨 Художник", "🎮 Геймер", "😂 Душа компании", "😴 Соня", "💻 Айтишник", "🎤 Звезда сцены", "📋 Активист", "🥐 Гурман"][u.test] || "ещё не проходил тест"}</h3>
      ${mine ? `<a class="btn" href="test.html">Пройти тест</a>` : ""}</div>` : ""}
    <div class="card"><h3>Фотографии</h3><div class="gallery3">${(u.photos || []).map(s => `<img src="${esc(s)}" alt="">`).join("")}</div>
      ${(u.photos || []).length ? "" : "<p class='muted'>Фото пока нет</p>"}</div>`;

  if (!hidden) Object.keys(tabs).forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      $("tab").innerHTML = tabs[name];
      document.querySelectorAll("#tabs button").forEach(x => x.classList.toggle("on", x === b));
    };
    $("tabs").appendChild(b);
    if (i === 0) b.click();
  });

  if (!mine) { $("msg").onclick = e => e.target.textContent = "Чат скоро появится"; return; }
  $("edit").onclick = () => editor(u);
  $("tg").onclick = async () => {
    try {
      const { code } = await api("/tg-code", {});
      popup(`<h3>Привязка Telegram</h3><p>Отправь нашему боту это сообщение (код работает 10 минут):</p>
        <p style="font:20px monospace;user-select:all">/link ${esc(code)}</p><p class="muted">Закрыть: клик мимо окна или Esc</p>`);
    } catch (x) { popup(`<p>${esc(x.message)}</p>`); }
  };
  $("out").onclick = async () => {
    try { await api("/logout", {}); } catch {}
    try { localStorage.removeItem("token"); } catch {}
    location.href = "index.html";
  };
}

// уменьшаем фото перед отправкой (сервер принимает не больше ~100 КБ)
function shrink(file, size, square) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const side = Math.min(img.width, img.height);
      const sw = square ? side : img.width, sh = square ? side : img.height;
      const k = Math.min(1, size / Math.max(sw, sh));
      c.width = sw * k; c.height = sh * k;
      c.getContext("2d").drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
      let q = 0.85, out = c.toDataURL("image/jpeg", q);
      while (out.length >= 150000 && q > 0.3) out = c.toDataURL("image/jpeg", q -= 0.1);
      URL.revokeObjectURL(img.src);
      // если всё ещё тяжёлое, уменьшаем размер и пробуем снова
      if (out.length >= 150000) return shrink(file, size * 0.8, square).then(ok, fail);
      ok(out);
    };
    img.onerror = fail;
    img.src = URL.createObjectURL(file);
  });
}

function editor(u) {
  if ($("editor").innerHTML) { $("editor").innerHTML = ""; return; }
  const d = u.data;
  let avatar = u.avatar || "", photos = [...(u.photos || [])];
  const input = (n, label, v, max) => `<label>${label}<input name="${n}" value="${esc(v)}" maxlength="${max}"></label>`;
  const area = (n, label, v) => `<label>${label}<textarea name="${n}" rows="3" maxlength="500">${esc(v)}</textarea></label>`;
  $("editor").innerHTML = `<form class="card">
    <label><input type="checkbox" name="open" ${d.hidden ? "" : "checked"}> Показывать мой профиль всем</label>
    <label><input type="checkbox" name="showtg" ${d.hidetg ? "" : "checked"}> Показывать мой Telegram в профиле</label>
    <label>Фото профиля<input type="file" id="ava" accept="image/*"></label>
    <label>Мои фотографии (до 6)<input type="file" id="add" accept="image/*" multiple></label>
    <div class="gallery3" id="mine"></div>
    ${input("info", "Класс", u.info, 40)}${input("hobbies", "Увлечения (через запятую)", u.hobbies, 100)}
    ${input("birth", "Дата рождения", d.birth, 20)}${input("phone", "Телефон", d.phone, 25)}${input("email", "Email", d.email, 60)}
    ${area("about", "О себе", u.about)}
    ${input("teacher", "Классный руководитель", d.teacher, 60)}${input("average", "Средний балл", d.average, 5)}
    <label>Статус<select name="status">${[["", "Автоматически (в сети / не в сети)"], ["Болеет"], ["Отпуск"], ["Удалённо"]]
      .map(([v, t]) => `<option value="${v}" ${v === (d.status || "") ? "selected" : ""}>${t || v}</option>`).join("")}</select></label>
    ${area("grades", "Успеваемость (по строчке: Математика: 5)", d.grades)}
    ${area("achievements", "Достижения (каждое с новой строки)", d.achievements)}
    ${input("subject1", "Любимый предмет, 1 место", d.subject1, 40)}${input("subject2", "2 место", d.subject2, 40)}${input("subject3", "3 место", d.subject3, 40)}
    <button class="btn primary">Сохранить</button> <button type="button" class="btn" id="close-edit">Закрыть</button> <span role="status" id="msg"></span></form>`;
  const form = $("editor").firstElementChild;

  const draw = () => {
    $("mine").innerHTML = photos.map((s, i) => `<button type="button" data-i="${i}" title="Удалить"><img src="${esc(s)}" alt="">✕</button>`).join("");
  };
  $("mine").onclick = e => {
    const b = e.target.closest("button");
    if (b) { photos.splice(b.dataset.i, 1); draw(); }
  };
  draw();
  const bad = () => $("msg").textContent = "Не получилось открыть фото, выбери JPG или PNG";
  $("ava").onchange = async e => {
    if (!e.target.files[0]) return;
    try { avatar = await shrink(e.target.files[0], 300, true); $("msg").textContent = "Нажми «Сохранить»"; } catch { bad(); }
  };
  $("add").onchange = async e => {
    try {
      for (const f of [...e.target.files].slice(0, 6 - photos.length)) photos.push(await shrink(f, 800));
      draw();
      $("msg").textContent = "Нажми «Сохранить»";
    } catch { bad(); }
    e.target.value = "";
  };

  form.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const { info, hobbies, about, open, showtg, ...data } = f;
    data.hidetg = showtg ? "" : "1";
    data.hidden = open ? "" : "1";
    try {
      await api("/profile", { info, hobbies, about, data, avatar, photos });
      render(await api("/me"), true);
    } catch (x) { $("msg").textContent = x.message; }
  };
}

const wanted = params.get("n"), id = params.get("id");
const fail = text => $("profile").innerHTML = `<div class="card">${esc(text)} <a class="btn" href="people.html">Открыть список</a></div>`;

if (wanted) {
  const p = people.find(x => x.name === wanted);
  if (p) render({ name: p.name, info: p.info, avatar: p.photo, data: { status: p.status }, ...custom[p.name] });
  else fail("Такого человека нет.");
} else if (id) {
  api("/user?id=" + encodeURIComponent(id)).then(u => render(u)).catch(x => fail(x.message));
} else {
  api("/me").then(u => render(u, true)).catch(() => fail("Нажми «Войти», чтобы открыть свой профиль."));
}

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

// ===== ОКНА: вопрос перед выходом из редактора и просмотр фото =====
function popup(html) {
  const box = document.createElement("dialog");
  box.className = "popup";
  box.innerHTML = html;
  box.onclose = () => box.remove();
  box.onclick = e => { e.stopPropagation(); if (e.target === box) box.close(); };
  document.body.appendChild(box);
  box.showModal();
  return box;
}
const editing = () => $("editor")?.firstElementChild;

document.addEventListener("click", e => {
  const target = e.target.closest("a[href], #edit, #close-edit, #out, .login");
  if (!target || !editing()) return;
  e.preventDefault();
  e.stopPropagation();
  const box = popup(`<h3>Вы сохранили изменения?</h3><button class="btn" id="yes">Да, выйти</button> <button class="btn" id="no">Нет, остаться</button>`);
  box.querySelector("#no").onclick = () => box.close();
  box.querySelector("#yes").onclick = () => {
    box.close();
    $("editor").innerHTML = "";
    if (target.id !== "edit" && target.id !== "close-edit") target.click();
  };
}, true);
// закрытие вкладки: тут браузер показывает только свой стандартный вопрос
window.addEventListener("beforeunload", e => { if (editing()) { e.preventDefault(); e.returnValue = ""; } });

document.addEventListener("click", e => {
  if (!e.target.matches(".gallery3 img") || e.target.closest("#mine")) return;
  const list = [...e.target.parentElement.querySelectorAll("img")].map(i => i.src);
  let i = list.indexOf(e.target.src);
  const box = popup(`<img alt=""><div><button class="btn" id="prev">‹</button> <button class="btn" id="shut">Закрыть</button> <button class="btn" id="next">›</button></div>`);
  const show = step => { i = (i + step + list.length) % list.length; box.querySelector("img").src = list[i]; };
  box.querySelector("#prev").onclick = () => show(-1);
  box.querySelector("#next").onclick = () => show(1);
  box.querySelector("#shut").onclick = () => box.close();
  box.onkeydown = k => { if (k.key === "ArrowLeft") show(-1); if (k.key === "ArrowRight") show(1); };
  show(0);
});
