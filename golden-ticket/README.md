# Golden Ticket, Prisoners of Twilight-Town

Site du jeu-concours : un ticket en 3D qu'on retourne pour remplir le formulaire.
Aucune installation, aucun outil : ce sont de simples fichiers web.

**Garde ce dépôt privé** : les visuels appartiennent à leurs ayants droit et la campagne n'est pas annoncée.

## Mettre sur GitHub

1. Sur GitHub, crée un dépôt (New repository) et choisis **Private**.
2. Clique sur « uploading an existing file ».
3. Glisse **le contenu** de ce dossier, `assets` compris, puis « Commit changes ».

## Voir le site

- Sur ton ordinateur : double-clique sur `index.html`.
- En ligne : relie le dépôt à un hébergeur (Netlify, Vercel, Cloudflare Pages). Aucune commande de build, dossier à publier : la racine.

## Régler

Tout est dans `config.js` :

- `PHASE` : `jeu`, `teasing`, `termine`, ou `auto` pour suivre les dates.
- `ENDPOINT` : adresse qui enregistre les participations. **Vide, le site est en démo : rien n'est envoyé ni enregistré.**

En démo, ajoute `?phase=teasing` ou `?phase=termine` à l'adresse pour voir les autres écrans.

Une fois `ENDPOINT` rempli, le site envoie en JSON : `prenom`, `nom`, `email`, `naissance`, `pays`, `reglement`.
Réponse attendue : 200 si c'est enregistré, 409 si l'adresse a déjà participé. Le serveur doit revérifier chaque champ.

## Avant l'ouverture

- [ ] Brancher l'enregistrement des participations (`ENDPOINT`)
- [ ] Textes de `infos.html` : règlement, données personnelles, mentions légales
- [ ] Durée de conservation dans `index.html` : `[DURÉE À VALIDER]`
- [ ] Liste des pays et date de fermeture à confirmer
- [ ] Logo de la série officiel à la place de `assets/titre.png`
- [ ] Accord de KAZÉ sur les visuels
- [ ] Passer `PHASE` sur `auto`, et retirer les lignes `noindex`

Police : Sofia Sans Condensed, licence dans `assets/sofia-LICENCE.txt`.
