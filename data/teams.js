// Alle 30 Teams mit Haupt- und Zweitfarbe (Näherungswerte).
window.TEAMS = [
  // Eastern Conference
  ["atl", "Atlanta", "Hawks", "#c8102e", "#fdb927", "Ost"],
  ["bos", "Boston", "Celtics", "#007a33", "#ffffff", "Ost"],
  ["bkn", "Brooklyn", "Nets", "#111111", "#ffffff", "Ost"],
  ["cha", "Charlotte", "Hornets", "#1d1160", "#00788c", "Ost"],
  ["chi", "Chicago", "Bulls", "#ce1141", "#000000", "Ost"],
  ["cle", "Cleveland", "Cavaliers", "#6f263d", "#ffb81c", "Ost"],
  ["det", "Detroit", "Pistons", "#c8102e", "#1d42ba", "Ost"],
  ["ind", "Indiana", "Pacers", "#002d62", "#fdbb30", "Ost"],
  ["mia", "Miami", "Heat", "#98002e", "#f9a01b", "Ost"],
  ["mil", "Milwaukee", "Bucks", "#00471b", "#eee1c6", "Ost"],
  ["nyk", "New York", "Knicks", "#006bb6", "#f58426", "Ost"],
  ["orl", "Orlando", "Magic", "#0077c0", "#000000", "Ost"],
  ["phi", "Philadelphia", "76ers", "#006bb6", "#ed174c", "Ost"],
  ["tor", "Toronto", "Raptors", "#ce1141", "#000000", "Ost"],
  ["was", "Washington", "Wizards", "#002b5c", "#e31837", "Ost"],
  // Western Conference
  ["dal", "Dallas", "Mavericks", "#00538c", "#b8c4ca", "West"],
  ["den", "Denver", "Nuggets", "#0e2240", "#fec524", "West"],
  ["gsw", "Golden State", "Warriors", "#1d428a", "#ffc72c", "West"],
  ["hou", "Houston", "Rockets", "#ce1141", "#ffffff", "West"],
  ["lac", "LA", "Clippers", "#c8102e", "#1d428a", "West"],
  ["lal", "Los Angeles", "Lakers", "#552583", "#fdb927", "West"],
  ["mem", "Memphis", "Grizzlies", "#5d76a9", "#12173f", "West"],
  ["min", "Minnesota", "Timberwolves", "#0c2340", "#78be20", "West"],
  ["nop", "New Orleans", "Pelicans", "#0c2340", "#c8102e", "West"],
  ["okc", "Oklahoma City", "Thunder", "#007ac1", "#ef3b24", "West"],
  ["phx", "Phoenix", "Suns", "#1d1160", "#e56020", "West"],
  ["por", "Portland", "Trail Blazers", "#e03a3e", "#000000", "West"],
  ["sac", "Sacramento", "Kings", "#5a2d81", "#ffffff", "West"],
  ["sas", "San Antonio", "Spurs", "#111111", "#c4ced4", "West"],
  ["uta", "Utah", "Jazz", "#002b5c", "#f9a01b", "West"],
].map(([id, stadt, name, farbe, zweit, conf]) => ({ id, stadt, name, farbe, zweit, conf }));

window.DATEN = {};
