// Table du Vallon : la carte filtrable et la réservation sur plan. Le dessin d'accueil est dans feu.js.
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
const JOUR = nf({ weekday: "short" }), MOIS = nf({ month: "short" }), LONG = nf({ weekday: "long", day: "numeric", month: "long" });
const cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const FERIES = ["12-24", "12-25", "01-01"];
const ouvert = (d) => d.getDay() >= 2 && !FERIES.includes(cle(d).slice(5));
const maintenant = new Date();
/** Les quinze prochains soirs ouverts ; le soir même se réserve en ligne jusqu'à 16 h. */
const soirs = []; for (let i = maintenant.getHours() < 16 ? 0 : 1; soirs.length < 15; i++) { const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + i); if (ouvert(d)) soirs.push(d); }

/* ---------- La carte ---------- */
{
  const lundi = new Date(maintenant); lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  $("#carte-semaine").textContent = `Semaine du ${nf({ day: "numeric", month: "long" }).format(lundi)}. Elle suit les arrivages.`;
  const f = $("#filtres"); f.hidden = false; const mois = maintenant.getMonth(); f.saison.value = mois >= 4 && mois <= 8 ? "ete" : "hiver";
  const NOMS = { v: "viande ou poisson", g: "gluten", l: "lait", n: "fruits à coque", o: "œuf" };
  const filtrer = () => {
    const sans = $$("[name=sans]:checked", f).map((x) => x.value); let ok = 0, total = 0;
    for (const s of $$(".saison")) {
      const active = s.dataset.saison === f.saison.value; s.hidden = !active;
      for (const li of $$("li", s)) {
        const gene = li.dataset.a.split(" ").filter((a) => sans.includes(a)); li.classList.toggle("ecarte", gene.length > 0); $("em", li)?.remove();
        if (gene.length) { const e = document.createElement("em"); e.textContent = `Contient : ${gene.map((g) => NOMS[g]).join(", ")}`; li.append(e); }
        if (active) { total++; ok += !gene.length; }
      }
    }
    $("#compte").textContent = sans.length ? `${ok} plats sur ${total} conviennent` : "";
  };
  f.addEventListener("change", filtrer); f.addEventListener("submit", (e) => e.preventDefault()); filtrer();
}

/* ---------- La salle : huit tables, vingt-quatre couverts ---------- */
// Position sur le plan couché (1000 x 640) et sur le plan debout du téléphone (600 x 930).
const TABLES = [
  { n: 1, c: 2, lieu: "face au foyer", a: [262, 158], b: [150, 226] }, { n: 2, c: 2, lieu: "face au foyer", a: [262, 482], b: [450, 226] },
  { n: 3, c: 4, lieu: "au centre de la salle", a: [470, 320], b: [160, 412] }, { n: 4, c: 4, lieu: "le long du mur de pierre", a: [470, 118], b: [440, 412] },
  { n: 5, c: 4, lieu: "près de l’entrée", a: [470, 522], b: [160, 622] }, { n: 6, c: 4, lieu: "au centre de la salle", a: [690, 320], b: [440, 622] },
  { n: 7, c: 2, lieu: "près de la fenêtre, côté lac", a: [868, 172], b: [150, 818] }, { n: 8, c: 2, lieu: "près de la fenêtre, côté lac", a: [868, 468], b: [450, 818] },
];
const hasard = (texte) => { let h = 2166136261; for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const prise = (d, t) => hasard(`${cle(d)}/${t.n}`) < (d.getDay() === 6 ? 0.72 : d.getDay() === 5 ? 0.58 : 0.4);
const convient = (d, t, c) => !prise(d, t) && t.c >= c && t.c - c < 2 + (c === 1);
const etat = { soir: soirs[0], couverts: 2, heure: "19 h 00", table: null };
const f = $("#reserver"), plan = $("#plan"), zone = $("#etat"), debout = matchMedia("(max-width:620px)");

function dessinerSalle() {
  const v = debout.matches, L = v ? 600 : 1000, H = v ? 930 : 640, bougies = [], tables = [];
  const planches = Array.from({ length: Math.ceil(H / 40) }, (_, i) => `<rect y="${i * 40}" width="${L}" height="39" fill="hsl(${22 + (i * 7) % 6} 30% ${9 + ((i * 5) % 4)}%)"/><path d="M${(i * 173) % L} ${i * 40}v39M${(i * 397 + 260) % L} ${i * 40}v39" stroke="#0a0705" stroke-width="1.5"/>`).join("");
  for (const t of TABLES) {
    const [x, y] = v ? t.b : t.a, libre = convient(etat.soir, t, etat.couverts), prisee = prise(etat.soir, t), choisie = etat.table === t.n;
    const deux = t.c === 2, bois = libre ? (choisie ? "url(#boisvif)" : "url(#bois)") : "url(#boiseteint)";
    const places = deux ? [[0, -62, 0], [0, 62, 0]] : [[-36, -72, 0], [36, -72, 0], [-36, 72, 0], [36, 72, 0]];
    const chaises = places.map(([a, b]) => `<rect x="${x + a - 19}" y="${y + b - 13}" width="38" height="26" rx="9" fill="${libre ? "#4a3222" : "#241a14"}" stroke="#0a0705" stroke-width="2"/>`).join("");
    const couverts = places.map(([a, b]) => { const cx = x + a, cy = y + Math.sign(b) * (deux ? 27 : 32); return `<circle cx="${cx}" cy="${cy}" r="13" fill="${libre ? "#efe6d8" : "#5d5047"}"/><circle cx="${cx}" cy="${cy}" r="8.5" fill="none" stroke="#0003" stroke-width="1.5"/><path d="M${cx - 18} ${cy - 8}v16M${cx + 18} ${cy - 8}v16" stroke="${libre ? "#d9c9b1" : "#4c4038"}" stroke-width="2"/>`; }).join("");
    const plateau = deux ? `<circle cx="${x + 5}" cy="${y + 9}" r="49" fill="#0007"/><circle cx="${x}" cy="${y}" r="48" fill="${bois}" stroke="#1a100a" stroke-width="2"/>` : `<rect x="${x - 71}" y="${y - 47}" width="152" height="112" rx="8" fill="#0007"/><rect x="${x - 76}" y="${y - 56}" width="152" height="112" rx="7" fill="${bois}" stroke="#1a100a" stroke-width="2"/><path d="M${x - 74} ${y - 19}h148M${x - 74} ${y + 19}h148" stroke="#0003" stroke-width="1.5"/>`;
    tables.push(`<g>${chaises}${plateau}${couverts}</g>`);
    if (libre) bougies.push(`<circle cx="${x}" cy="${y}" r="${choisie ? 210 : 150}" fill="url(#lueur)" opacity="${choisie ? 1 : 0.72}"/><circle cx="${x}" cy="${y}" r="7" fill="#fff3d6"/><circle cx="${x}" cy="${y}" r="13" fill="#ffb14d" opacity=".55"/>`);
    else tables.push(`<circle cx="${x}" cy="${y}" r="6" fill="#6d5d50"/>`);
    tables.push(`<text x="${x + (deux ? 62 : 90)}" y="${y + 6}" fill="${libre ? "#ffd9a3" : "#a08d7e"}" font-size="${v ? 21 : 19}" font-family="Inter Tight,sans-serif">${t.n}</text>`);
  }
  const foyer = v ? `<rect x="170" y="0" width="260" height="92" fill="#070403"/><rect x="190" y="14" width="220" height="62" rx="6" fill="url(#feu)"/><ellipse cx="300" cy="70" rx="330" ry="180" fill="url(#lueur)" opacity=".9"/>` : `<rect x="0" y="200" width="104" height="240" fill="#070403"/><rect x="14" y="222" width="72" height="196" rx="6" fill="url(#feu)"/><ellipse cx="70" cy="320" rx="230" ry="300" fill="url(#lueur)" opacity=".9"/>`;
  const fenetre = v ? `<path d="M0 922h600" stroke="#5a6b86" stroke-width="16"/><path d="M200 914v16M400 914v16" stroke="#17120e" stroke-width="8"/>` : `<path d="M992 40v560" stroke="#5a6b86" stroke-width="16"/><path d="M984 226h16M984 414h16" stroke="#17120e" stroke-width="8"/>`;
  plan.innerHTML = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true"><defs>
    <radialGradient id="lueur"><stop offset="0" stop-color="#ffae55" stop-opacity=".62"/><stop offset=".45" stop-color="#e9772a" stop-opacity=".2"/><stop offset="1" stop-color="#c2500f" stop-opacity="0"/></radialGradient>
    <linearGradient id="bois" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#a86f3e"/><stop offset=".5" stop-color="#8a5830"/><stop offset="1" stop-color="#7a4a27"/></linearGradient>
    <linearGradient id="boisvif" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#d79855"/><stop offset="1" stop-color="#a2683a"/></linearGradient>
    <linearGradient id="boiseteint"><stop offset="0" stop-color="#3a2a20"/><stop offset="1" stop-color="#2e2119"/></linearGradient>
    <radialGradient id="feu"><stop offset="0" stop-color="#ffd58a"/><stop offset=".35" stop-color="#ff7a24"/><stop offset="1" stop-color="#5c1604"/></radialGradient></defs>
    ${planches}<rect width="${L}" height="${H}" fill="#0a0705" opacity=".35"/>${foyer}${fenetre}${tables.join("")}<g style="mix-blend-mode:screen">${bougies.join("")}</g>
    <rect x="3" y="3" width="${L - 6}" height="${H - 6}" fill="none" stroke="#2b211a" stroke-width="6"/></svg>`;
  for (const t of TABLES) {
    const [x, y] = v ? t.b : t.a, libre = convient(etat.soir, t, etat.couverts), b = document.createElement("button"); b.type = "button"; b.className = "table"; b.dataset.n = t.n; b.dataset.forme = t.c === 2 ? "rond" : "rect"; b.disabled = !libre;
    b.setAttribute("aria-pressed", etat.table === t.n); b.setAttribute("aria-label", `Table ${t.n}, ${t.c} couverts, ${t.lieu}, ${libre ? "libre" : prise(etat.soir, t) ? "déjà réservée" : "pas adaptée à ce nombre de couverts"}`);
    const [l, h] = t.c === 2 ? [100, 100] : [160, 120]; Object.assign(b.style, { left: `${(x / L) * 100}%`, top: `${(y / H) * 100}%`, width: `${(l / L) * 100}%`, height: `${(h / H) * 100}%` }); plan.append(b);
  }
}
const prochain = () => soirs.find((d) => d > etat.soir && TABLES.some((t) => convient(d, t, etat.couverts)));
function dire() {
  const libres = etat.couverts > 4 ? [] : TABLES.filter((t) => convient(etat.soir, t, etat.couverts)), t = TABLES.find((x) => x.n === etat.table); zone.textContent = "";
  $("#coordonnees").hidden = !t;
  if (etat.couverts > 4) { zone.textContent = "Dès cinq personnes, l’équipe rapproche deux tables : réservation par téléphone au +41 21 000 00 00."; return; }
  if (t) { zone.textContent = `Table ${t.n}, ${t.lieu}, ${LONG.format(etat.soir)} à ${etat.heure}.`; return; }
  if (libres.length) { zone.textContent = `${libres.length === 1 ? "Une table libre" : `${libres.length} tables libres`} ${LONG.format(etat.soir)}, bougie allumée sur le plan.`; return; }
  zone.textContent = `Complet ${LONG.format(etat.soir)} pour ce nombre de couverts.`; const d = prochain();
  if (d) { const b = document.createElement("button"); b.type = "button"; b.textContent = `Voir ${LONG.format(d)}`; b.addEventListener("click", () => { choisirSoir(d); }); zone.append(b); }
}
function rafraichir() { const t = TABLES.find((x) => x.n === etat.table); if (t && !convient(etat.soir, t, etat.couverts)) etat.table = null; dessinerSalle(); dire(); }
function choisirSoir(d) { etat.soir = d; const r = $(`[name=soir][value="${cle(d)}"]`, f); if (r) r.checked = true; $("#rapide").soir.value = cle(d); rafraichir(); }

for (const d of soirs) {
  $("#rapide").soir.add(new Option(`${JOUR.format(d)} ${d.getDate()} ${MOIS.format(d)}`, cle(d)));
  if ($$("#soirs label").length < 10) $("#soirs").insertAdjacentHTML("beforeend", `<label class="soirs"><input type="radio" name="soir" value="${cle(d)}" aria-label="${LONG.format(d)}"><span aria-hidden="true">${JOUR.format(d)}<b>${d.getDate()}</b>${MOIS.format(d)}</span></label>`);
}
soirs.length = 10; while ($("#rapide").soir.length > 10) $("#rapide").soir.remove(10);
f.hidden = false; choisirSoir(soirs[0]);
debout.addEventListener("change", dessinerSalle);
plan.addEventListener("click", (e) => { const b = e.target.closest(".table"); if (!b) return; const n = +b.dataset.n; etat.table = etat.table === n ? null : n; dessinerSalle(); dire(); $(`.table[data-n="${n}"]`).focus({ preventScroll: true }); });
f.addEventListener("change", (e) => { if (e.target.name === "soir") choisirSoir(soirs.find((d) => cle(d) === e.target.value)); if (e.target.name === "couverts") { etat.couverts = +e.target.value; $("#rapide").couverts.value = Math.min(4, etat.couverts); rafraichir(); } if (e.target.name === "heure") { etat.heure = e.target.value; dire(); } });
$("#rapide").addEventListener("submit", (e) => { e.preventDefault(); const r = e.target; etat.couverts = +r.couverts.value; $("#couverts").value = r.couverts.value; choisirSoir(soirs.find((d) => cle(d) === r.soir.value)); $("#salle").scrollIntoView(); ($(".table:not(:disabled)") || $("#etat button"))?.focus({ preventScroll: true }); });

const controler = (champ, message) => { const refus = message(champ.value.trim()); $(`#${champ.id}-e`).textContent = refus || ""; champ.toggleAttribute("aria-invalid", false); if (refus) champ.setAttribute("aria-invalid", "true"); return !refus; };
const REGLES = { nom: (v) => (v.length < 2 ? "Indiquez le nom de la réservation." : ""), tel: (v) => (v.replace(/\D/g, "").length < 9 ? "Indiquez un numéro avec au moins neuf chiffres." : "") };
for (const id in REGLES) $("#" + id).addEventListener("input", (e) => e.target.hasAttribute("aria-invalid") && controler(e.target, REGLES[id]));
f.addEventListener("submit", (e) => {
  e.preventDefault(); if (!etat.table) return;
  const refus = Object.keys(REGLES).filter((id) => !controler($("#" + id), REGLES[id])); if (refus.length) { $("#" + refus[0]).focus(); return; }
  const t = TABLES.find((x) => x.n === etat.table), sans = $$("#filtres [name=sans]:checked").map((x) => x.nextElementSibling.textContent.toLowerCase()), r = $("#recap"), p = (x) => { const n = document.createElement("p"); n.textContent = x; r.append(n); };
  r.textContent = ""; const h = document.createElement("h3"); h.textContent = "Demande prête"; r.append(h);
  p(`Le ${LONG.format(etat.soir)} à ${etat.heure}, ${etat.couverts} ${etat.couverts > 1 ? "personnes" : "personne"}.`); p(`Table ${t.n}, ${t.lieu}.`); p(`Nom et téléphone : ${$("#nom").value.trim()}, ${$("#tel").value.trim()}.`);
  if (sans.length) p(`À éviter, d’après la carte : ${sans.join(", ")}.`); if ($("#mot").value.trim()) p(`Précision : ${$("#mot").value.trim()}`); p("Démonstration : rien n’est envoyé.");
  const b = document.createElement("button"); b.type = "button"; b.textContent = "Modifier"; b.addEventListener("click", () => { r.hidden = true; $("#coordonnees").hidden = false; $("#nom").focus(); }); r.append(b);
  $("#coordonnees").hidden = true; r.hidden = false; r.focus();
});

/* ---------- Ce soir ---------- */
{
  const auj = ouvert(maintenant), fin = maintenant.getDay() === 6 ? 23 : 22.5, h = maintenant.getHours() + maintenant.getMinutes() / 60, suivant = soirs.find((d) => cle(d) !== cle(maintenant));
  $("#ce-soir").textContent = auj && h < 16 ? "Ouvert ce soir dès 19 h. Réservation en ligne jusqu’à 16 h." : auj && h < fin ? "Ouvert ce soir. Pour une table de dernière minute, appelez le +41 21 000 00 00." : `Prochain service : ${LONG.format(suivant)}, dès 19 h.`;
}
