(function () {
  const API = "https://school-auth.loudriver623.workers.dev";
  const btn = document.querySelector(".login");
  if (!btn) return;
  const get = () => { try { return localStorage.getItem("token"); } catch { return null; } };
  const set = t => { try { t ? localStorage.setItem("token", t) : localStorage.removeItem("token"); } catch {} };

  const style = document.createElement("style");
  style.textContent = `
    dialog.auth { background:#151b2b; color:#e8ecf5; border:1px solid #26335f; border-radius:16px; padding:24px; width:320px; max-width:90vw; box-sizing:border-box; }
    dialog.auth::backdrop { background:rgba(0,0,0,.6); }
    .auth input { width:100%; box-sizing:border-box; margin:0 0 10px; padding:12px; border-radius:10px; border:1px solid #2c3658; background:#0f1420; color:#e8ecf5; font-size:16px; }
    .auth .link { background:none; border:none; color:#6ea8ff; cursor:pointer; padding:10px 0 0; margin-right:16px; }
    .auth .err { color:#ff8080; min-height:20px; margin:0 0 8px; }`;
  document.head.appendChild(style);

  const box = document.createElement("dialog");
  box.className = "auth";
  box.innerHTML = `<form>
      <h3></h3>
      <input name="name" placeholder="Имя и фамилия" autocomplete="name">
      <input name="login" placeholder="Логин (латиницей)" autocomplete="username" required>
      <input name="password" type="password" placeholder="Пароль (от 8 символов)" required>
      <input name="code" placeholder="Код приглашения" autocomplete="off">
      <p class="err" role="alert"></p>
      <button class="btn primary"></button>
      <button type="button" class="link" id="swap"></button><button type="button" class="link" id="close">Закрыть</button>
    </form>`;
  document.body.appendChild(box);
  const form = box.querySelector("form"), err = box.querySelector(".err"), send = box.querySelector(".primary");
  let reg = false;

  function mode() {
    box.querySelector("h3").textContent = reg ? "Регистрация" : "Вход";
    send.textContent = reg ? "Зарегистрироваться" : "Войти";
    box.querySelector("#swap").textContent = reg ? "У меня есть аккаунт" : "Регистрация";
    ["name", "code"].forEach(n => { const i = form.elements.namedItem(n); i.hidden = !reg; i.required = reg; });
    err.textContent = "";
  }

  async function api(path, body) {
    const r = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", authorization: "Bearer " + (get() || "") },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json();
    if (!r.ok) throw Object.assign(new Error(data.error), { status: r.status });
    return data;
  }

  let user = null;
  function signedIn(name) {
    user = name;
    btn.textContent = "Профиль";
    if (!btn.parentElement.querySelector(".logout")) {
      const out = document.createElement("button");
      out.className = "login logout";
      out.textContent = "Выйти";
      out.onclick = async () => {
        try { await api("/logout", {}); } catch {}
        set(null);
        location.href = "index.html";
      };
      btn.after(out);
    }
    if (new URLSearchParams(location.search).get("p") === "diary") {
      const p = document.querySelector("#page p");
      if (p) p.textContent = name + ", вы вошли. Оценок пока нет.";
    }
  }

  btn.addEventListener("click", async () => {
    if (!user) { mode(); box.showModal(); return; }
    location.href = "account.html";
  });
  box.querySelector("#swap").onclick = () => { reg = !reg; mode(); };
  box.querySelector("#close").onclick = () => box.close();
  // клики внутри окна не должны открывать профили и закрывать поиск
  box.addEventListener("click", e => e.stopPropagation());

  form.addEventListener("submit", async e => {
    e.preventDefault();
    err.textContent = "";
    send.disabled = true;
    try {
      const data = await api(reg ? "/register" : "/login", Object.fromEntries(new FormData(form)));
      set(data.token);
      location.reload();
    } catch (x) {
      err.textContent = x.status ? x.message : "Нет связи с сервером";
      send.disabled = false;
    }
  });

  if (get()) api("/me").then(d => signedIn(d.name)).catch(x => { if (x.status === 401) set(null); });
})();

// ===== ЗАРЕГИСТРИРОВАННЫЕ И РОЛИ НА СТРАНИЦЕ «НАШИ» =====
(function () {
  const grid = document.getElementById("pgrid");
  if (!grid) return;
  const API = "https://school-auth.loudriver623.workers.dev";
  const colors = { "Creator": "#f5c542", "Main Admin": "#ff6b6b", "Admin": "#6ea8ff", "Candidate": "#3ddc84" };
  const icons = { "Creator": "👑", "Main Admin": "⭐", "Admin": "🛡️", "Candidate": "🌱" };
  let token = "";
  try { token = localStorage.getItem("token") || ""; } catch {}
  const headers = { "content-type": "application/json", authorization: "Bearer " + token };
  const add = (parent, tag, text, css) => {
    const el = parent.appendChild(document.createElement(tag));
    if (text) el.textContent = text;
    if (css) el.style.cssText = css;
    return el;
  };
  const getJSON = path => fetch(API + path, { headers }).then(r => r.ok ? r.json() : null).catch(() => null);

  Promise.all([getJSON("/users"), token ? getJSON("/me") : null]).then(([list, me]) => {
    if (!list || !list.length) return;
    const section = document.createElement("section");
    section.style.marginBottom = "24px";
    add(section, "h2", "Зарегистрированные");
    const bar = add(section, "div", "", "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px");
    const wrap = add(section, "div", "", "display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px");

    function draw(filter) {
      wrap.textContent = "";
      list.filter(u => !filter || u.role === filter).forEach(u => {
        const c = add(wrap, "div", "", "background:#151b2b;border-radius:16px;padding:20px;text-align:center;overflow-wrap:anywhere");
        const img = add(c, u.avatar ? "img" : "div", "", "width:96px;height:96px;border-radius:50%;object-fit:cover;background:#26335f;margin:0 auto;display:block");
        if (u.avatar) { img.src = u.avatar; img.alt = u.name; }
        add(c, "h3", u.name);
        c.style.cursor = "pointer";
        c.onclick = e => { if (!e.target.closest("select")) location.href = "profile.html?id=" + u.id; };
        if (u.role) add(c, "span", icons[u.role] + " " + u.role, "display:inline-block;padding:4px 12px;border-radius:999px;font-weight:700;color:#151b2b;background:" + colors[u.role]);
        [u.info, u.hobbies, u.about].forEach(t => { if (t) add(c, "p", t); });
      });
      if (!wrap.children.length) add(wrap, "p", "С этой ролью пока никого");
    }

    ["", ...Object.keys(colors)].forEach(r => {
      const b = add(bar, "button", r || "Все роли");
      b.className = "btn small";
      b.onclick = () => draw(r);
    });
    draw("");
    grid.before(section);
  });
})();

// ===== ОПРОС: один голос с одного аккаунта =====
{
  const card = document.querySelector(".card.poll");
  if (card) {
    const API = "https://school-auth.loudriver623.workers.dev";
    const options = ["😄 Друзья и общение", "📚 Интересные уроки", "🎉 Праздники и мероприятия", "⚽ Спорт и перемены"];
    card.querySelector(".q").textContent = "Что в школе самое лучшее?";
    const button = card.querySelector("#vote"), out = card.querySelector("#poll-result");
    card.querySelectorAll("label").forEach(l => l.remove());
    options.forEach(text => {
      const label = document.createElement("label"), radio = document.createElement("input");
      radio.type = "radio"; radio.name = "poll";
      label.append(radio, " " + text);
      button.before(label);
    });
    // без входа голосовать нельзя; кто уже голосовал, видит это сразу
    let saved = "";
    try { saved = localStorage.getItem("token") || ""; } catch {}
    if (!saved) {
      button.disabled = true;
      out.textContent = "Войдите в аккаунт, чтобы проголосовать";
    } else {
      fetch(API + "/poll", { headers: { authorization: "Bearer " + saved } }).then(r => r.json()).then(d => {
        if (d.mine === null) return;
        button.disabled = true;
        out.textContent = "Вы уже проголосовали";
      }).catch(() => {});
    }
    // перехватываем клик раньше старого кода «Голос учтён»
    document.addEventListener("click", async e => {
      if (e.target !== button) return;
      e.stopPropagation();
      const choice = [...card.querySelectorAll("input[name=poll]")].findIndex(r => r.checked);
      if (choice < 0) return out.textContent = "Выберите вариант";
      let token = "";
      try { token = localStorage.getItem("token") || ""; } catch {}
      if (!token) return out.textContent = "Войдите в аккаунт, чтобы проголосовать";
      button.disabled = true;
      try {
        const r = await fetch(API + "/vote", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + token }, body: JSON.stringify({ choice }) });
        const d = await r.json();
        out.textContent = r.ok ? "Спасибо! Голос учтён ✓" : d.error;
        button.disabled = r.ok || r.status === 409;
      } catch {
        out.textContent = "Нет связи, попробуйте ещё раз";
        button.disabled = false;
      }
    }, true);
  }
}
