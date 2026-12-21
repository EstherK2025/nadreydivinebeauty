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

Connexion : par **mot de passe**. Le mot de passe est vérifié par la fonction serveur `api/admin.js`
(Vercel), qui enregistre ensuite les changements dans ce dépôt. À régler une seule fois dans Vercel
(projet → Settings → Environment Variables), puis redéployer :
- `ADMIN_PASSWORD` (ou `ADMIN_MOT_DE_PASSE`) : le mot de passe de l'espace admin (pour le changer : modifier la variable et redéployer) ;
- `GITHUB_TOKEN` (ou `GITHUB_JETON`) : clé GitHub « fine-grained » limitée au dépôt `nadreydivinebeauty`,
  permission **Contents : Read and write**.

L'espace admin ne fonctionne que sur le site Vercel (GitHub Pages n'exécute pas de fonctions serveur).

## Fichiers

- `index.html` : le site (la vidéo d'accueil `images/hero.mp4` n'est pas modifiable depuis l'admin).
- `donnees.json` : tous les contenus modifiables depuis l'admin.
- `admin.html` : l'espace admin ; `api/admin.js` : sa fonction serveur (mot de passe + enregistrement).
- `images/galerie/` : photos de la galerie (les photos ajoutées depuis l'admin y arrivent aussi).
