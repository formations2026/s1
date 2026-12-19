# 3. Atelier : à vous de piloter Claude Code

**Durée : 45 minutes.** Trois petites améliorations de la page, en HTML, CSS et un peu de JavaScript. C'est vous qui demandez, c'est Claude Code qui écrit, c'est vous qui relisez.

Le vrai sujet de l'atelier n'est pas le code. C'est **la façon de demander, puis de vérifier**.

## Avant de commencer

- Les 5 failles sont fermées : `node verifier.js` affiche « les 5 failles sont fermées ».
- Prenez une photo du projet, avec Git. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Les 5 failles sont fermées"
```

## La règle du jeu

Pour chaque défi :

1. Écrivez votre demande avec les cinq briques **C.R.O.F. + L** : Contexte, Rôle, Objectif, Format, Limites.
2. Passez en **mode plan** (Maj + Tab) si la demande touche plusieurs fichiers.
3. **Lisez le diff** avant d'accepter.
4. Essayez dans le navigateur (F5).
5. Relancez le contrôle : `node verifier.js`. **Une amélioration ne doit jamais rouvrir une faille.**

Le point 5 n'est pas une précaution de principe. Une IA qui ajoute une fonctionnalité peut très bien réutiliser `innerHTML` pour aller plus vite. Le contrôle le verra.

---

## Défi 1. Le compteur de réservations

**Ce qu'on veut :** au-dessus du tableau, une phrase comme « 4 réservations ce jour-là », qui se met à jour toute seule.

Comparez deux façons de demander.

Une demande vague :

```prompt
Ajoute un compteur.
```

La même demande, avec les cinq briques :

```prompt
Contexte : page MeetRoom, fichiers public/index.html et public/app.js. La fonction chargerReservations remplit le tableau des réservations du jour.
Rôle : agis en développeur front attentif, qui explique à des débutants.
Objectif : afficher au-dessus du tableau le nombre de réservations du jour affiché, par exemple « 4 réservations ce jour-là ». Écrire « 1 réservation » au singulier, et ne rien afficher quand il n'y en a aucune.
Format : montre le diff de chaque fichier, puis explique en trois phrases.
Limites : textContent uniquement, jamais innerHTML. Aucune bibliothèque. Ne modifie pas server.js.
```

Essayez la demande vague d'abord, si vous avez le temps. Regardez tout ce que Claude Code a dû deviner.

**Pour vérifier :** réservez une salle, annulez une réservation. Le nombre suit-il ?

## Défi 2. Le filtre par salle

**Ce qu'on veut :** au-dessus du tableau, une liste déroulante « Toutes les salles / Atlas / Cèdre / Horizon ». Quand on choisit une salle, le tableau ne montre que ses réservations.

Cette fois, écrivez le prompt vous-même. Pour vous aider :

| Brique | La question à vous poser |
|---|---|
| Contexte | Quels fichiers ? Quelle fonction remplit déjà le tableau ? |
| Rôle | Qui doit répondre : un développeur front ? Pour quel public ? |
| Objectif | Que voit-on à l'écran, exactement, avant et après le choix ? |
| Format | Voulez-vous un plan d'abord ? Le diff ? Une explication ? |
| Limites | Qu'est-ce qui ne doit pas bouger ? Qu'est-ce qui est interdit ? |

Passez en **mode plan** avant d'envoyer : la demande touche le HTML et le JavaScript.

**Pour vérifier :** choisissez « Cèdre ». Ne reste-t-il que les réunions de Cèdre ? Revenez à « Toutes les salles ». Tout revient-il ?

## Défi 3. Le mode sombre

**Ce qu'on veut :** un bouton dans le bandeau du haut qui passe la page en couleurs sombres, et qui revient en clair au deuxième clic.

Un indice, à donner à Claude Code dans votre contexte : `public/style.css` range toutes ses couleurs dans des variables CSS, en haut du fichier (`--fond`, `--carte`, `--encre`…).

**Pour vérifier :** le texte reste-t-il lisible partout en mode sombre ? Les messages vert et rouge aussi ? Le choix est-il gardé après un F5 ? Si non, est-ce que vous l'aviez demandé ?

---

## Pour finir : apprendre vos règles à Claude Code

Vous avez répété plusieurs fois « jamais innerHTML ». Il y a mieux : l'écrire **une seule fois**, dans le fichier que Claude Code relit à chaque session.

Ouvrez `AGENTS.md` et ajoutez ces lignes à la fin de la partie « Les règles » :

```text
- Sécurité, page : n'affiche jamais un texte avec innerHTML. Utilise createElement et textContent.
- Sécurité, droits : chaque droit se vérifie dans server.js. Cacher un bouton ne protège rien.
- Sécurité, base : requêtes préparées avec des « ? » uniquement. Jamais de texte collé dans une requête.
- Sécurité, secrets : aucun mot de passe ni code dans les fichiers du dossier public.
- Après chaque modification, rappelle-moi de lancer : node verifier.js
```

Puis demandez, dans une nouvelle session Claude Code :

```prompt
Quelles règles de sécurité dois-tu respecter dans ce projet ?
```

Ces cinq lignes sont le résumé de la formation. Elles travaillent pour vous à chaque demande.

Une règle écrite est une demande, pas un verrou. Pour la différence, et pour poser un vrai verrou : [04-regles-et-garde-fous.md](04-regles-et-garde-fous.md).

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.
