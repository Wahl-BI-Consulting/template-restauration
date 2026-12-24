// Table du Vallon : le feu de l'accueil, la carte filtrable et la réservation sur plan.
// Rien n'est envoyé ni enregistré : les disponibilités sont simulées à partir de la date.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add("js");
const calme = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Menu du téléphone ---------- */
const boutonMenu = $(".menu"), nav = $("#navigation");
const basculer = (ouvert) => { nav.classList.toggle("ouvert", ouvert); boutonMenu.setAttribute("aria-expanded", ouvert); };
boutonMenu.addEventListener("click", () => basculer(!nav.classList.contains("ouvert")));
nav.addEventListener("click", (e) => e.target.closest("a") && basculer(false));
addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("ouvert")) { basculer(false); boutonMenu.focus(); } });

/* ---------- Le feu : un lit de braises calculé pixel par pixel ---------- */
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;uniform vec2 r;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h(p);return vec2(n,h(p+n+7.1));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
vec3 feu(float k){return vec3(1.,.36,.07)*smoothstep(0.,.55,k)+vec3(.55,.42,.12)*smoothstep(.42,.95,k)+vec3(.2,.3,.25)*smoothstep(.85,1.2,k);}
void main(){
  vec2 u=gl_FragCoord.xy/r.y;float larg=r.x/r.y,hor=.47;vec3 c=vec3(.052,.041,.034);
  float y=u.y;
  if(y<hor){
    float z=.30/(hor+.035-y);vec2 p=vec2((u.x-larg*.5)*z*6.4,z*6.2);
    p+=.22*vec2(fbm(p*1.3),fbm(p*1.3+9.));
    vec2 g=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id=g;vec2 v1=vec2(0.);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 q=o+h2(g+o)*.86-f;float d=dot(q,q);if(d<d1){d2=d1;d1=d;id=g+o;v1=q;}else if(d<d2)d2=d;}
    float bord=sqrt(d2)-sqrt(d1),bosse=1.-smoothstep(0.,.62,d1);
    float vie=.5+.5*sin(t*.21+h(id)*40.);
    float chaleur=smoothstep(.22,.74,fbm(p*.34+vec2(-t*.022,t*.017)));
    float grain=fbm(p*5.2+h(id)*20.),fin=fbm(p*17.);
    float joint=smoothstep(.30,.0,bord+grain*.16-.05);
    vec2 nrm=-v1*1.5+(vec2(fbm(p*5.2+vec2(.12,0.)),fbm(p*5.2+vec2(0.,.12)))-grain)*3.;
    float lum=clamp(.34+nrm.y*.62+nrm.x*.2,0.,1.);
    float cendre=smoothstep(.40,.72,grain+.18*fin)*(.35+.65*h(id+3.));
    vec3 charbon=mix(vec3(.030,.022,.019),vec3(.42,.37,.335),cendre*bosse)*(.18+1.05*lum);
    float coeur=smoothstep(.50,.86,vie*.55+chaleur*.62)*(1.-cendre*.75)*smoothstep(.72,.30,grain);
    float k=joint*(.10+.56*chaleur)*(.55+.45*grain*1.6)+coeur*(.24+.34*chaleur);
    float loin=smoothstep(hor,hor-.17,y);
    vec3 b=charbon*(.30+.70*loin)+charbon*vec3(1.6,.5,.12)*chaleur*1.3+feu(k)*(.55+.55*loin);
    b+=vec3(.55,.15,.03)*(1.-loin)*.35;
    c=mix(c,b,smoothstep(hor,hor-.05,y));
  }
  float lueur=exp(-pow(max(y-hor+.05,0.)*4.4,1.15));float dans=smoothstep(larg*.95,0.,abs(u.x-larg*.55));
  c+=vec3(.42,.125,.03)*lueur*(.45+.25*fbm(vec2(u.x*2.,t*.25)))*(.55+.45*dans)*smoothstep(hor-.12,hor+.02,y);
  for(int i=0;i<26;i++){float a=float(i),s=h(vec2(a,3.)),vit=.035+.05*s,ph=fract(t*vit+h(vec2(a,8.)));
    vec2 q=vec2(h(vec2(a,1.))*larg+.05*sin(t*.6*s+a+ph*5.)*ph,hor-.14+ph*.62);float d=length(u-q);
    c+=vec3(1.,.5,.16)*smoothstep(.0028,.0004,d)*(1.-ph)*smoothstep(0.,.08,ph)*1.4;c+=vec3(.5,.16,.03)*.00003/(d*d+.0002)*(1.-ph);}
  c*=1.-.28*pow(abs(u.x/larg-.5)*2.,3.);
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.012;gl_FragColor=vec4(pow(c,vec3(.92)),1.);
}`;
function allumer() {
  const toile = $("#braises"), pause = $(".pause"), gl = toile.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const nuanceur = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, nuanceur(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(prog, nuanceur(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { toile.remove(); return; }
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t");
  let echelle = Math.min(devicePixelRatio || 1, 1.25), temps = 40, avant = 0, boucle = 0, visible = true, fige = calme.matches, lentes = 0;
  const tailler = () => { const l = Math.min(1500, toile.clientWidth * echelle), k = l / toile.clientWidth; toile.width = Math.round(l); toile.height = Math.round(toile.clientHeight * k); gl.viewport(0, 0, toile.width, toile.height); dessiner(); };
  const dessiner = () => { gl.uniform2f(uR, toile.width, toile.height); gl.uniform1f(uT, temps); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const image = (m) => {
    boucle = requestAnimationFrame(image); const ecart = m - avant; if (ecart < 30) return; avant = m;
    // Machine lente : la définition baisse avant que le défilement n'en souffre.
    if (ecart > 60 && ecart < 400 && ++lentes === 8 && echelle > 0.5) { echelle *= 0.6; lentes = 0; tailler(); }
    temps += Math.min(ecart, 100) / 1000; dessiner();
  };
  const regler = () => { cancelAnimationFrame(boucle); boucle = 0; if (visible && !fige && !document.hidden) { avant = performance.now(); boucle = requestAnimationFrame(image); } pause.textContent = fige ? "Animer le feu" : "Figer le feu"; };
  pause.hidden = false; pause.addEventListener("click", () => { fige = !fige; regler(); });
  calme.addEventListener("change", () => { fige = calme.matches; regler(); });
  document.addEventListener("visibilitychange", regler); new IntersectionObserver(([e]) => { visible = e.isIntersecting; regler(); }).observe(toile);
  toile.addEventListener("webglcontextlost", () => { cancelAnimationFrame(boucle); toile.style.display = "none"; pause.hidden = true; });
  new ResizeObserver(tailler).observe(toile); tailler(); regler();
}
allumer();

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
