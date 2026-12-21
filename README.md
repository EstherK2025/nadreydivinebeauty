# Nadrey Divine Beauty

Site web du salon de coiffure Nadrey Divine Beauty — Hann Maristes 1, Dakar.
*Votre beauté, notre passion !*

Site statique (une page), publié sur Vercel (https://nadreydivinebeauty.vercel.app) et GitHub Pages.
Chaque modification sur la branche `main` est mise en ligne automatiquement.

## Espace admin

Adresse : `/admin.html` (ex. https://nadreydivinebeauty.vercel.app/admin.html).

Depuis l'espace admin, on peut, sans toucher au code :
- ajouter, retirer, réordonner les photos de la galerie et choisir celles de la section « L'équipe » ;
- modifier les prestations du distributeur et leurs prix (ou masquer les prix) ;
- changer les couleurs du site (thèmes prêts ou couleur par couleur) ;
- modifier l'adresse, le WhatsApp, l'e-mail, Instagram, TikTok, Facebook, Google Maps et les horaires ;
- modifier les textes et afficher un bandeau d'annonce (promotion, fermeture…).

« Aperçu » montre le résultat sur le vrai site avant de publier ; « Publier » enregistre les changements
dans ce dépôt GitHub, et le site est à jour 1 à 2 minutes plus tard.

Connexion : une clé GitHub « fine-grained » limitée au dépôt `nadreydivinebeauty`, avec la permission
**Contents : Read and write** (le mode d'emploi est sur la page de connexion). La clé reste dans le
navigateur de l'appareil utilisé ; ne jamais la partager.

## Fichiers

- `index.html` : le site (la vidéo d'accueil `images/hero.mp4` n'est pas modifiable depuis l'admin).
- `donnees.json` : tous les contenus modifiables depuis l'admin.
- `admin.html` : l'espace admin.
- `images/galerie/` : photos de la galerie (les photos ajoutées depuis l'admin y arrivent aussi).
