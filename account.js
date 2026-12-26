(function () {
  const API = "https://school-auth.loudriver623.workers.dev";
  const me = document.getElementById("me");
  const get = () => { try { return localStorage.getItem("token"); } catch { return null; } };

  async function api(path, body) {
    const r = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", authorization: "Bearer " + (get() || "") },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    return data;
  }

  // уменьшаем фото до квадрата 256×256
  function shrink(file) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = c.height = 256;
        const side = Math.min(img.width, img.height);
        c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
        URL.revokeObjectURL(img.src);
        ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = fail;
      img.src = URL.createObjectURL(file);
    });
  }

  function show(u) {
    me.innerHTML = `
      <div class="card"><img class="ava" alt="Моё фото"><h1></h1><div class="role" hidden></div>
        <div id="view"></div>
        <button type="button" class="btn primary" id="edit">✏️ Редактировать профиль</button></div>
      <form class="card" hidden>
        <label>Моё фото<input type="file" accept="image/*"></label>
        <label>Имя<input name="name" maxlength="40" required></label>
        <label>Класс или должность<input name="info" maxlength="40"></label>
        <label>Увлечения<input name="hobbies" maxlength="100"></label>
        <label>О себе<textarea name="about" rows="4" maxlength="500"></textarea></label>
        <button class="btn primary">Сохранить</button>
        <p role="status"></p>
      </form>
      <button type="button" class="btn" id="out">Выйти из аккаунта</button>`;
    const form = me.querySelector("form"), ava = me.querySelector(".ava"), status = me.querySelector("[role=status]");
    let avatar = u.avatar;
    const title = () => {
      me.querySelector("h1").textContent = u.name;
      if (u.avatar) ava.src = u.avatar; else ava.removeAttribute("src");
      const view = me.querySelector("#view");
      view.textContent = "";
      [["Класс или должность", u.info], ["Увлечения", u.hobbies], ["О себе", u.about]].forEach(([k, v]) => {
        const h = document.createElement("h3"), p = document.createElement("p");
        h.textContent = k;
        p.textContent = v || "Пока не заполнено";
        view.append(h, p);
      });
    };
    title();
    me.querySelector("#edit").onclick = () => { form.hidden = !form.hidden; };
    if (u.role) {
      const r = me.querySelector(".role");
      r.textContent = "👑 " + u.role;
      r.hidden = false;
    }
    ["name", "info", "hobbies", "about"].forEach(n => form.elements.namedItem(n).value = u[n] || "");

    form.querySelector("[type=file]").onchange = async e => {
      if (!e.target.files[0]) return;
      try {
        avatar = await shrink(e.target.files[0]);
        ava.src = avatar;
        status.textContent = "Нажмите «Сохранить»";
      } catch { status.textContent = "Не получилось открыть фото, выберите JPG или PNG"; }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const data = { ...Object.fromEntries(new FormData(form)), avatar };
      try {
        await api("/profile", data);
        Object.assign(u, data, { name: data.name.trim() });
        title();
        form.hidden = true;
        status.textContent = "Сохранено ✓";
      } catch (x) { status.textContent = x.message; }
    };
    me.querySelector("#out").onclick = async () => {
      try { await api("/logout", {}); } catch {}
      try { localStorage.removeItem("token"); } catch {}
      location.href = "index.html";
    };
  }

  api("/me").then(show).catch(() => {
    me.innerHTML = '<div class="card">Не удалось открыть профиль. Нажмите «Войти» вверху или попробуйте позже.</div>';
  });
})();

const $ = id => document.getElementById(id);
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
