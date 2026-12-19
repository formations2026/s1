# MeetRoom simple : 5 failles à voir, comprendre et corriger avec Claude Code

> **Version SANS CORRECTION.** L'application contient ses 5 failles, et les guides n'ont pas leurs réponses. Cherchez, essayez, vérifiez. La version AVEC-CORRECTION est donnée par le formateur à la fin.

Projet fil rouge de la formation **« Développeurs : boostez vos performances grâce à l'IA »**.

MeetRoom est la page de réservation de salles de Novaline, une entreprise inventée. Elle est écrite en **HTML, CSS et JavaScript**, avec un petit serveur Node.js. **Rien à installer** : pas de `npm install`, pas de Python, pas de base de données.

Elle a été écrite en **vibe coding pur** : ça marche, personne n'a relu. Résultat : **5 failles de sécurité**, laissées là exprès. Vous allez les attaquer à la main, les comprendre avec une image, les faire corriger par Claude Code, puis vérifier. C'est le **vibe coding encadré** : des règles écrites, une branche Git à part, un diff relu, un contrôle relancé.

> MeetRoom est un terrain d'entraînement. Il ne répond que sur votre poste (`localhost`). Ne le mettez jamais en ligne, et n'essayez ces attaques que sur lui.

## Démarrage express

Il faut Node.js 22.5 ou plus récent, et Git. La première commande télécharge le projet, avec ses 5 failles et sans aucune correction :

```powershell
git clone -b main --single-branch https://github.com/formations2026/s1.git C:\formation\meetroom-simple
```

Vous avez reçu un zip à la place ? Dézippez-le dans `C:\formation` : vous obtenez le même dossier.

```powershell
cd C:\formation\meetroom-simple
```

```powershell
node demarrer.js
```

Puis ouvrez `http://localhost:4100` et connectez-vous avec `bruno` / `ballon456`.

Dans une deuxième fenêtre, le contrôle des 5 failles :

```powershell
node verifier.js
```

Au départ, il affiche « 5 faille(s) sur 5 encore à fermer ». Le but : lire « les 5 failles sont fermées ».

## Arborescence

```text
meetroom-simple/
├── public/
│   ├── index.html      la page
│   ├── style.css       les couleurs et les tailles
│   └── app.js          ce qui réagit aux clics (dans le navigateur)
├── server.js           le serveur : il reçoit les demandes et répond
├── base.js             les données de départ (remises à zéro à chaque lancement)
├── verifier.js         le contrôle automatique des 5 failles
├── demarrer.js         le lanceur
├── AGENTS.md           les règles du projet, lues par Claude Code
├── CLAUDE.md           une seule ligne : elle renvoie vers AGENTS.md
├── .gitignore          ce que Git ne doit jamais emporter : le dossier secrets
└── docs/               les guides pas à pas
```

Le dossier `secrets` (un faux mot de passe, pour l'exercice du guide 4) n'arrive pas avec `git clone` : vous le créerez à ce moment-là.

## Les guides

| Étape | Guide | Durée |
|---|---|---|
| 1. Démarrer | [docs/01-demarrer.md](docs/01-demarrer.md) | 25 min |
| 2. Les 5 failles | [docs/02-les-5-failles.md](docs/02-les-5-failles.md) | 1 h 30 à 2 h |
| 3. Atelier : piloter Claude Code | [docs/03-atelier-front.md](docs/03-atelier-front.md) | 45 min |
| 4. Les règles et les garde-fous | [docs/04-regles-et-garde-fous.md](docs/04-regles-et-garde-fous.md) | 25 min |

Toutes les commandes et tous les prompts, dans l'ordre, sont aussi dans le fichier `COMMANDES.txt` envoyé par le formateur.

## Les 5 failles

| N° | Son nom | Ce que fait l'attaquant |
|---|---|---|
| 1 | Le serveur trop bavard | Il regarde ce que le serveur envoie |
| 2 | Le secret dans la page | Il lit le code de la page |
| 3 | Le bouton caché | Il modifie la page chez lui |
| 4 | Le texte piégé (XSS) | Il écrit du code dans un champ |
| 5 | La phrase détournée (injection SQL) | Il détourne une question posée à la base |

Une seule idée derrière les cinq : **le navigateur est chez le visiteur, le serveur est chez vous.**

## Les comptes de démonstration

| Nom | Mot de passe |
|---|---|
| `alice` | `soleil123` |
| `bruno` | `ballon456` |

Ces comptes sont inventés. Il en existe deux autres : à vous de les trouver.
