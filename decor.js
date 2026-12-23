// ===== НОВОГОДНИЕ СЦЕНКИ: «Наши», «О школе», «Новости» =====
(function () {
  // ---------- рисунки (каждый растёт вверх от точки 0,0) ----------
  const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;

  const fir = () => rect(-4, -16, 8, 16, "#5a3a26") +
    shape("M0 -70 L-34 -14 H34 Z", "#1b4f37") + shape("M0 -96 L-25 -48 H25 Z", "#277050") +
    shape("M0 -96 L-9 -79 L0 -82 L9 -79 Z", "#f3f7ff");

  const penguin = () => shape("M-24 0 C-34 -40 -24 -80 0 -80 C24 -80 34 -40 24 0 Z", "#232a3f") +
    shape("M-15 -4 C-20 -36 -12 -54 0 -54 C12 -54 20 -36 15 -4 Z", "#f3f7ff") +
    circle(-7, -63, 3, "#fff") + circle(7, -63, 3, "#fff") + shape("M-6 -57 H6 L0 -48 Z", "#f08a24") +
    shape("M-18 -73 Q0 -104 18 -73 Z", "#d94f4f") + circle(0, -90, 6, "#f3f7ff") +
    rect(-18, 0, 13, 5, "#f08a24") + rect(5, 0, 13, 5, "#f08a24");

  const house = color => rect(-40, -55, 80, 55, color) + shape("M-50 -52 L0 -96 L50 -52 Z", "#8d3b3b") +
    shape("M-50 -52 L0 -96 L50 -52 L38 -54 L0 -86 L-38 -54 Z", "#f3f7ff") +
    rect(-28, -42, 18, 18, "#ffd27a") + rect(10, -42, 18, 18, "#ffd27a") + rect(-8, -22, 16, 22, "#3a2a22");

  const gifts = () => rect(-30, -28, 32, 28, "#d94f4f") + rect(-17, -28, 6, 28, "#f5c542") +
    rect(6, -20, 24, 20, "#4d8be0") + rect(15, -20, 6, 20, "#f3f7ff") +
    circle(-18, -31, 5, "#f5c542") + circle(-10, -31, 5, "#f5c542");

  // сани Деда Мороза с оленем (летят по небу)
  const santa = () => `<path d="M-60 -8 Q-62 14 -40 14 H0 Q16 14 16 0" fill="none" stroke="#f5c542" stroke-width="3"/>` +
    shape("M-58 -18 Q-52 8 -30 8 H4 V-10 H-36 Z", "#c0392b") + circle(-46, -26, 14, "#8d6a45") +
    circle(-20, -22, 11, "#d94f4f") + circle(-20, -36, 8, "#f2c7a5") + circle(-20, -31, 6, "#f3f7ff") +
    shape("M-29 -40 L-14 -54 L-12 -40 Z", "#d94f4f") +
    `<path d="M4 -6 L58 -14" stroke="#f5c542" stroke-width="2"/>` +
    `<ellipse cx="76" cy="-12" rx="22" ry="11" fill="#8a5a35"/>` + circle(100, -28, 9, "#8a5a35") +
    circle(109, -27, 3.5, "#ff5c5c") +
    `<path d="M66 -4 L58 14 M86 -4 L96 14 M92 -18 L100 -28 M98 -36 L92 -52 M100 -36 L110 -50" stroke="#8a5a35" stroke-width="4" stroke-linecap="round"/>`;

  // ---------- что показывать на какой странице: [место по ширине 0..1, рисунок, размер] ----------
  const PAGES = {
    people: [[.05, fir, 1.3], [.18, penguin, 1.2], [.25, penguin, .9], [.31, penguin, .7], [.50, gifts, 1.2],
             [.68, penguin, 1.1], [.74, penguin, .75], [.93, fir, 1.6]],
    about: [[.05, fir, 1.6], [.16, () => house("#e8a84c"), 1.2], [.29, fir, 1], [.42, () => house("#4d6fb5"), 1.5],
            [.58, gifts, 1], [.70, () => house("#c96a4a"), 1.1], [.82, fir, 1.2], [.92, () => house("#5f9a7a"), 1]],
    news: [[.06, fir, 1.5], [.14, fir, 1], [.32, gifts, 1.3], [.50, fir, 1.8], [.62, gifts, 1],
           [.80, penguin, 1], [.93, fir, 1.3]]
  };

  const page = Object.keys(PAGES).find(p => location.pathname.includes(p));
  if (!page) return;

  function build() {
    document.querySelectorAll(".scene").forEach(s => s.remove());
    document.body.style.paddingBottom = "0px";
    if (window.innerWidth < 900) return;   // на телефоне не рисуем

    const W = document.documentElement.clientWidth, H = 260;
    let art = "";
    for (let i = 0; i < 30; i++) art += circle((i * 397) % W, (i * 53) % 150, 1 + i % 2, "rgba(255,255,255,.6)");
    if (page === "news") {
      art += `<g><animateTransform attributeName="transform" type="translate" from="-140 90" to="${W + 90} 60" dur="22s" repeatCount="indefinite"/>${santa()}</g>`;
    }
    PAGES[page].forEach(([x, draw, size]) => {
      art += `<g transform="translate(${x * W} ${H - 14}) scale(${size})">${draw()}</g>`;
    });
    art += shape(`M0 ${H} V${H - 16} Q${W * .25} ${H - 30} ${W * .5} ${H - 14} T${W} ${H - 18} V${H} Z`, "#e9f0fb");

    const div = document.createElement("div");
    div.className = "scene";
    div.style.height = H + "px";
    div.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${art}</svg>`;
    document.body.appendChild(div);
    document.body.style.paddingBottom = H + "px";   // чтобы внизу страницы сценку было видно
  }

  build();
  let timer;
  window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(build, 300); });
})();
