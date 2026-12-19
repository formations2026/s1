# MeetRoom simple — les règles du projet

## Le projet
Application de réservation de salles de réunion pour Novaline, une entreprise fictive.
C'est un projet d'apprentissage, lancé uniquement sur le poste de la personne (localhost).
Il contient volontairement des failles de sécurité, à trouver puis à corriger pendant la formation.

## Les fichiers
- `public/index.html`, `public/style.css`, `public/app.js` : la page, côté navigateur.
- `server.js` : le serveur (Node.js, sans aucune bibliothèque à installer).
- `base.js` : la base de données de démonstration (en mémoire, remise à zéro à chaque lancement).
- `verifier.js` : le contrôle automatique des 5 failles.
- `demarrer.js` : le lanceur.

## Les commandes
- Lancer l'application : `node demarrer.js`, puis ouvrir http://localhost:4100
- Contrôler les failles : `node verifier.js` (dans un deuxième terminal, serveur lancé)

## Les règles
- Réponds en français, avec des mots simples : les lecteurs connaissent HTML et CSS, peu JavaScript, pas les serveurs.
- Une seule faille à la fois. Explique d'abord, modifie ensuite, et montre ce qui a changé.
- N'installe aucune bibliothèque : uniquement ce qui est fourni avec Node.js.
- Ne change pas les adresses de l'API (`/api/...`), ni les noms des champs, ni les comptes de démonstration.
- Ne modifie pas `verifier.js`, `base.js` ni `demarrer.js`.
- Garde le style du code existant : noms en français, un commentaire court au-dessus de chaque bloc.
- Après une modification de `server.js`, rappelle qu'il faut relancer le serveur (Ctrl + C, puis `node demarrer.js`).
