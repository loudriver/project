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

// ===== ЗАРЕГИСТРИРОВАННЫЕ НА СТРАНИЦЕ «НАШИ» =====
(function () {
  const grid = document.getElementById("pgrid");
  if (!grid) return;
  const add = (parent, tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  fetch("https://school-auth.loudriver623.workers.dev/users")
    .then(r => r.ok ? r.json() : [])
    .then(list => {
      if (!list.length) return;
      const section = document.createElement("section");
      section.style.marginBottom = "24px";
      add(section, "h2", "", "Зарегистрированные");
      const wrap = add(section, "div", "");
      wrap.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px";
      list.forEach(u => {
        const c = add(wrap, "div", "card");
        c.style.cssText = "margin:0;text-align:center";
        const img = add(c, u.avatar ? "img" : "div", "");
        img.style.cssText = "width:96px;height:96px;border-radius:50%;object-fit:cover;background:#26335f;margin:0 auto;display:block";
        if (u.avatar) { img.src = u.avatar; img.alt = u.name; }
        add(c, "h3", "", u.name);
        if (u.role) add(c, "div", "", "👑 " + u.role).style.cssText = "color:#f5c542;font-weight:700";
        [u.info, u.hobbies, u.about].forEach(t => { if (t) add(c, "p", "", t).style.overflowWrap = "anywhere"; });
      });
      grid.before(section);
    })
    .catch(() => {});
})();
