// Table du Vallon : la carte du mois, les régimes et la réservation sur plan. Le dessin d'accueil est dans feu.js.
// Rien n'est envoyé ni enregistré : les disponibilités sont simulées à partir de la date.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add("js");

/* ---------- Menu du téléphone ---------- */
const boutonMenu = $(".menu"), nav = $("#navigation");
const basculer = (ouvert) => { nav.classList.toggle("ouvert", ouvert); boutonMenu.setAttribute("aria-expanded", ouvert); };
boutonMenu.addEventListener("click", () => basculer(!nav.classList.contains("ouvert")));
nav.addEventListener("click", (e) => e.target.closest("a") && basculer(false));
addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("ouvert")) { basculer(false); boutonMenu.focus(); } });

/* ---------- Dates ---------- */
const nf = (o) => new Intl.DateTimeFormat("fr-CH", o);
const JOUR = nf({ weekday: "short" }), MOIS = nf({ month: "short" }), MOISLONG = nf({ month: "long" }), LONG = nf({ weekday: "long", day: "numeric", month: "long" });
const deux = (n) => String(n).padStart(2, "0"), cle = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
const FERIES = ["12-24", "12-25", "01-01"];
const ouvert = (d) => d.getDay() >= 2 && !FERIES.includes(cle(d).slice(5));
const maintenant = new Date();
/** Les dix prochains soirs ouverts ; le soir même se réserve en ligne jusqu'à 16 h. */
const soirs = []; for (let i = maintenant.getHours() < 16 ? 0 : 1; soirs.length < 10; i++) { const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + i); if (ouvert(d)) soirs.push(d); }

/* ---------- Régimes : un seul choix, tenu à jour sur la carte et dans la réservation ---------- */
const REGIMES = { v: ["Viande", "viande"], p: ["Poisson", "poisson"], c: ["Porc", "porc"], g: ["Gluten", "gluten"], l: ["Lait", "lait"], o: ["Œuf", "œuf"], n: ["Fruits à coque", "fruits à coque"], a: ["Alcool", "alcool"] };
let sans = [];
const sansTexte = () => sans.map((x) => `sans ${REGIMES[x][1]}`).join(", ");
for (const z of $$("[data-regimes]")) z.innerHTML = Object.entries(REGIMES).map(([k, [nom]]) => `<label><input type="checkbox" name="sans" value="${k}"> <span>${nom}</span></label>`).join("");
function poserRegimes(liste) { sans = Object.keys(REGIMES).filter((k) => liste.includes(k)); for (const x of $$("[name=sans]")) x.checked = sans.includes(x.value); filtrer(); }
addEventListener("change", (e) => { if (e.target.name === "sans") poserRegimes(e.target.checked ? [...sans, e.target.value] : sans.filter((x) => x !== e.target.value)); });

/* ---------- La carte : chaque plat paraît pendant les mois de sa saison ---------- */
const carte = $("#filtres"); carte.hidden = false;
$("#mois").innerHTML = Array.from({ length: 12 }, (_, m) => { const d = new Date(2026, m, 1); return `<label><input type="radio" name="mois" value="${m + 1}" aria-label="${MOISLONG.format(d)}"><span aria-hidden="true">${MOIS.format(d)}</span></label>`; }).join("");
const servi = (m, [debut, fin]) => (debut <= fin ? m >= debut && m <= fin : m >= debut || m <= fin);
const nomMois = (m) => MOISLONG.format(new Date(2026, m - 1, 1)), deMois = (m) => (/^[aeo]/.test(nomMois(m)) ? "d’" : "de ") + nomMois(m);
function filtrer() {
  const m = +carte.mois.value; let ok = 0, total = 0;
  for (const li of $$(".service li")) {
    const saison = li.dataset.m.split("-").map(Number), note = $("small", li), gene = li.dataset.a.split(" ").filter((a) => sans.includes(a));
    li.hidden = !servi(m, saison); note.textContent = saison[1] === m && saison[1] - saison[0] !== 11 ? `Jusqu’à fin ${nomMois(m)}` : "";
    li.classList.toggle("ecarte", gene.length > 0); $("em", li)?.remove();
    if (gene.length) { const e = document.createElement("em"); e.textContent = `Contient : ${gene.map((g) => REGIMES[g][1]).join(", ")}`; li.append(e); }
    if (!li.hidden) { total++; ok += !gene.length; }
  }
  $("#carte-titre").textContent = `La carte ${deMois(m)}`; $("#titre-imprime").textContent = `Carte ${deMois(m)}${sans.length ? ", " + sansTexte() : ""}`;
  $("#compte").textContent = sans.length ? `${ok} plats sur ${total} conviennent` : `${total} plats ce mois-ci`;
}
const poserMois = (m) => { carte.mois.value = m; filtrer(); };
carte.addEventListener("change", (e) => e.target.name === "mois" && filtrer()); carte.addEventListener("submit", (e) => e.preventDefault());
$("#imprimer").addEventListener("click", () => print());

/* ---------- La salle : huit tables, vingt-quatre couverts ---------- */
// Position sur le plan couché (1000 x 640) et sur le plan debout du téléphone (600 x 930).
const TABLES = [
  { n: 1, c: 2, lieu: "face au foyer", a: [262, 158], b: [150, 226] }, { n: 2, c: 2, lieu: "face au foyer", a: [262, 482], b: [450, 226] },
  { n: 3, c: 4, lieu: "au centre de la salle", a: [470, 320], b: [160, 412] }, { n: 4, c: 4, lieu: "le long du mur de pierre", a: [470, 118], b: [440, 412] },
  { n: 5, c: 4, lieu: "près de l’entrée", a: [470, 522], b: [160, 622] }, { n: 6, c: 4, lieu: "au centre de la salle", a: [690, 320], b: [440, 622] },
  { n: 7, c: 2, lieu: "près de la fenêtre, côté lac", a: [868, 172], b: [150, 818] }, { n: 8, c: 2, lieu: "près de la fenêtre, côté lac", a: [868, 468], b: [450, 818] },
];
// Dès cinq personnes, la table 6 rejoint l'une de ces trois tables : [place de la table choisie, place de la table 6].
const MOBILE = 6, GROUPES = { 3: { a: [[470, 320], [622, 320]], b: [[106, 412], [258, 412]] }, 4: { a: [[470, 118], [622, 118]], b: [[494, 412], [342, 412]] }, 5: { a: [[470, 522], [622, 522]], b: [[160, 622], [312, 622]] } };
const hasard = (texte) => { let h = 2166136261; for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const prise = (d, n) => hasard(`${cle(d)}/${n}`) < (d.getDay() === 6 ? 0.72 : d.getDay() === 5 ? 0.58 : 0.4);
const table = (n) => TABLES.find((t) => t.n === n), groupe = (c) => c > 4 && c < 9;
const convient = (d, t, c) => !prise(d, t.n) && (groupe(c) ? t.n in GROUPES && !prise(d, MOBILE) : t.c >= c && t.c - c < 2 + (c === 1));
const libres = (d, c) => TABLES.filter((t) => convient(d, t, c));
const etat = { soir: soirs[0], couverts: 2, heure: "19 h 00", table: null };
const f = $("#reserver"), rapide = $("#rapide"), plan = $("#plan"), zone = $("#etat"), debout = matchMedia("(max-width:620px)"), calme = matchMedia("(prefers-reduced-motion: reduce)");
const nomTable = () => (groupe(etat.couverts) ? `Tables ${etat.table} et ${MOBILE} rapprochées` : `Table ${etat.table}`);

/** Place de chaque table : la table 6 se déplace quand un groupe a choisi sa voisine. */
function place(t) { const v = debout.matches ? "b" : "a", g = groupe(etat.couverts) && etat.table && GROUPES[etat.table][v]; return g && t.n === etat.table ? g[0] : g && t.n === MOBILE ? g[1] : t[v]; }
let avant6 = null;
function dessinerSalle() {
  const v = debout.matches, L = v ? 600 : 1000, H = v ? 930 : 640, bougies = [], tables = [], G = groupe(etat.couverts);
  const planches = Array.from({ length: Math.ceil(H / 40) }, (_, i) => `<rect y="${i * 40}" width="${L}" height="39" fill="hsl(${22 + (i * 7) % 6} 30% ${10 + ((i * 5) % 4)}%)"/><path d="M${(i * 173) % L} ${i * 40}v39M${(i * 397 + 260) % L} ${i * 40}v39" stroke="#0a0705" stroke-width="1.5"/>`).join("");
  for (const t of TABLES) {
    const [x, y] = place(t), rond = t.c === 2, reservee = prise(etat.soir, t.n), choisie = etat.table === t.n || (G && etat.table && t.n === MOBILE), libre = convient(etat.soir, t, etat.couverts) || (G && t.n === MOBILE && libres(etat.soir, etat.couverts).length > 0);
    const bois = libre ? (choisie ? "url(#boisvif)" : "url(#bois)") : reservee ? "url(#boiseteint)" : "url(#boisnu)";
    // Couverts dressés : ceux du groupe sur une table libre, tous sur une table réservée, aucun sur une table d'une autre taille.
    const mis = libre ? (G ? (t.n === MOBILE ? Math.floor : Math.ceil)(etat.couverts / 2) : Math.min(etat.couverts, t.c)) : reservee ? t.c : 0;
    const places = rond ? [[0, -62], [0, 62]] : [[-36, -72], [36, 72], [36, -72], [-36, 72]];
    const chaises = places.map(([a, b], i) => `<rect x="${x + a - 19}" y="${y + b - 13}" width="38" height="26" rx="9" fill="${libre && i < mis ? "#5a3d29" : "#2a1e17"}" stroke="#0a0705" stroke-width="2"/>`).join("");
    const couverts = places.slice(0, mis).map(([a, b]) => { const cx = x + a, cy = y + Math.sign(b) * (rond ? 27 : 32); return `<circle cx="${cx}" cy="${cy}" r="13" fill="${libre ? "#efe6d8" : "#5d5047"}"/><circle cx="${cx}" cy="${cy}" r="8.5" fill="none" stroke="#0003" stroke-width="1.5"/><path d="M${cx - 18} ${cy - 8}v16M${cx + 18} ${cy - 8}v16" stroke="${libre ? "#d9c9b1" : "#4c4038"}" stroke-width="2"/>`; }).join("");
    const plateau = rond ? `<circle cx="${x + 5}" cy="${y + 9}" r="49" fill="#0007"/><circle cx="${x}" cy="${y}" r="48" fill="${bois}" stroke="#1a100a" stroke-width="2"/>` : `<rect x="${x - 71}" y="${y - 47}" width="152" height="112" rx="8" fill="#0007"/><rect x="${x - 76}" y="${y - 56}" width="152" height="112" rx="7" fill="${bois}" stroke="#1a100a" stroke-width="2"/><path d="M${x - 74} ${y - 19}h148M${x - 74} ${y + 19}h148" stroke="#0003" stroke-width="1.5"/>`;
    const chevalet = !libre && reservee ? `<path d="M${x - 15} ${y + 8}l4-15h22l4 15z" fill="#cbbba6"/><path d="M${x - 8} ${y - 1}h16M${x - 9} ${y + 3.5}h18" stroke="#5a4a3c" stroke-width="1.5"/>` : "";
    const numero = `<text x="${x - (rond ? 31 : 64)}" y="${y + 9}" text-anchor="middle" fill="${libre ? "#fff1d8" : "#b9a797"}" font-size="${v ? 28 : 24}" font-family="Fraunces,serif">${t.n}</text>`;
    tables.push(`<g data-t="${t.n}">${chaises}${plateau}${couverts}${chevalet}${numero}</g>`);
    if (libre) bougies.push(`<g data-t="${t.n}"><circle cx="${x}" cy="${y}" r="${choisie ? 210 : 150}" fill="url(#lueur)" opacity="${choisie ? 1 : 0.72}"/><circle cx="${x}" cy="${y}" r="7" fill="#fff3d6"/><circle cx="${x}" cy="${y}" r="13" fill="#ffb14d" opacity=".55"/></g>`);
  }
  const foyer = v ? `<rect x="170" y="0" width="260" height="92" fill="#070403"/><rect x="190" y="14" width="220" height="62" rx="6" fill="url(#feu)"/><ellipse cx="300" cy="70" rx="330" ry="180" fill="url(#lueur)" opacity=".9"/>` : `<rect x="0" y="200" width="104" height="240" fill="#070403"/><rect x="14" y="222" width="72" height="196" rx="6" fill="url(#feu)"/><ellipse cx="70" cy="320" rx="230" ry="300" fill="url(#lueur)" opacity=".9"/>`;
  const fenetre = v ? `<path d="M0 922h600" stroke="#5a6b86" stroke-width="16"/><path d="M200 914v16M400 914v16" stroke="#17120e" stroke-width="8"/>` : `<path d="M992 40v560" stroke="#5a6b86" stroke-width="16"/><path d="M984 226h16M984 414h16" stroke="#17120e" stroke-width="8"/>`;
  const legende = (x, y, mot, a = 0) => `<text x="${x}" y="${y}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ""} text-anchor="middle" fill="#c9b6a3" font-size="${v ? 22 : 17}" font-family="Inter Tight,sans-serif">${mot}</text>`;
  const reperes = v ? legende(500, 40, "Foyer") + legende(300, 904, "Fenêtre, côté lac") : legende(52, 470, "Foyer") + legende(972, 320, "Fenêtre, côté lac", -90);
  plan.innerHTML = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><defs>
    <radialGradient id="lueur"><stop offset="0" stop-color="#ffae55" stop-opacity=".62"/><stop offset=".45" stop-color="#e9772a" stop-opacity=".2"/><stop offset="1" stop-color="#c2500f" stop-opacity="0"/></radialGradient>
    <linearGradient id="bois" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#a86f3e"/><stop offset=".5" stop-color="#8a5830"/><stop offset="1" stop-color="#7a4a27"/></linearGradient>
    <linearGradient id="boisvif" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#c98a4a"/><stop offset="1" stop-color="#a2683a"/></linearGradient>
    <linearGradient id="boisnu"><stop offset="0" stop-color="#4d3727"/><stop offset="1" stop-color="#3f2c1f"/></linearGradient><linearGradient id="boiseteint"><stop offset="0" stop-color="#34261d"/><stop offset="1" stop-color="#2a1e17"/></linearGradient>
    <radialGradient id="feu"><stop offset="0" stop-color="#ffd58a"/><stop offset=".35" stop-color="#ff7a24"/><stop offset="1" stop-color="#5c1604"/></radialGradient></defs>
    ${planches}<rect width="${L}" height="${H}" fill="#0a0705" opacity=".3"/>${foyer}${fenetre}${tables.join("")}<g style="mix-blend-mode:screen">${bougies.join("")}</g>${reperes}
    <rect x="3" y="3" width="${L - 6}" height="${H - 6}" fill="none" stroke="#2b211a" stroke-width="6"/></svg>`;
  for (const t of TABLES) {
    const libre = convient(etat.soir, t, etat.couverts), choisie = etat.table === t.n, double = G && choisie, [x, y] = place(t), autre = double ? place(table(MOBILE))[0] : x, b = document.createElement("button");
    b.type = "button"; b.className = "table"; b.dataset.n = t.n; b.dataset.forme = t.c === 2 ? "rond" : "rect"; b.disabled = !libre; b.setAttribute("aria-pressed", choisie);
    b.setAttribute("aria-label", G && libre ? `Tables ${t.n} et ${MOBILE} rapprochées, 8 couverts, ${t.lieu}, libres` : `Table ${t.n}, ${t.c} couverts, ${t.lieu}, ${libre ? "libre" : prise(etat.soir, t.n) ? "déjà réservée" : G && t.n === MOBILE ? "se rapproche de la table choisie" : "pas adaptée à ce nombre de couverts"}`);
    const l = (t.c === 2 ? 100 : 160) + (double ? 152 : 0), h = t.c === 2 ? 100 : 120; Object.assign(b.style, { left: `${((x + autre) / 2 / L) * 100}%`, top: `${(y / H) * 100}%`, width: `${(l / L) * 100}%`, height: `${(h / H) * 100}%` }); plan.append(b);
  }
  // La table 6 glisse jusqu'à sa voisine, ou regagne sa place.
  const ici = place(table(MOBILE));
  if (avant6 && avant6.v === v && !calme.matches && (avant6.x !== ici[0] || avant6.y !== ici[1])) for (const g of $$(`[data-t="${MOBILE}"]`, plan)) g.animate([{ transform: `translate(${avant6.x - ici[0]}px,${avant6.y - ici[1]}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,.7,.2,1)" });
  avant6 = { v, x: ici[0], y: ici[1] };
}
function dire() {
  const L = libres(etat.soir, etat.couverts), soir = LONG.format(etat.soir), ajouter = (balise, texte) => { const n = document.createElement(balise); n.textContent = texte; zone.append(n); return n; }; zone.textContent = "";
  $("#coordonnees").hidden = !etat.table; $("#recap").hidden = true;
  if (etat.couverts > 8) ajouter("span", "De neuf à vingt-quatre personnes, la salle se réserve en partie ou en entier, par téléphone : +41 21 000 00 00.");
  else if (etat.table) ajouter("span", `${nomTable()}, ${table(etat.table).lieu}, ${soir} à ${etat.heure}.`);
  else if (L.length && groupe(etat.couverts)) ajouter("span", `${L.length === 1 ? "Un emplacement" : `${L.length} emplacements`} pour ${etat.couverts} personnes ${soir}. La table ${MOBILE} rejoint la table choisie.`);
  else if (L.length) ajouter("span", `${L.length === 1 ? "Une table libre" : `${L.length} tables libres`} ${soir}, bougie allumée sur le plan.`);
  else {
    ajouter("span", `Complet ${soir} pour ce nombre de couverts.`);
    const d = soirs.find((x) => x > etat.soir && libres(x, etat.couverts).length) || soirs.find((x) => libres(x, etat.couverts).length);
    if (d) { const b = ajouter("button", `Voir ${LONG.format(d)}`); b.type = "button"; b.addEventListener("click", () => { choisirSoir(d); $(".table:not(:disabled)")?.focus({ preventScroll: true }); }); } else ajouter("small", "Liste d’attente par téléphone : +41 21 000 00 00.");
  }
  if (cle(etat.soir).endsWith("12-31") && etat.couverts < 9) ajouter("small", "Le 31 décembre, le menu Vallon est servi à toute la salle.");
}
function rafraichir() { if (etat.table && !convient(etat.soir, table(etat.table), etat.couverts)) etat.table = null; dessinerSalle(); dire(); }
function choisirSoir(d) { etat.soir = d; f.soir.value = cle(d); rapide.soir.value = cle(d); poserMois(d.getMonth() + 1); rafraichir(); }
function choisirCouverts(n) { if (groupe(n) !== groupe(etat.couverts)) etat.table = null; etat.couverts = n; f.couverts.value = n; rapide.couverts.value = n; }

for (const s of [f.couverts, rapide.couverts]) { for (let n = 1; n < 9; n++) s.add(new Option(`${n} ${n > 1 ? "personnes" : "personne"}`, n)); s.add(new Option("9 personnes et plus", 9)); s.value = 2; }
for (const d of soirs) {
  rapide.soir.add(new Option(`${JOUR.format(d)} ${d.getDate()} ${MOIS.format(d)}`, cle(d)));
  $("#soirs").insertAdjacentHTML("beforeend", `<label><input type="radio" name="soir" value="${cle(d)}" aria-label="${LONG.format(d)}"><span aria-hidden="true">${JOUR.format(d)}<b>${d.getDate()}</b>${MOIS.format(d)}</span></label>`);
}
debout.addEventListener("change", dessinerSalle);
plan.addEventListener("click", (e) => { const b = e.target.closest(".table"); if (!b) return; const n = +b.dataset.n; etat.table = etat.table === n ? null : n; dessinerSalle(); dire(); $(`.table[data-n="${n}"]`).focus({ preventScroll: true }); });
f.addEventListener("change", ({ target: x }) => { if (x.name === "soir") choisirSoir(soirs.find((d) => cle(d) === x.value)); if (x.name === "couverts") { choisirCouverts(+x.value); rafraichir(); } if (x.name === "heure") { etat.heure = x.value; dire(); } if (x.name === "sans") $("#recap").hidden || dire(); });
rapide.addEventListener("submit", (e) => { e.preventDefault(); choisirCouverts(+rapide.couverts.value); choisirSoir(soirs.find((d) => cle(d) === rapide.soir.value)); $("#salle").scrollIntoView(); ($(".table:not(:disabled)") || $("#etat button"))?.focus({ preventScroll: true }); });

/* ---------- Le lien : la composition tient dans l'ancre, sans nom ni téléphone ---------- */
const HEURES = [...f.heure.options].map((o) => o.value);
const lien = () => `${location.origin}${location.pathname}#soir=${cle(etat.soir)}&couverts=${etat.couverts}&heure=${etat.heure.replace(/\D/g, "")}&table=${etat.table}${sans.length ? `&sans=${sans.join("")}` : ""}`;
/** Chaque valeur lue est comparée aux choix possibles ; ce qui n'en fait pas partie est ignoré. */
function lireLien() {
  const q = new URLSearchParams(location.hash.slice(1)); if (!q.has("soir")) return false;
  const d = soirs.find((x) => cle(x) === q.get("soir")), n = Number(q.get("couverts")), h = HEURES.find((x) => x.replace(/\D/g, "") === q.get("heure")), t = table(Number(q.get("table")));
  if (Number.isInteger(n) && n > 0 && n < 9) choisirCouverts(n); if (h) f.heure.value = etat.heure = h;
  poserRegimes([...(q.get("sans") || "")]); etat.table = d && t && convient(d, t, etat.couverts) ? t.n : null; choisirSoir(d || soirs[0]);
  if (!d) { const s = document.createElement("small"); s.textContent = "Le soir du lien n’est plus proposé. Voici le prochain."; zone.append(s); }
  $("#salle").scrollIntoView({ behavior: "instant" }); return true;
}
choisirSoir(soirs[0]); lireLien(); addEventListener("hashchange", lireLien);

/* ---------- Le fichier d'agenda ---------- */
/** Ligne iCalendar : caractères réservés échappés, coupée à 74 octets comme le demande la norme. */
const ligne = (nom, texte) => { const o = new TextEncoder(); let l = "", s = []; for (const c of `${nom}:${texte}`) { if (o.encode(l + c).length > 74) { s.push(l); l = " "; } l += c; } return [...s, l].join("\r\n"); };
const propre = (t) => t.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
function agenda() {
  const jour = cle(etat.soir).replaceAll("-", ""), [h, m] = etat.heure.match(/\d+/g), utc = new Date().toISOString().replace(/[-:]|\.\d+/g, ""), n = etat.couverts;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Table du Vallon//Demonstration//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Europe/Zurich", "BEGIN:STANDARD", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "END:STANDARD", "BEGIN:DAYLIGHT", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "END:DAYLIGHT", "END:VTIMEZONE",
    "BEGIN:VEVENT", `UID:${jour}-${etat.table}-${utc}@tableduvallon.example`, `DTSTAMP:${utc}`, `DTSTART;TZID=Europe/Zurich:${jour}T${h}${m}00`, "DURATION:PT2H30M", "STATUS:TENTATIVE",
    ligne("SUMMARY", propre(`Table du Vallon, ${n} ${n > 1 ? "personnes" : "personne"}`)), ligne("LOCATION", propre("Table du Vallon, Chemin du Vallon 12, 1096 Cully")),
    ligne("DESCRIPTION", propre(`${nomTable()}, ${table(etat.table).lieu}.\n${sans.length ? `À signaler à la cuisine : ${sansTexte()}.\n` : ""}Un empêchement : +41 21 000 00 00.\nSite de démonstration : restaurant fictif, aucune table n’est retenue.`)), ligne("URL", lien()),
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT24H", ligne("DESCRIPTION", propre("Demain, Table du Vallon")), "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

/* ---------- La demande ---------- */
const controler = (champ, message) => { const refus = message(champ.value.trim()); $(`#${champ.id}-e`).textContent = refus; if (refus) champ.setAttribute("aria-invalid", "true"); else champ.removeAttribute("aria-invalid"); return !refus; };
const REGLES = { nom: (v) => (/\p{L}.*\p{L}/u.test(v) ? "" : "Indiquez le nom de la réservation."), tel: (v) => { const n = v.replace(/\D/g, "").length; return /^[\d\s+().\/-]+$/.test(v) && n >= 9 && n <= 15 ? "" : "Indiquez un numéro de neuf à quinze chiffres."; } };
for (const id in REGLES) $("#" + id).addEventListener("input", (e) => e.target.hasAttribute("aria-invalid") && controler(e.target, REGLES[id]));
f.addEventListener("submit", (e) => {
  e.preventDefault(); if (!etat.table) return;
  const refus = Object.keys(REGLES).filter((id) => !controler($("#" + id), REGLES[id])); if (refus.length) { $("#" + refus[0]).focus(); return; }
  const r = $("#recap"), n = etat.couverts, ajouter = (balise, texte, parent = r) => { const x = document.createElement(balise); x.textContent = texte; parent.append(x); return x; }; r.textContent = "";
  const bouton = (texte, agir, parent) => { const b = ajouter("button", texte, parent); b.type = "button"; b.addEventListener("click", () => agir(b)); return b; };
  ajouter("h3", "Demande prête"); ajouter("p", `${LONG.format(etat.soir)[0].toUpperCase()}${LONG.format(etat.soir).slice(1)} à ${etat.heure}, ${n} ${n > 1 ? "personnes" : "personne"}.`); ajouter("p", `${nomTable()}, ${table(etat.table).lieu}.`); ajouter("p", `Nom et téléphone : ${$("#nom").value.trim()}, ${$("#tel").value.trim()}.`);
  if (sans.length) ajouter("p", `À signaler à la cuisine : ${sansTexte()}.`); const plus = $$("[name=venue]:checked", f).map((x) => x.value); if (plus.length) ajouter("p", `À prévoir : ${plus.join(", ")}.`); if ($("#mot").value.trim()) ajouter("p", `Précision : ${$("#mot").value.trim()}`);
  ajouter("p", "Démonstration : rien n’est envoyé.");
  const suite = ajouter("div", ""), dit = ajouter("p", ""); suite.className = "suite"; dit.className = "dit"; dit.setAttribute("role", "status");
  bouton("Mettre dans l’agenda", () => { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([agenda()], { type: "text/calendar;charset=utf-8" })); a.href = u; a.download = `table-du-vallon-${cle(etat.soir)}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); dit.textContent = "Fichier d’agenda créé, avec un rappel la veille."; }, suite);
  bouton("Copier le lien pour les convives", async () => { try { await navigator.clipboard.writeText(lien()); dit.textContent = "Lien copié. Il montre le soir, l’heure et la table, sans nom ni téléphone."; } catch { dit.textContent = `Lien à copier : ${lien()}`; } }, suite);
  bouton(sans.length ? `Imprimer la carte ${sansTexte()}` : `Imprimer la carte ${deMois(+carte.mois.value)}`, () => print(), suite);
  bouton("Modifier", () => { r.hidden = true; $("#coordonnees").hidden = false; $("#nom").focus(); }, suite);
  $("#coordonnees").hidden = true; r.hidden = false; r.focus();
});

/* ---------- Ce soir ---------- */
{
  const auj = ouvert(maintenant), fin = maintenant.getDay() === 6 ? 23 : 22.5, h = maintenant.getHours() + maintenant.getMinutes() / 60, suivant = soirs.find((d) => cle(d) !== cle(maintenant));
  $("#ce-soir").textContent = auj && h < 16 ? "Ouvert ce soir dès 19 h. Réservation en ligne jusqu’à 16 h." : auj && h < fin ? "Ouvert ce soir. Pour une table de dernière minute, appelez le +41 21 000 00 00." : `Prochain service : ${LONG.format(suivant)}, dès 19 h.`;
}
