# Table du Vallon, démonstration restaurant

Site vitrine fictif conçu par Wahl BI Consulting : https://restauration.wahl-bi-consulting.ch

- `index.html`, `style.css`, `app.js` : page unique, sans bibliothèque ni requête externe.
- Accueil : `feu.js`, foyer, gril et table dressée calculés en WebGL (figés si le visiteur préfère moins de mouvement). `foyer.webp` et `foyer-haut.webp` sont deux rendus fixes du même dessin, affichés en attendant ou sans WebGL.
- Carte : 38 plats datés par mois (`data-m`), 13 par mois, filtre par régime, impression sur une page A4 (`@media print`).
- Réservation : plan de la salle, tables libres simulées d’après la date, deux tables rapprochées dès cinq personnes. La demande repart en fichier d’agenda `.ics` ou en lien (ancre de l’adresse, sans nom ni téléphone). Rien n’est envoyé ni enregistré.
- Polices sous licence OFL dans `polices/`.

Publication : GitHub Pages, branche `main`. Le fichier `CNAME` porte le sous-domaine.
