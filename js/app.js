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

  const trikotName = (t) => t.titel || EDITION[t.art] || t.art;
  const trikotNummer = (s) => s.kader.find((p) => p.start)?.nr.split(",")[0] ?? "0";

  // Eine Trikotkarte. Gezeichnete Trikots lassen sich antippen und groß ansehen.
  function karte(id, saison, i, kurzform) {
    const s = DATEN[id].saisons[saison], t = s.trikots[i], art = trikotName(t);
    const bild = t.basis
      ? `<button type="button" class="gross" data-trikot="${id}|${saison}|${i}" aria-label="${esc(art)} groß ansehen">
          ${trikotSVG(t, esc(trikotNummer(s)), `Trikot ${esc(art)}`)}</button>`
      : `<div class="leer">${/^Keine /.test(t.titel) ? "gab es nicht" : "unbekannt"}</div>`;
    return `<figure>${bild}<figcaption><b>${esc(art)}</b>${!kurzform && t.idee ? `<span>${esc(t.idee)}</span>` : ""}
      ${t.unsicher ? `<em>Details unsicher</em>` : ""}</figcaption></figure>`;
  }

  const trikots = (id, saison) =>
    `<div class="trikots">${DATEN[id].saisons[saison].trikots.map((_, i) => karte(id, saison, i)).join("")}</div>`;

  // Großansicht zum Blättern durch die Trikots einer Saison.
  const lupe = document.createElement("dialog");
  lupe.className = "lupe";
  document.body.appendChild(lupe);
  let offen = null;

  function zeigeLupe() {
    const s = DATEN[offen.id].saisons[offen.saison];
    const liste = s.trikots.map((t, i) => i).filter((i) => s.trikots[i].basis);
    const t = s.trikots[offen.i], art = trikotName(t), stelle = liste.indexOf(offen.i);
    lupe.setAttribute("aria-label", art);
    lupe.innerHTML = `<button type="button" class="zu" data-zu aria-label="Schließen">✕</button>
      ${trikotSVG(t, esc(trikotNummer(s)), `Trikot ${esc(art)}`)}
      <p class="etikett">${esc(team(offen.id).name)} · ${kurz(offen.saison)}</p>
      <h2>${esc(art)}</h2>${t.idee ? `<p>${esc(t.idee)}</p>` : ""}
      ${t.unsicher ? `<p class="warnung">Details unsicher</p>` : ""}
      <div class="blaettern"><button type="button" data-blatt="-1" aria-label="Vorheriges Trikot">‹</button>
        <span>${stelle + 1} von ${liste.length}</span>
        <button type="button" data-blatt="1" aria-label="Nächstes Trikot">›</button></div>`;
    lupe.querySelectorAll("[data-blatt]").forEach((b) => b.addEventListener("click", () => {
      const richtung = b.dataset.blatt;
      offen.i = liste[(stelle + Number(richtung) + liste.length) % liste.length];
      zeigeLupe();
      lupe.querySelector(`[data-blatt="${richtung}"]`).focus();
    }));
    lupe.querySelector("[data-zu]").addEventListener("click", () => lupe.close());
  }
  lupe.addEventListener("click", (e) => { if (e.target === lupe) lupe.close(); });
  app.addEventListener("click", (e) => {
    const knopf = e.target.closest("[data-trikot]");
    if (knopf) {
      const [id, saison, i] = knopf.dataset.trikot.split("|");
      offen = { id, saison, i: Number(i) };
      zeigeLupe();
      lupe.showModal();
    }
    const sprung = e.target.closest("[data-sprung]");
    if (sprung) document.getElementById(sprung.dataset.sprung).scrollIntoView({ behavior: "smooth" });
  });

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

  const ausgang = (s) => esc(s.ausgang).split(" · ").join("<br>");
  const farben = (t) => `--team:${t.farbe};--zweit:${t.zweit}`;

  function zeitleiste(daten, t, aktiv) {
    const keys = Object.keys(daten.saisons), i = keys.indexOf(aktiv);
    const pfeil = (k, zeichen, text) => (k
      ? `<a class="pfeil" href="#${t.id}-${k}" aria-label="${text}: ${kurz(k)}">${zeichen}</a>`
      : `<span class="pfeil" aria-hidden="true">${zeichen}</span>`);
    return `<div class="zeitrahmen" style="${farben(t)}">${pfeil(keys[i - 1], "‹", "Vorherige Saison")}
      <nav class="zeit" aria-label="Saison wählen">${keys
        .map((k) => `<a href="#${t.id}-${k}"${k === aktiv ? ' aria-current="page"' : ""}>
          <b>${kurz(k)}</b><small>${abstand(daten, k)}</small></a>`)
        .join("")}</nav>${pfeil(keys[i + 1], "›", "Nächste Saison")}</div>`;
  }

  function teamKopf(t, unter) {
    return `<header class="teamkopf" style="${farben(t)}">
      <i aria-hidden="true">${t.id.toUpperCase()}</i>
      <a class="zurueck" href="#start">← Alle Teams</a>
      <h1>${esc(t.stadt)} <span>${esc(t.name)}</span></h1>${unter}</header>`;
  }

  function zeigeStart() {
    const gruppe = (conf, titel) => `<section class="gruppe"><h2>${titel}</h2><div class="teams">${TEAMS.filter((t) => t.conf === conf)
      .map((t) => `<a class="team" style="${farben(t)}" href="#${t.id}-${SAISONS.at(-1)}" data-suche="${esc(`${t.stadt} ${t.name} ${t.id}`.toLowerCase())}">
          <i aria-hidden="true">${t.id.toUpperCase()}</i><span>${esc(t.stadt)}</span><b>${esc(t.name)}</b></a>`)
      .join("")}</div></section>`;
    app.innerHTML = `<section class="intro">
      <p class="etikett">30 Teams · ${kurz(SAISONS[0])} bis ${kurz(SAISONS.at(-1))}</p>
      <h1>Wie sah dein Team damals aus?</h1>
      <p>Team wählen und bis zu zehn Jahre zurückreisen: Kader, Trainer, Trikots.</p>
      <input type="search" class="suche" placeholder="Team oder Stadt suchen" aria-label="Team oder Stadt suchen" autocomplete="off">
      </section>
      ${gruppe("Ost", "Eastern Conference")}${gruppe("West", "Western Conference")}
      <p class="leise nichts" role="status" hidden>Kein Team gefunden.</p>`;
    const suche = app.querySelector(".suche");
    suche.addEventListener("input", () => {
      const q = suche.value.trim().toLowerCase();
      app.querySelectorAll(".team").forEach((a) => { a.hidden = !a.dataset.suche.includes(q); });
      app.querySelectorAll(".gruppe").forEach((g) => { g.hidden = !g.querySelector(".team:not([hidden])"); });
      app.querySelector(".nichts").hidden = !!app.querySelector(".team:not([hidden])");
    });
    suche.addEventListener("keydown", (e) => {
      const erstes = app.querySelector(".team:not([hidden])");
      if (e.key === "Enter" && erstes) location.hash = erstes.hash;
    });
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
      <div class="inhalt" style="${farben(t)}">
        <section class="steckbrief${/NBA-Champion/.test(s.ausgang) ? " meister" : ""}">
          <div class="stand"><span class="etikett">Bilanz</span><b>${esc(s.bilanz)}</b></div>
          <div class="text"><p class="ausgang">${ausgang(s)}</p>
            <p>Trainer: <b>${esc(s.trainer || "unbekannt")}</b></p></div>
          <a class="knopf" href="#vergleich-${t.id}-${saison}-${gegen}">Zwei Jahre vergleichen</a>
        </section>
        <div class="sprung">
          <button type="button" data-sprung="trikots">Trikots <small>${s.trikots.length}</small></button>
          <button type="button" data-sprung="kader">Kader <small>${s.kader.length}</small></button>
          <button type="button" data-sprung="wechsel">Wer kam, wer ging</button>
        </div>
        <h2 id="trikots">Trikots <small>antippen zum Vergrößern</small></h2>${trikots(t.id, saison)}
        <h2 id="kader">Kader</h2>${kader(daten, saison)}
        <h2 id="wechsel">Wer kam, wer ging</h2>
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

  // Trikots beider Jahre paarweise: Heim neben Heim, City neben City.
  function paare(id, a, b) {
    const listen = [a, b].map((k) => DATEN[id].saisons[k].trikots);
    const zeile = (name, ia, ib) => `<h3>${esc(name)}</h3><div class="paar">${[[a, ia], [b, ib]]
      .map(([saison, i]) => (i >= 0 ? karte(id, saison, i, true)
        : `<figure class="fehlt"><div>kein Eintrag</div><figcaption></figcaption></figure>`))
      .join("")}</div>`;
    const haupt = Object.keys(EDITION);
    let html = haupt.map((art) => {
      const [ia, ib] = listen.map((l) => l.findIndex((t) => t.art === art));
      return ia < 0 && ib < 0 ? "" : zeile(EDITION[art], ia, ib);
    }).join("");
    const rest = listen.map((l) => l.map((t, i) => (haupt.includes(t.art) ? -1 : i)).filter((i) => i >= 0));
    for (let n = 0; n < Math.max(rest[0].length, rest[1].length); n++) {
      html += zeile(n === 0 ? "Sondertrikots" : "", rest[0][n] ?? -1, rest[1][n] ?? -1);
    }
    return html.replaceAll("<h3></h3>", "");
  }

  function zeigeVergleich(t, a, b) {
    const daten = DATEN[t.id];
    const na = namen(daten.saisons[a].kader), nb = namen(daten.saisons[b].kader);
    const beide = [...na].filter((n) => nb.has(n));
    const wahl = (saison, seite) => `<select data-seite="${seite}" aria-label="Saison ${seite === "a" ? "links" : "rechts"}">${Object.keys(daten.saisons)
      .map((k) => `<option value="${k}"${k === saison ? " selected" : ""}>${kurz(k)}</option>`)
      .join("")}</select>`;
    const stand = (saison) => {
      const s = daten.saisons[saison];
      return `<div class="steckbrief${/NBA-Champion/.test(s.ausgang) ? " meister" : ""}">
        <div class="stand"><span class="etikett">${abstand(daten, saison)}</span><b>${esc(s.bilanz)}</b></div>
        <div class="text"><p class="ausgang">${ausgang(s)}</p><p>Trainer: <b>${esc(s.trainer || "unbekannt")}</b></p></div></div>`;
    };
    const liste = (saison, andere) => `<ul class="kader schmal">${[...daten.saisons[saison].kader]
      .sort((x, y) => y.start - x.start || (parseInt(x.nr, 10) || 0) - (parseInt(y.nr, 10) || 0))
      .map((p) => `<li class="spieler${p.start ? " start" : ""}${andere.has(p.name) ? " beide" : ""}">
        <span class="nr">${esc(p.nr || "?")}</span><span class="wer"><b>${esc(p.name)}</b></span></li>`)
      .join("")}</ul>`;
    app.innerHTML = `${teamKopf(t, `<p>Vergleich ${kurz(a)} und ${kurz(b)}</p>`)}
      <div class="inhalt vergleichsseite" style="${farben(t)}">
        <a class="knopf zurueck" href="#${t.id}-${a}">← Zurück zur Saison</a>
        <div class="wahl">${wahl(a, "a")}${wahl(b, "b")}</div>
        <div class="vergleich">${stand(a)}${stand(b)}</div>
        <h2>Trikots</h2>${paare(t.id, a, b)}
        <h2>Kader</h2>
        <p>In beiden Saisons dabei: <b>${beide.length ? beide.map(esc).join(", ") : "niemand"}</b> (farbig hinterlegt)</p>
        <div class="vergleich"><div><h3>${kurz(a)}</h3>${liste(a, nb)}</div><div><h3>${kurz(b)}</h3>${liste(b, na)}</div></div>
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
    let neu = "start", titel = "";
    if (lupe.open) lupe.close();
    if ((m = h.match(/^vergleich-([a-z]+)-(\d{4}-\d{2})-(\d{4}-\d{2})$/)) && team(m[1]) && SAISONS.includes(m[2]) && SAISONS.includes(m[3])) {
      if (!lade(m[1])) return;
      neu = "vergleich";
      titel = `${team(m[1]).name}: ${kurz(m[2])} und ${kurz(m[3])}`;
      zeigeVergleich(team(m[1]), m[2], m[3]);
    } else if ((m = h.match(/^([a-z]+)-(\d{4}-\d{2})$/)) && team(m[1]) && SAISONS.includes(m[2])) {
      if (!lade(m[1])) return;
      neu = m[1];
      titel = `${team(m[1]).name} ${kurz(m[2])}`;
      zeigeSaison(team(m[1]), m[2]);
    } else zeigeStart();
    document.title = titel ? `${titel} · Basketball Zeitreise` : "Basketball Zeitreise";
    // Beim Blättern durch die Jahre bleibt die Scrollposition erhalten.
    if (neu !== ansicht) window.scrollTo(0, 0);
    ansicht = neu;
  }
  // Pfeiltasten blättern durch die Jahre, solange kein Bedienelement den Fokus hat.
  window.addEventListener("keydown", (e) => {
    const richtung = { ArrowLeft: "Vorherige", ArrowRight: "Nächste" }[e.key];
    const fokus = document.activeElement;
    if (!richtung || e.altKey || e.ctrlKey || e.metaKey || (fokus !== document.body && !fokus.closest(".zeitrahmen"))) return;
    const ziel = app.querySelector(`a.pfeil[aria-label^="${richtung}"]`);
    if (ziel) { e.preventDefault(); location.hash = ziel.hash; }
  });
  window.addEventListener("hashchange", route);
  route();
})();
