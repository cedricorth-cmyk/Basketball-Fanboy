(() => {
  const app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const team = (id) => TEAMS.find((t) => t.id === id);
  const POSITION = { PG: "Point Guard", SG: "Shooting Guard", SF: "Small Forward", PF: "Power Forward", C: "Center", G: "Guard", F: "Forward", "G/F": "Guard/Forward", "F/C": "Forward/Center" };
  const EDITION = { heim: "Heim", auswaerts: "Auswärts", city: "City Edition", statement: "Statement Edition", classic: "Classic Edition", earned: "Earned Edition" };

  // Daten werden je Team erst beim Öffnen nachgeladen.
  const SAISONS = ["2016-17", "2017-18", "2018-19", "2019-20", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25", "2025-26", "2026-27"];
  function lade(id) {
    if (DATEN[id]) return true;
    app.innerHTML = `<p class="leise">Lädt …</p>`;
    const s = document.createElement("script");
    s.src = `data/${id}.js`;
    s.onload = route;
    s.onerror = () => { app.innerHTML = `<p>Für dieses Team konnten die Daten nicht geladen werden. <a href="#start">Zurück</a></p>`; };
    document.head.appendChild(s);
    return false;
  }

  const kurz = (saison) => saison.replace("-", "/");
  const abstand = (daten, saison) => {
    const keys = Object.keys(daten.saisons);
    const n = keys.length - 1 - keys.indexOf(saison);
    return n === 0 ? "Heute" : n === 1 ? "vor 1 Jahr" : `vor ${n} Jahren`;
  };

  const namen = (kader) => new Set(kader.map((s) => s.name));
  function wechsel(daten, saison) {
    const keys = Object.keys(daten.saisons);
    const i = keys.indexOf(saison);
    const vorher = i === 0 ? daten.vorher : daten.saisons[keys[i - 1]].kader;
    const jetzt = daten.saisons[saison].kader;
    const alt = namen(vorher), neu = namen(jetzt);
    return { kam: jetzt.filter((s) => !alt.has(s.name)), ging: vorher.filter((s) => !neu.has(s.name)) };
  }

  function trikots(s) {
    const nummer = s.kader.find((p) => p.start)?.nr.split(",")[0] ?? "0";
    return `<div class="trikots">${s.trikots
      .map((t) => {
        const art = t.titel || EDITION[t.art] || t.art;
        const svg = t.basis ? trikotSVG(t, esc(nummer), `Trikot ${esc(art)}`) : `<div class="leer">${/^Keine /.test(t.titel) ? "gab es nicht" : "unbekannt"}</div>`;
        return `<figure>${svg}<figcaption><b>${esc(art)}</b>${t.idee ? `<span>${esc(t.idee)}</span>` : ""}
          ${t.unsicher ? `<em>Details unsicher</em>` : ""}</figcaption></figure>`;
      })
      .join("")}</div>`;
  }

  function spieler(p, neu) {
    return `<li class="spieler${p.start ? " start" : ""}">
      <span class="nr">${esc(p.nr || "?")}</span>
      <span class="wer"><b>${esc(p.name)}</b>
        <small>${esc(POSITION[p.pos] || p.pos || "unbekannt")}${p.ohne ? " · ohne Einsatz" : ""}</small></span>
      ${neu ? `<span class="neu">neu</span>` : ""}
    </li>`;
  }

  function kader(daten, saison) {
    const s = daten.saisons[saison];
    const neu = namen(wechsel(daten, saison).kam);
    const nr = (p) => parseInt(p.nr, 10) || 0;
    const sortiert = [...s.kader].sort((a, b) => nr(a) - nr(b));
    const liste = (l) => `<ul class="kader">${l.map((p) => spieler(p, neu.has(p.name))).join("")}</ul>`;
    return `<h3>Startspieler <small>die fünf mit den meisten Starts${s.laufend ? ", Stand " + esc(daten.stand) : ""}</small></h3>
      ${liste(sortiert.filter((p) => p.start))}
      <h3>Restlicher Kader <small>${s.kader.length - s.kader.filter((p) => p.start).length} Spieler</small></h3>
      ${liste(sortiert.filter((p) => !p.start))}`;
  }

  const bilanz = (s) => `<p class="bilanz"><b>${esc(s.bilanz)}</b> ${esc(s.ausgang)}</p>`;

  function zeitleiste(daten, t, aktiv) {
    return `<nav class="zeit" style="--team:${t.farbe}" aria-label="Saison wählen">${Object.keys(daten.saisons)
      .map((k) => `<a href="#${t.id}-${k}"${k === aktiv ? ' aria-current="page"' : ""}>
        <b>${kurz(k)}</b><small>${abstand(daten, k)}</small></a>`)
      .join("")}</nav>`;
  }

  function teamKopf(t, unter) {
    return `<div class="teamkopf" style="--team:${t.farbe};--zweit:${t.zweit}">
      <a href="#start">← Alle Teams</a><h1>${esc(t.stadt)} <span>${esc(t.name)}</span></h1>${unter}</div>`;
  }

  function zeigeStart() {
    const gruppe = (conf, titel) => `<h2>${titel}</h2><div class="teams">${TEAMS.filter((t) => t.conf === conf)
      .map((t) => {
        const innen = `<span>${esc(t.stadt)}</span><b>${esc(t.name)}</b>`;
        const stil = `style="--team:${t.farbe};--zweit:${t.zweit}"`;
        return `<a class="team" ${stil} href="#${t.id}-${SAISONS.at(-1)}">${innen}</a>`;
      })
      .join("")}</div>`;
    app.innerHTML = `<section class="intro"><h1>Wie sah dein Team damals aus?</h1>
      <p>Team wählen und bis zu zehn Jahre zurückreisen: Kader, Trainer, Trikots.</p></section>
      ${gruppe("Ost", "Eastern Conference")}${gruppe("West", "Western Conference")}`;
  }

  function zeigeSaison(t, saison) {
    const daten = DATEN[t.id], s = daten.saisons[saison], w = wechsel(daten, saison);
    const chips = (l, leer) => (l.length
      ? `<ul class="chips">${l.map((p) => `<li>${esc(p.name)}</li>`).join("")}</ul>`
      : `<p class="leise">${leer}</p>`);
    const keys = Object.keys(daten.saisons);
    const gegen = saison === keys.at(-1) ? keys[0] : keys.at(-1);
    app.innerHTML = `${teamKopf(t, `<p>Saison ${kurz(saison)} · ${abstand(daten, saison)}</p>`)}
      ${zeitleiste(daten, t, saison)}
      <div class="inhalt" style="--team:${t.farbe}">
        ${bilanz(s)}
        <p class="trainer">Trainer: <b>${esc(s.trainer || "unbekannt")}</b></p>
        <a class="knopf" href="#vergleich-${t.id}-${saison}-${gegen}">Zwei Jahre vergleichen</a>
        <h2>Trikots</h2>${trikots(s)}
        <h2>Kader</h2>${kader(daten, saison)}
        <h2>Wer kam, wer ging</h2>
        <div class="wechsel">
          <div class="kam"><h3>Gekommen <small>${w.kam.length}</small></h3>${chips(w.kam, "Niemand")}</div>
          <div class="ging"><h3>Gegangen <small>${w.ging.length}</small></h3>${chips(w.ging, "Niemand")}</div>
        </div>
        <p class="leise">Verglichen werden die Kader der ganzen Saison, also auch Spieler, die nur einen Teil davon dabei waren.</p>
        ${s.hinweise?.length ? `<details><summary>Was unsicher ist</summary><ul>${s.hinweise.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></details>` : ""}
      </div>`;
    // Gewählte Saison in der Zeitleiste sichtbar machen (schmale Bildschirme).
    const leiste = app.querySelector(".zeit"), aktiv = leiste.querySelector("[aria-current]");
    leiste.scrollLeft = aktiv.offsetLeft - leiste.offsetLeft - (leiste.clientWidth - aktiv.clientWidth) / 2;
  }

  function zeigeVergleich(t, a, b) {
    const daten = DATEN[t.id];
    const na = namen(daten.saisons[a].kader), nb = namen(daten.saisons[b].kader);
    const beide = [...na].filter((n) => nb.has(n));
    const spalte = (saison, andere, seite) => {
      const s = daten.saisons[saison];
      const wahl = Object.keys(daten.saisons)
        .map((k) => `<option value="${k}"${k === saison ? " selected" : ""}>${kurz(k)} (${abstand(daten, k)})</option>`)
        .join("");
      return `<section class="spalte">
        <select data-seite="${seite}" aria-label="Saison ${seite === "a" ? "links" : "rechts"}">${wahl}</select>
        ${bilanz(s)}<p class="trainer">Trainer: <b>${esc(s.trainer || "unbekannt")}</b></p>
        ${trikots(s)}
        <ul class="kader schmal">${[...s.kader]
          .sort((x, y) => y.start - x.start || (parseInt(x.nr, 10) || 0) - (parseInt(y.nr, 10) || 0))
          .map((p) => `<li class="spieler${p.start ? " start" : ""}${andere.has(p.name) ? " beide" : ""}">
            <span class="nr">${esc(p.nr || "?")}</span><span class="wer"><b>${esc(p.name)}</b></span></li>`)
          .join("")}</ul></section>`;
    };
    app.innerHTML = `${teamKopf(t, `<p>Vergleich ${kurz(a)} und ${kurz(b)}</p>`)}
      <div class="inhalt" style="--team:${t.farbe}">
        <a class="knopf" href="#${t.id}-${a}">← Zurück zur Saison</a>
        <p>In beiden Saisons dabei: <b>${beide.length ? beide.map(esc).join(", ") : "niemand"}</b> (im Kader hervorgehoben)</p>
        <div class="vergleich">${spalte(a, nb, "a")}${spalte(b, na, "b")}</div>
      </div>`;
    app.querySelectorAll("select").forEach((el) => el.addEventListener("change", () => {
      const neu = { a, b, [el.dataset.seite]: el.value };
      location.hash = `vergleich-${t.id}-${neu.a}-${neu.b}`;
    }));
  }

  let ansicht = "";
  function route() {
    const h = location.hash.slice(1);
    let m;
    let neu = "start";
    if ((m = h.match(/^vergleich-([a-z]+)-(\d{4}-\d{2})-(\d{4}-\d{2})$/)) && team(m[1]) && SAISONS.includes(m[2]) && SAISONS.includes(m[3])) {
      if (!lade(m[1])) return;
      neu = "vergleich";
      zeigeVergleich(team(m[1]), m[2], m[3]);
    } else if ((m = h.match(/^([a-z]+)-(\d{4}-\d{2})$/)) && team(m[1]) && SAISONS.includes(m[2])) {
      if (!lade(m[1])) return;
      neu = m[1];
      zeigeSaison(team(m[1]), m[2]);
    } else zeigeStart();
    // Beim Blättern durch die Jahre bleibt die Scrollposition erhalten.
    if (neu !== ansicht) window.scrollTo(0, 0);
    ansicht = neu;
  }
  window.addEventListener("hashchange", route);
  route();
})();
