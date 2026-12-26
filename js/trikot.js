// Zeichnet ein vereinfachtes Trikot mit Hose als SVG aus einer Beschreibung.
// Felder: basis, verlauf[], rand, rand2, seite, seite2, seiteForm, muster, musterFarbe, extra,
// wort, wortFarbe, wortRand, stil, bogen, schraeg, kasten, wortY, wortBreite, wortGroesse,
// nummerFarbe, nummerRand, nummerX, nummerY, nummerGroesse, patch, hose{basis,bund,seite,seite2,extra}
// In "extra" wird {ID} durch eine eindeutige Kennung ersetzt (für Verläufe).
(() => {
  let zaehler = 0;
  const FORM = "M62 8 L84 8 C86 34 114 34 116 8 L138 8 C138 52 148 78 170 90 L170 226 Q100 238 30 226 L30 90 C52 78 62 52 62 8 Z";
  const HOSE = "M36 246 Q100 254 164 246 L178 374 Q143 382 108 378 L100 318 L92 378 Q57 382 22 374 Z";
  const SCHRIFT = {
    block: "'Barlow Condensed', 'Arial Narrow', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    script: "'Pacifico', 'Brush Script MT', cursive",
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function muster(art, farbe) {
    let s = "";
    if (art === "parkett") {
      for (let x = 30; x < 180; x += 24) {
        for (let y = 0; y < 240; y += 24) {
          const quer = ((x - 30) / 24 + y / 24) % 2 === 0;
          for (let i = 4; i < 24; i += 8) s += quer ? `<path d="M${x} ${y + i}h24"/>` : `<path d="M${x + i} ${y}v24"/>`;
        }
      }
      return `<g stroke="${farbe}" stroke-width="3" opacity=".22">${s}</g>`;
    }
    if (art === "nadelstreifen") {
      for (let x = 34; x < 172; x += 11) s += `<path d="M${x} 0v240"/>`;
      return `<g stroke="${farbe}" stroke-width="1.4" opacity=".55">${s}</g>`;
    }
    if (art === "kleeblatt") {
      return `<g fill="${farbe}" opacity=".75">
        <circle cx="100" cy="105" r="42"/><circle cx="58" cy="158" r="42"/><circle cx="142" cy="158" r="42"/>
        <path d="M94 150 Q100 200 80 236 L104 236 Q112 190 108 150 Z"/></g>`;
    }
    return "";
  }

  // Seitenstreifen: links zeichnen und für rechts spiegeln.
  function seiten(t) {
    if (!t.seite) return "";
    const zweit = t.seite2 || t.rand;
    let s;
    if (t.seiteForm === "keil") {
      s = `<path d="M30 90 L62 190 L48 232 L30 228 Z" fill="${t.seite}"/><path d="M30 165 L55 205 L48 232 L30 228 Z" fill="${zweit}"/>`;
    } else if (t.seiteForm === "spitz") {
      s = `<path d="M30 95 L46 232 L38 232 L30 160 Z" fill="${t.seite}"/><path d="M30 160 L38 232 L30 230 Z" fill="${zweit}"/>`;
    } else {
      s = `<path d="M30 90 L45 84 L45 232 L30 228 Z" fill="${t.seite}"/>`;
      if (t.seiteForm === "rauten") {
        for (let y = 100; y < 230; y += 19) s += `<path d="M38 ${y} l5 7 l-5 7 l-5 -7 Z" fill="${zweit}"/>`;
      } else if (t.seiteForm === "geflecht") {
        for (let y = 90; y < 232; y += 8) s += `<path d="M30 ${y} l15 8 M45 ${y} l-15 8" stroke="${zweit}" stroke-width="1.5"/>`;
      } else {
        s += `<path d="M42 85 V231" stroke="${zweit}" stroke-width="3"/>`;
      }
    }
    return `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  }

  function hose(t, id) {
    const h = t.hose || {};
    const basis = h.basis || (t.verlauf ? t.verlauf.at(-1) : t.basis);
    const seite = h.seite || t.seite || t.rand;
    const seite2 = h.seite2 || t.seite2 || t.rand2 || basis;
    const streifen = `<path d="M36 246 L50 248 L40 380 L20 376 Z" fill="${seite}"/><path d="M47 248 L37 379" stroke="${seite2}" stroke-width="3.5"/>`;
    return `<clipPath id="${id}_hose"><path d="${HOSE}"/></clipPath>
      <g clip-path="url(#${id}_hose)">
        <rect x="0" y="240" width="200" height="145" fill="${basis}"/>
        ${streifen}<g transform="matrix(-1 0 0 1 200 0)">${streifen}</g>
        ${(h.extra || "").replaceAll("{ID}", id + "_h")}
        <path d="M36 246 Q100 254 164 246 L165 258 Q100 266 35 258 Z" fill="${h.bund || t.rand}"/>
        <rect x="0" y="240" width="200" height="145" fill="url(#${id}_schatten)"/>
      </g>
      <path d="${HOSE}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`;
  }

  window.trikotSVG = (t, nummer, titel) => {
    const id = "tk" + ++zaehler;
    const wort = String(t.wort || "");
    const groesse = t.wortGroesse || (wort.length > 9 ? 22 : wort.length > 8 ? 24 : wort.length > 6 ? 28 : 32);
    const breite = t.wortBreite || Math.min(108, wort.length * groesse * 0.56);
    const stil = `font-family:${SCHRIFT[t.stil] || SCHRIFT.block};font-weight:${t.stil === "script" ? 400 : 800}`;
    const kontur = t.wortRand ? `stroke="${t.wortRand}" stroke-width="3" paint-order="stroke"` : "";
    const nrKontur = t.nummerRand ? `stroke="${t.nummerRand}" stroke-width="4" paint-order="stroke"` : "";
    const y = t.wortY || (t.schraeg ? 108 : 102);
    let schriftzug = "";
    if (!wort) {
      schriftzug = "";
    } else if (t.kasten) {
      schriftzug = `<rect x="70" y="94" width="60" height="17" fill="#111" stroke="${t.wortFarbe}" stroke-width="2"/>
        <text x="100" y="107" style="${stil}" font-size="13" fill="${t.wortFarbe}" text-anchor="middle">${esc(wort)}</text>`;
    } else if (t.bogen) {
      schriftzug = `<path id="${id}_bogen" d="M42 ${y + 10} Q100 ${y - 20} 158 ${y + 10}" fill="none"/>
        <text style="${stil}" font-size="${groesse}" fill="${t.wortFarbe}" ${kontur} text-anchor="middle">
          <textPath href="#${id}_bogen" startOffset="50%" textLength="${breite}" lengthAdjust="spacingAndGlyphs">${esc(wort)}</textPath></text>`;
    } else {
      schriftzug = `<text x="100" y="${y}" style="${stil}" font-size="${groesse}" fill="${t.wortFarbe}" ${kontur}
        text-anchor="middle" textLength="${breite}" lengthAdjust="spacingAndGlyphs"
        ${t.schraeg ? `transform="rotate(-8 100 ${y - 8})"` : ""}>${esc(wort)}</text>`;
    }
    // Kleine Nummern auf Brusthöhe dürfen nicht über den Armausschnitt ragen.
    const nummerX = t.nummerY < 100 ? Math.min(122, Math.max(78, t.nummerX || 100)) : t.nummerX || 100;
    const patch = t.patch
      ? `<circle cx="74" cy="44" r="8" fill="#111" stroke="#fff"/><text x="74" y="48.5" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${esc(t.patch)}</text>`
      : "";
    const grund = t.verlauf
      ? `<linearGradient id="${id}_grund" x1="0" y1="0" x2="0" y2="1">${t.verlauf
          .map((f, i) => `<stop offset="${i / (t.verlauf.length - 1)}" stop-color="${f}"/>`).join("")}</linearGradient>
         <rect width="200" height="240" fill="url(#${id}_grund)"/>`
      : `<rect width="200" height="240" fill="${t.basis}"/>`;
    return `<svg class="trikot" viewBox="0 0 200 386" role="img" aria-label="${titel}">
      <linearGradient id="${id}_schatten" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".25" stop-color="#000" stop-opacity="0"/>
        <stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset=".75" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      ${hose(t, id)}
      <clipPath id="${id}"><path d="${FORM}"/></clipPath>
      <g clip-path="url(#${id})">
        ${grund}
        ${muster(t.muster, t.musterFarbe || t.rand)}
        ${seiten(t)}
        ${(t.extra || "").replaceAll("{ID}", id)}
        <path d="${FORM}" fill="none" stroke="${t.rand}" stroke-width="13"/>
        ${t.rand2 ? `<path d="${FORM}" fill="none" stroke="${t.rand2}" stroke-width="4"/>` : ""}
        <rect width="200" height="240" fill="url(#${id}_schatten)"/>
      </g>
      <path d="${FORM}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
      ${schriftzug}
      <text x="${nummerX}" y="${t.nummerY || 180}" style="font-family:${SCHRIFT.block};font-weight:800"
        font-size="${t.nummerGroesse || 66}" fill="${t.nummerFarbe}" ${nrKontur} text-anchor="middle">${esc(nummer)}</text>
      ${patch}
    </svg>`;
  };
})();
