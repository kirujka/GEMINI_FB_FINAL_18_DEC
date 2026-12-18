(() => {
  const state = {
    view: "blocks",
    hideRu: false,
    theme: localStorage.getItem("fb_theme") || "dark",
    activeTabId: TABS[0].id,
    tabQuery: "",
    musterQuery: "",
    selectedMuster: null,
    vocabSub: "pakete",
    builder: {
      ueber: "die Änderung",
      sache: "Arbeitszeit",
      mood: "sauer",
      d1: "Die Umsetzung erfordert große finanzielle Mittel und einen hohen organisatorischen Aufwand",
      b5: "5a",
      b5_noun: "Regel",
      b5_kumpel: "Viele Kollegen waren am Ende unzufrieden, sodass die Regel nach wenigen Monaten wieder abgeschafft wurde.",
      b6_wir: "müssten auch am Samstag arbeiten",
      b8: "A",
      b9: "stdA",
      sign: "Viel Spaß heute",
      name: "Alex"
    }
  };

  const appEl = document.getElementById("app");
  const toastEl = document.getElementById("toast");
  const toggleRuBtn = document.getElementById("toggleRuBtn");
  const toggleRuLabel = document.getElementById("toggleRuLabel");
  const toggleThemeBtn = document.getElementById("toggleThemeBtn");

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("fb_theme", state.theme);
  }
  applyTheme();

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function fmtDe(str) {
    return esc(str).replace(/⟦([^⟧]+)⟧/g, '<span class="hl">$1</span>');
  }

  function stBadge(st) {
    if (st === "korr") return ' <span class="badge badge-korr">КОРРЕКТОРУ</span>';
    if (st === "wahl") return ' <span class="badge badge-wahl">ВЫБОР</span>';
    if (st === "neu") return ' <span class="badge badge-neu">ДОП</span>';
    return "";
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Скопировано!"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Скопировано!");
    }
  }

  // Click on blurred Russian text reveals it individually
  document.addEventListener("click", (e) => {
    const ru = e.target.closest(".ru-text");
    if (ru && state.hideRu) {
      ru.classList.toggle("revealed");
    }
  });

  toggleRuBtn.addEventListener("click", () => {
    state.hideRu = !state.hideRu;
    document.body.classList.toggle("hide-ru", state.hideRu);
    toggleRuBtn.classList.toggle("active", state.hideRu);
    toggleRuLabel.textContent = state.hideRu ? "RU: СКРЫТ" : "RU: ВКЛ";
    if (state.hideRu) showToast("Режим тренажёра: тапни по переводу, чтобы открыть");
  });

  toggleThemeBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      state.selectedMuster = null;
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
      window.scrollTo({ top: 0, behavior: "instant" });
      render();
    });
  });

  function renderBlocks() {
    const pills = BLOECKE.map((b) =>
      `<a class="pill" href="#blk-${b.id}">${b.id} · ${esc(b.de)}</a>`
    ).join("");

    const cards = BLOECKE.map((b) => {
      const framesHtml = (b.frames || []).map((f) => `
        <div class="frame-box${f.st === "korr" ? " is-korr" : ""}">
          <div class="de-text">${fmtDe(f.de)}${stBadge(f.st)}</div>
          <div class="ru-text">${fmtDe(f.ru)}</div>
          ${f.wann ? `<div class="wann-text">${esc(f.wann)}</div>` : ""}
        </div>
      `).join("");

      const groupsHtml = (b.groups || []).map((g) => `
        <div class="group-title">${esc(g.titel)}</div>
        ${g.items.map((it) => `
          <div class="item-row${it.st === "korr" ? " is-korr" : ""}">
            <div class="de-text">${fmtDe(it.de)}${it.joker ? ' <span class="badge badge-joker">★ ОСНОВА / ДЖОКЕР</span>' : ""}${stBadge(it.st)}</div>
            <div class="ru-text">${fmtDe(it.ru)}</div>
            ${it.wann ? `<div class="wann-text">${esc(it.wann)}</div>` : ""}
          </div>
        `).join("")}
      `).join("");

      return `
        <section class="card" id="blk-${b.id}">
          <div class="card-head">
            <div class="card-title-wrap">
              <span class="block-num">${esc(b.id)}</span>
              <div>
                <div class="card-title">${esc(b.de)}</div>
                <div class="card-sub">${esc(b.ru)}</div>
              </div>
            </div>
            <span class="badge badge-ok">OK</span>
          </div>
          ${b.kopf ? `<div class="kopf">${esc(b.kopf)}</div>` : ""}
          ${framesHtml}
          ${groupsHtml}
          ${b.falle ? `<div class="falle"><strong>Ловушка:</strong> ${esc(b.falle)}</div>` : ""}
        </section>
      `;
    }).join("");

    return `
      <div class="section-intro">
        <strong>Финальная сборка ФБ v4.2:</strong> Блоки 1–6 и 8–11 (Блок 7 удалён), обновлены тексты и пометки <span class="badge badge-korr">КОРРЕКТОРУ</span>.
        Целевой объём: <strong>160–185 слов</strong>. Нажми <strong>RU: ВКЛ</strong> сверху, чтобы скрыть переводы и проверять память.
      </div>
      <div class="jump-pills">${pills}</div>
      ${cards}
    `;
  }

  function buildEssay() {
    const b = state.builder;
    let moodStr = "sauer darüber";
    if (b.mood === "skeptisch") moodStr = "skeptisch";
    if (b.mood === "ueberrascht") moodStr = "überrascht darüber";

    const s1 = "Hallo zusammen!";
    const s2 = `Im Team wird über ${b.ueber} in Sachen ${b.sache.trim() || "[Thema]"} gestritten, und ich bin ehrlich gesagt ziemlich ${moodStr}.`;
    const s3 = `Mich stört konkret: Erstens: ${b.d1}.`;

    let s5 = "Beispielsweise haben einige Unternehmen unserer Branche diese Maßnahme bereits getestet, jedoch keine guten Ergebnisse erzielt. Insofern spiegelt dies einen kritischen Trend wider, da immer mehr Unternehmen solche Maßnahmen wieder aufgeben.";
    if (b.b5 === "5b1") {
      s5 = `In der Firma eines Kumpels gab es letztes Jahr eine ganz ähnliche ${b.b5_noun || "Regel"}: ${b.b5_kumpel.trim() || "[…]"}`;
    } else if (b.b5 === "5b2") {
      s5 = "Beispielsweise kenne ich aus meiner früheren Firma eine ähnliche Situation: Dort sollte jeder Geld für eine Feier geben, und am Ende fühlten sich viele Kollegen unter Druck gesetzt und waren unzufrieden.";
    } else if (b.b5 === "5b3") {
      s5 = "Beispielsweise kenne ich aus meiner früheren Firma eine ähnliche Situation: Dort wurde eine ähnliche Regelung eingeführt, und am Ende waren viele Kollegen unzufrieden und fühlten sich bevormundet.";
    }

    let wirClean = b.b6_wir.trim().replace(/^Wir\s+/i, "").replace(/\.$/, "");
    const s6 = `Und was mir noch Kopfzerbrechen bereitet, ist Folgendes: Wir ${wirClean || "müssten […]"}. Das könnte zu Unzufriedenheit im Team führen.`;

    const s8 = b.b8 === "B"
      ? "Ich kann mir beim besten Willen keinen möglichen Vorteil vorstellen. Ich will mir nichts aus den Fingern saugen. Ich sehe hier absolut keinen Vorteil."
      : "Natürlich gibt es auch positive Aspekte: Ein möglicher Vorteil besteht darin, dass sich das Unternehmen als moderner und verantwortungsvoller Arbeitgeber positionieren kann.";

    let s9 = "Trotz dieses Vorteils überwiegen die Nachteile so deutlich, dass die Maßnahme in dieser Form nicht umgesetzt werden sollte.";
    if (b.b9 === "stdB") {
      s9 = "Die Nachteile sind so deutlich, dass die Maßnahme in dieser Form nicht umgesetzt werden sollte.";
    } else if (b.b9 === "feier") {
      s9 = "Eine Feier sollte Freude machen und keine Pflicht sein. Ein freiwilliger Beitrag in beliebiger Höhe wäre eine faire Lösung.";
    }

    const s10 = "Deshalb schlage ich vor, dass jeder seine Meinung sagt und Vor- und Nachteile benennt.";
    const s11 = `Am Ende ist es wichtig, dass wir wie ein Mann geschlossen dahinterstehen. Lasst uns darüber diskutieren. Ich bin gespannt auf eure Meinungen!\n${b.sign}\n${b.name.trim() || "[Vorname]"}`;

    return [s1, s2, `${s3} ${s5}`, s6, `${s8} ${s9}`, s10, s11].join("\n\n");
  }

  function renderBuilder() {
    const b4 = BLOECKE.find((x) => x.id === "4");
    const d1Options = [];
    b4.groups.forEach((g) => g.items.forEach((it) => {
      const clean = it.de.replace(/[⟦⟧]/g, "");
      d1Options.push({ value: clean, label: `${clean.slice(0, 68)}${clean.length > 68 ? "…" : ""}` });
    }));



    const essay = buildEssay();
    const words = essay.trim().split(/\s+/).filter(Boolean).length;
    const isGoodLen = words >= 150 && words <= 195;

    return `
      <div class="card">
        <div class="card-title" style="margin-bottom:10px;">Интерактивный конструктор ФБ</div>

        <div class="builder-field">
          <label class="builder-label">Блок 2 · Что меняют (über …)</label>
          <select class="builder-select" data-bkey="ueber">
            ${["die Pflicht", "die Änderung", "die Erhöhung", "die Senkung", "die Verlängerung", "die Verkürzung"].map((v) =>
              `<option value="${v}" ${state.builder.ueber === v ? "selected" : ""}>${v}</option>`
            ).join("")}
          </select>
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 2 · Слово темы (in Sachen … без артикля)</label>
          <input class="builder-input" type="text" data-bkey="sache" value="${esc(state.builder.sache)}" placeholder="Weiterbildung / Parkkosten / Arbeitszeit" />
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 2 · Эмоция</label>
          <select class="builder-select" data-bkey="mood">
            <option value="sauer" ${state.builder.mood === "sauer" ? "selected" : ""}>ziemlich sauer darüber (основное)</option>
            <option value="skeptisch" ${state.builder.mood === "skeptisch" ? "selected" : ""}>ziemlich skeptisch (без darüber)</option>
            <option value="ueberrascht" ${state.builder.mood === "ueberrascht" ? "selected" : ""}>ziemlich überrascht darüber</option>
          </select>
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 4 · Довод 1 (Каркас 1 / 2 / 3)</label>
          <select class="builder-select" data-bkey="d1">
            ${d1Options.map((o) => `<option value="${esc(o.value)}" ${state.builder.d1 === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
          </select>
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 5 · Пример 1</label>
          <select class="builder-select" data-bkey="b5">
            <option value="5a" ${state.builder.b5 === "5a" ? "selected" : ""}>5а · Чистый основной (einige Unternehmen unserer Branche…)</option>
            <option value="5b1" ${state.builder.b5 === "5b1" ? "selected" : ""}>5б-1 · Фирма приятеля (In der Firma eines Kumpels…)</option>
            <option value="5b2" ${state.builder.b5 === "5b2" ? "selected" : ""}>5б-2 · Прежняя фирма: сборы / праздник</option>
            <option value="5b3" ${state.builder.b5 === "5b3" ? "selected" : ""}>5б-3 · Прежняя фирма: контроль / bevormundet</option>
          </select>
        </div>

        ${state.builder.b5 === "5b1" ? `
          <div class="builder-field">
            <label class="builder-label">Блок 5б-1 · Слово после «eine ganz ähnliche …»</label>
            <select class="builder-select" data-bkey="b5_noun">
              ${["Regel", "Maßnahme", "Aktion", "Feier"].map((v) =>
                `<option value="${v}" ${state.builder.b5_noun === v ? "selected" : ""}>${v}</option>`
              ).join("")}
            </select>
          </div>
          <div class="builder-field">
            <label class="builder-label">Блок 5б-1 · Что случилось в фирме приятеля</label>
            <input class="builder-input" type="text" data-bkey="b5_kumpel" value="${esc(state.builder.b5_kumpel)}" />
          </div>
        ` : ""}

        <div class="builder-field">
          <label class="builder-label">Блок 6 · Продолжение после «Wir …»</label>
          <input class="builder-input" type="text" data-bkey="b6_wir" value="${esc(state.builder.b6_wir)}" placeholder="müssten jeden Monat 20 Euro bezahlen" />
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 8 · Плюс или «плюсов нет»</label>
          <select class="builder-select" data-bkey="b8">
            <option value="A" ${state.builder.b8 === "A" ? "selected" : ""}>8А · Основа (Natürlich… moderner und verantwortungsvoller Arbeitgeber…)</option>
            <option value="B" ${state.builder.b8 === "B" ? "selected" : ""}>8Б · Плюсов нет (beim besten Willen / aus den Fingern saugen…)</option>
          </select>
        </div>

        <div class="builder-field">
          <label class="builder-label">Блок 9 · Возврат к позиции (подстраивается под Блок 8)</label>
          <select class="builder-select" data-bkey="b9">
            <option value="stdA" ${state.builder.b9 === "stdA" ? "selected" : ""}>9А · К варианту 8А (Trotz dieses Vorteils überwiegen die Nachteile…)</option>
            <option value="stdB" ${state.builder.b9 === "stdB" ? "selected" : ""}>9Б · К варианту 8Б (Die Nachteile sind so deutlich…)</option>
            <option value="feier" ${state.builder.b9 === "feier" ? "selected" : ""}>Праздник со сбором денег (Eine Feier sollte Freude machen…)</option>
          </select>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="builder-field">
            <label class="builder-label">Прощание</label>
            <select class="builder-select" data-bkey="sign">
              <option value="Viel Spaß heute" ${state.builder.sign === "Viel Spaß heute" ? "selected" : ""}>Viel Spaß heute</option>
              <option value="Viele Grüße" ${state.builder.sign === "Viele Grüße" ? "selected" : ""}>Viele Grüße</option>
            </select>
          </div>
          <div class="builder-field">
            <label class="builder-label">Имя</label>
            <input class="builder-input" type="text" data-bkey="name" value="${esc(state.builder.name)}" />
          </div>
        </div>
      </div>

      <div class="preview-card">
        <div class="preview-meta">
          <span class="word-pill ${isGoodLen ? "" : "warn"}">${words} слов (цель: 160–185)</span>
          <button id="copyEssayBtn" class="btn-primary" type="button">Скопировать</button>
        </div>
        <div id="essayPreview" class="preview-text">${esc(essay)}</div>
      </div>
    `;
  }

  function renderTabs() {
    const activeTab = TABS.find((t) => t.id === state.activeTabId) || TABS[0];
    const q = state.tabQuery.trim().toLowerCase();

    const subtabsHtml = TABS.map((t) =>
      `<button class="pill ${t.id === activeTab.id ? "active" : ""}" data-tabid="${t.id}" type="button">${esc(t.tab)}</button>`
    ).join("");

    let shownCount = 0;
    const groupsHtml = activeTab.groups.map((g) => {
      const filtered = g.items.filter((it) => {
        if (!q) return true;
        return (it.de + " " + it.ru + " " + (it.wann || "")).toLowerCase().includes(q);
      });
      if (!filtered.length) return "";
      shownCount += filtered.length;
      return `
        <div class="card">
          <div class="group-title" style="margin-top:0;">${esc(g.titel)} (${filtered.length})</div>
          ${filtered.map((it) => `
            <div class="item-row${it.st === "korr" ? " is-korr" : ""}">
              <div class="de-text">${fmtDe(it.de)}${it.joker ? ' <span class="badge badge-joker">★</span>' : ""}${stBadge(it.st)}</div>
              <div class="ru-text">${fmtDe(it.ru)}</div>
              ${it.wann ? `<div class="wann-text">${esc(it.wann)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      `;
    }).join("");

    return `
      <div class="subtabs">${subtabsHtml}</div>
      <input id="tabSearch" class="search-box" type="search" value="${esc(state.tabQuery)}" placeholder="Поиск по теме (например: Parken, отпуск, Handy, 19)..." />
      <div class="section-intro">
        <strong>${esc(activeTab.titel)}</strong><br />
        ${esc(activeTab.hint)}
      </div>
      ${shownCount ? groupsHtml : '<div class="card">Ничего не найдено. Попробуй другое слово.</div>'}
    `;
  }

  function renderMuster() {
    if (state.selectedMuster !== null) {
      const m = MUSTER.find((x) => x.n === state.selectedMuster) || MUSTER[0];
      const fullDe = m.saetze.map((s) => s.de.replace(/[⟦⟧]/g, "")).join("\n");
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
          <button id="backMusterBtn" class="btn-secondary" type="button">← Все образцы</button>
          <span class="word-pill">${m.woerter} слов</span>
          <button id="copyMusterBtn" class="btn-primary" type="button">Копировать</button>
        </div>
        <div class="card">
          <div class="card-title">#${m.n} · ${esc(m.titel)} ${m.rot ? `<span class="badge badge-red">${esc(m.rot)}</span>` : ""}</div>
          ${m.aufgabe ? `
            <div class="kopf" style="margin-top:8px;">
              <strong>Задание:</strong> ${esc(m.aufgabe)}
              <div class="ru-text" style="margin-top:4px;">${esc(m.aufgabeRu)}</div>
            </div>
          ` : ""}
          ${m.saetze.map((s) => `
            <div class="muster-sentence">
              <div class="de-text"><span class="ms-tag">Б${esc(s.id)}</span>${fmtDe(s.de)}</div>
              <div class="ru-text">${fmtDe(s.ru)}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    const q = state.musterQuery.trim().toLowerCase();
    const list = MUSTER.filter((m) => {
      if (!q) return true;
      return (m.titel + " " + m.aufgabe + " " + m.aufgabeRu).toLowerCase().includes(q);
    });

    return `
      <div class="section-intro">
        Все <strong>32 образца</strong> пересобраны под финал v4.2: <strong>без Блока 7</strong>, с Блоком 6 (<code>mir + Wir</code>) и обновлённой связкой <strong>Блок 8 + Блок 9</strong> (основа А или «плюсов нет» Б).
      </div>
      <input id="musterSearch" class="search-box" type="search" value="${esc(state.musterQuery)}" placeholder="Найти образец (например: Drucker, Urlaub, Handy, одежда)..." />
      ${list.map((m) => `
        <button class="muster-item" data-mid="${m.n}" type="button">
          <div>
            <div class="muster-item-title">#${m.n} · ${esc(m.titel)} ${m.rot ? `<span class="badge badge-red">${esc(m.rot)}</span>` : ""}</div>
            ${m.aufgabeRu ? `<div class="muster-item-sub">${esc(m.aufgabeRu)}</div>` : '<div class="muster-item-sub">Универсальный шаблон-джокер</div>'}
          </div>
          <span class="word-pill">${m.woerter} сл.</span>
        </button>
      `).join("")}
    `;
  }

  function renderVocab() {
    const subs = [
      { id: "pakete", label: "Словарь (9 тем)" },
      { id: "sektoren", label: "Секторы" },
      { id: "check", label: "Чек-лист" }
    ];
    const subHtml = `<div class="subtabs">${subs.map((s) =>
      `<button class="pill ${state.vocabSub === s.id ? "active" : ""}" data-vsub="${s.id}" type="button">${s.label}</button>`
    ).join("")}</div>`;

    if (state.vocabSub === "sektoren") {
      return subHtml + SEKTOREN.map((s) => `
        <div class="sector-card">
          <div class="sector-name">${esc(s.s)}</div>
          <div class="sector-line"><b>Темы:</b> ${esc(s.wer)}</div>
          <div class="sector-line"><b>Довод 1 (Б4):</b> ${esc(s.d1)}</div>
          <div class="sector-line"><b>Довод 2 (Б6):</b> ${esc(s.d2)}</div>
          <div class="sector-line"><b>Пример & Плюс:</b> ${esc(s.bsp)}</div>
        </div>
      `).join("");
    }

    if (state.vocabSub === "check") {
      return subHtml + `<div class="card">` + CHECKLISTE.map((c, i) => `
        <div class="item-row">
          <div class="de-text">${i + 1}. ${esc(c.de)}</div>
          <div class="ru-text" style="filter:none;opacity:1;">${esc(c.ru)}</div>
        </div>
      `).join("") + `</div>`;
    }

    return subHtml + PAKETE.map((p) => `
      <div class="card">
        <div class="card-title">${esc(p.id)} · ${esc(p.ru)} <span class="card-sub" style="display:inline;">(${esc(p.de)})</span></div>
        <div class="group-title">Ключевые слова</div>
        <div class="vocab-grid">
          ${p.woerter.map((w) => `
            <div class="vocab-pair">
              <span class="vocab-de">${esc(w.de)}</span>
              <span class="vocab-ru ru-text">${esc(w.ru)}</span>
            </div>
          `).join("")}
        </div>
        <div class="group-title">Замены (чтобы не копировать задание)</div>
        <div class="vocab-grid">
          ${p.synonyme.map((s) => `
            <div class="vocab-pair">
              <span class="vocab-de">${esc(s.aus)} → <span class="hl">${esc(s.zu)}</span></span>
              <span class="vocab-ru ru-text">${esc(s.ru)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  function render() {
    if (state.view === "blocks") appEl.innerHTML = renderBlocks();
    else if (state.view === "builder") appEl.innerHTML = renderBuilder();
    else if (state.view === "tabs") appEl.innerHTML = renderTabs();
    else if (state.view === "muster") appEl.innerHTML = renderMuster();
    else if (state.view === "vocab") appEl.innerHTML = renderVocab();

    bindEvents();
  }

  function bindEvents() {
    if (state.view === "builder") {
      appEl.querySelectorAll("[data-bkey]").forEach((el) => {
        const evt = el.tagName === "INPUT" ? "input" : "change";
        el.addEventListener(evt, () => {
          const key = el.dataset.bkey;
          state.builder[key] = el.value;
          if (key === "b8") {
            state.builder.b9 = el.value === "B" ? "stdB" : "stdA";
            render();
          } else if (key === "b5") {
            render();
          } else {
            const essay = buildEssay();
            const words = essay.trim().split(/\s+/).filter(Boolean).length;
            const prev = document.getElementById("essayPreview");
            const pill = appEl.querySelector(".preview-card .word-pill");
            if (prev) prev.textContent = essay;
            if (pill) {
              pill.textContent = `${words} слов (цель: 160–185)`;
              pill.className = `word-pill ${words >= 150 && words <= 195 ? "" : "warn"}`;
            }
          }
        });
      });
      const copyBtn = document.getElementById("copyEssayBtn");
      if (copyBtn) copyBtn.addEventListener("click", () => copyText(buildEssay()));
    }

    if (state.view === "tabs") {
      appEl.querySelectorAll("[data-tabid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.activeTabId = btn.dataset.tabid;
          state.tabQuery = "";
          render();
        });
      });
      const s = document.getElementById("tabSearch");
      if (s) {
        s.addEventListener("input", () => {
          const pos = s.selectionStart;
          state.tabQuery = s.value;
          render();
          const s2 = document.getElementById("tabSearch");
          if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
        });
      }
    }

    if (state.view === "muster") {
      const back = document.getElementById("backMusterBtn");
      if (back) back.addEventListener("click", () => { state.selectedMuster = null; render(); });
      const cp = document.getElementById("copyMusterBtn");
      if (cp) cp.addEventListener("click", () => {
        const m = MUSTER.find((x) => x.n === state.selectedMuster);
        if (m) copyText(m.saetze.map((s) => s.de.replace(/[⟦⟧]/g, "")).join("\n\n"));
      });
      appEl.querySelectorAll("[data-mid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedMuster = Number(btn.dataset.mid);
          window.scrollTo({ top: 0, behavior: "instant" });
          render();
        });
      });
      const ms = document.getElementById("musterSearch");
      if (ms) {
        ms.addEventListener("input", () => {
          const pos = ms.selectionStart;
          state.musterQuery = ms.value;
          render();
          const ms2 = document.getElementById("musterSearch");
          if (ms2) { ms2.focus(); ms2.setSelectionRange(pos, pos); }
        });
      }
    }

    if (state.view === "vocab") {
      appEl.querySelectorAll("[data-vsub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.vocabSub = btn.dataset.vsub;
          render();
        });
      });
    }
  }

  render();
})();
