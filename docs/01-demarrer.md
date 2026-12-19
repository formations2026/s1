# 1. Démarrer MeetRoom

**Durée : 25 minutes.** À la fin, MeetRoom tourne sur votre poste. Vous savez vous connecter, réserver une salle et lancer le contrôle des failles. Vous avez écrit votre première règle pour Claude Code. Et il vous a donné sa liste de failles.

## L'histoire

**Novaline** est une petite entreprise, inventée pour la formation. Elle a trois salles de réunion : **Atlas**, **Cèdre** et **Horizon**.

**MeetRoom** est sa page de réservation. Elle n'a qu'une règle : **deux réunions ne peuvent pas occuper la même salle au même moment.**

MeetRoom a été écrite en **vibe coding pur** : on décrit ce qu'on veut, l'IA écrit tout le code, et on regarde seulement si « ça marche ». Ça marche. Personne n'a relu le code. Résultat : **5 failles de sécurité**.

Vous allez les voir de vos yeux, les comprendre, puis reprendre MeetRoom en **vibe coding encadré**.

| | Vibe coding pur | Vibe coding encadré |
|---|---|---|
| Qui écrit le code | L'IA | L'IA |
| Qui relit | Personne | Vous : chaque modification, avant de l'accepter |
| Comment on juge | « Ça marche » | Un contrôle, relancé après chaque correction |
| Où on travaille | N'importe où | Sur une branche Git à part |
| Les règles | Dans la tête | Écrites dans `AGENTS.md` |
| Bon pour | Une maquette, une démonstration, un script jetable | Un outil qui sert vraiment |

L'IA écrit toujours le code. Ce qui change, c'est tout ce que vous mettez **autour**.

> MeetRoom est un terrain d'entraînement. Il ne répond que sur votre poste (`localhost`). Ne le mettez jamais en ligne, et n'essayez ces attaques que sur lui.

## Ce qu'il vous faut

| Outil | Pour vérifier | Ce que vous devez voir |
|---|---|---|
| Node.js 22.5 ou plus récent | `node --version` | `v22.5.0` ou un numéro plus grand |
| Claude Code | `claude --version` | un numéro de version |
| Un navigateur | | Chrome, Edge ou Firefox |
| Git | `git --version` | un numéro de version |

Il faut aussi Internet, pour l'étape 1 et pour Claude Code. C'est tout. **Rien à installer dans le projet** : pas de `npm install`, pas de Python, pas de base de données.

## Les trois fenêtres

Gardez trois fenêtres PowerShell ouvertes, plus le navigateur. Chaque étape dit dans laquelle taper.

| Fenêtre | À quoi elle sert | Ce qu'on y lance |
|---|---|---|
| **Fenêtre 1** | Parler à Claude Code | `claude` |
| **Fenêtre 2** | Vérifier | `node verifier.js` |
| **Fenêtre 3** | Faire tourner le serveur, et le regarder travailler | `node demarrer.js` |
| **Navigateur** | La page MeetRoom | l'adresse `http://localhost:4100` |

Dans ce guide, trois sortes de blocs à recopier :

- un bloc `powershell` se tape dans une fenêtre PowerShell ;
- un bloc `prompt` se tape dans Claude Code ;
- un bloc `navigateur` se tape dans le navigateur (barre d'adresse, champ de la page ou console).

## Git : comment on va procéder

Git prend des **photos** du projet. Une photo se nomme un *commit*. Une suite de photos se nomme une *branche*.

**La toute première commande est un `git clone`.** Elle télécharge une seule branche, `main`, avec une seule photo : celle des 5 failles. Aucune correction n'est dedans. Chacun va tout refaire soi-même, sur sa propre branche. On va donc en avoir deux :

```text
 main                   ●  Départ : les 5 failles           elle arrive avec git clone
                         \
 corrections-failles      ●────●────●────●────●────●────●   une photo par étape réussie
                        règle  F1   F2   F3   F4   F5  garde-fou
```

- **`main`** garde la photo de départ, avec les 5 failles. C'est notre filet : on peut toujours y revenir, et on n'y travaille jamais.
- **`corrections-failles`** reçoit tout notre travail. Une faille fermée = une photo.

Tout reste sur votre poste. On ne renvoie rien sur GitHub : pas de `git push`.

**La boucle, la même pour chaque faille :**

```text
 1. Claude Code corrige          fenêtre 1
 2. On relance le serveur        fenêtre 3 : Ctrl + C, puis node demarrer.js
 3. On contrôle                  fenêtre 2 : node verifier.js
      OUVERTE ?  on retourne au point 1
      FERMÉE ?   on prend la photo : git add .  puis  git commit
```

### Toutes les commandes Git, d'avance (à lire, pas encore à taper)

La première se tape dans la fenêtre 3. Toutes les autres, dans la **fenêtre 2**, dans le dossier `C:\formation\meetroom-simple`. Chaque étape vous dira quand.

| Ce que fait la commande | La commande | Quand |
|---|---|---|
| Télécharger le projet, avec sa photo de départ | `git clone -b main --single-branch https://github.com/formations2026/s1.git C:\formation\meetroom-simple` | Étape 1, une seule fois |
| Créer la branche de travail, et y aller | `git switch -c corrections-failles` | Étape 7, une seule fois |
| Dire sur quelle branche on est : celle qui a une étoile | `git branch` | Quand on a un doute |
| Mettre tout ce qui a changé dans la prochaine photo | `git add .` | Juste avant chaque photo |
| Donner la liste des fichiers changés depuis la dernière photo | `git status --short` | Avant une photo |
| Montrer les lignes changées depuis la dernière photo | `git diff` | Avant de dire oui. L'écran attend ? Espace pour la suite, `q` pour sortir |
| Compter les lignes changées, fichier par fichier | `git diff --stat` | Pour voir d'un coup d'œil ce qui a bougé |
| Prendre la photo d'une faille fermée | `git commit -m "Faille 1 fermée"` | Après le mot FERMÉE. Le chiffre suit la faille |
| Donner la liste des photos, la plus récente en haut | `git log --oneline` | Quand on veut |
| Effacer les changements qui n'ont pas encore leur photo | `git restore .` | Si une correction casse tout |
| Revenir à la photo de départ : toutes les corrections s'effacent | `git reset --hard main` | Pour tout rejouer |

### J'ai oublié une photo (plus tard, si cela vous arrive)

Ce n'est pas grave. Git compare toujours avec la **dernière photo**. Si vous avez corrigé trois failles sans photo, `git diff` montre les trois corrections à la fois. Une seule photo les range toutes :

```powershell
git add .
```

```powershell
git commit -m "Failles 1, 2 et 3 fermées"
```

Ensuite, reprenez le rythme : une faille, une photo.

### Avant chaque contrôle : le bon serveur

Le contrôle n'ouvre pas vos fichiers : il **interroge un serveur**. Et un serveur lit `server.js` une seule fois, quand on le lance. Donc, après chaque correction :

1. **Fenêtre 3 :** Ctrl + C, puis `node demarrer.js`. Le serveur relit le code corrigé.
2. **Fenêtre 2 :** `node verifier.js`.
3. **Lisez sa première ligne.** Elle finit par une adresse : `http://localhost:4100`. C'est le serveur qu'il interroge. C'est bien celui que vous venez de relancer ?

Vu pendant un essai, avec deux serveurs allumés en même temps, et les failles 2 et 3 déjà corrigées dans les fichiers :

```text
 ancien serveur, lancé AVANT les corrections     Faille 2  OUVERTE    Faille 3  OUVERTE
 nouveau serveur, lancé APRÈS les corrections    Faille 2  FERMÉE     Faille 3  FERMÉE
```

La correction était bonne. C'est l'ancien serveur qui répondait. La première ligne du contrôle dit 4300, et votre serveur est sur 4100 ? Un ancien réglage est resté dans la fenêtre 2. Effacez-le avec `Remove-Item Env:PORT`, puis relancez le contrôle.

---

## Étape 1. Récupérer le projet avec git clone

**Où taper :** fenêtre 3. C'est une seule ligne, longue : copiez-la en entier.

```powershell
git clone -b main --single-branch https://github.com/formations2026/s1.git C:\formation\meetroom-simple
```

| Morceau | Ce qu'il veut dire |
|---|---|
| `clone` | Télécharge le projet, avec ses photos |
| `-b main --single-branch` | Une seule branche : `main`, celle des 5 failles |
| `https://github.com/…` | L'adresse du projet, sur GitHub |
| `C:\formation\meetroom-simple` | Le dossier où le poser, sur votre poste. Git le crée |

**Vous partez des 5 failles, et d'elles seules.** Aucune correction n'est dans ce dossier : c'est vous qui allez les écrire, une par une, avec Claude Code.

Vérifiez que le dossier est bien là :

```powershell
Test-Path C:\formation\meetroom-simple
```

Vous devez lire `True`. Vous lisez `False` ? Le projet n'a pas été téléchargé : relisez le message de la commande précédente, puis la table « Si ça bloque », à la fin de ce guide.

Vérifiez aussi que c'est le bon dossier :

```powershell
Get-Content C:\formation\meetroom-simple\CLAUDE.md
```

Vous devez lire `@AGENTS.md`, et rien d'autre.

### Seulement si le dossier existe déjà : cloner à côté, dans v2

Git a répondu `already exists and is not an empty directory` ? Un dossier `meetroom-simple` existait déjà sur votre poste. Git n'y touche pas : vos anciens fichiers restent. Tapez alors cette ligne, à la place de la première :

```powershell
git clone -b main --single-branch https://github.com/formations2026/s1.git C:\formation\v2\meetroom-simple
```

Ensuite, dans chaque fenêtre, tapez toujours ce `cd`, à la place de l'autre. Sinon, vous travaillez dans l'ancien dossier :

```powershell
cd C:\formation\v2\meetroom-simple
```

## Étape 2. Lancer le serveur

**Où taper :** fenêtre 3.

```powershell
cd C:\formation\meetroom-simple
```

```powershell
node demarrer.js
```

**Ce que l'écran affiche :**

```text
MeetRoom est lancé : http://localhost:4100
Comptes d'essai : alice / soleil123   et   bruno / ballon456
Pour arrêter : Ctrl + C   (au prochain lancement, les données repartent de zéro)
```

La fenêtre ne rend pas la main : c'est normal, le serveur attend les visiteurs. **Laissez-la ouverte.**

À retenir : les données vivent dans la mémoire du serveur. **Arrêter puis relancer le serveur remet tout à zéro.** C'est votre bouton « recommencer ».

## Étape 3. Ouvrir la page et se connecter

**Où taper :** dans la barre d'adresse du navigateur.

```navigateur
http://localhost:4100
```

Connectez-vous avec le nom `bruno` et le mot de passe `ballon456`.

**Ce que l'écran affiche :** un bandeau vert « Bonjour bruno ! », puis quatre zones.

| Zone | Ce qu'on y voit |
|---|---|
| Réserver une salle | Le formulaire : salle, titre, début, fin |
| L'équipe | Alice, Bruno, Chloe, Diane (l'administratrice) |
| Zone administrateur | Un bouton « Vider la journée », protégé par un code |
| Réservations | Les quatre réunions du jour |

## Étape 4. Jouer le scénario d'Alice et Bruno

Alice a déjà réservé **Atlas de 10 h à 11 h**. Bruno veut Atlas de 10 h 30 à 11 h 30.

1. Salle **Atlas**, titre `Réunion de Bruno`, début **10:30**, fin **11:30**. Cliquez sur **Réserver**.

   **Ce que l'écran affiche**, en rouge : « Salle Atlas déjà prise de 10:00 à 11:00 par alice. »

2. Changez le début en **11:00** et la fin en **12:00**. Cliquez sur **Réserver**.

   **Ce que l'écran affiche**, en vert : « Réservation enregistrée. »

La règle de Novaline fonctionne. Ce qui est cassé dans MeetRoom, ce n'est pas la règle : ce sont **les protections autour**.

## Étape 5. Comprendre où sont les choses

```text
      CHEZ LE VISITEUR                                 CHEZ NOVALINE
      (son navigateur)                                 (le serveur)

      public/index.html   la page                      server.js   reçoit les demandes,
      public/style.css    les couleurs                             accepte ou refuse
      public/app.js       ce qui réagit aux clics      base.js     les comptes, les salles,
                                                                   les réservations

             « Je veux Atlas de 10 h 30 à 11 h 30 »   ───────▶
             ◀───────   « Refusé : déjà prise par alice »
```

| Fichier | Son rôle | Vous le connaissez ? |
|---|---|---|
| `public/index.html` | La page : les titres, les champs, les boutons | Oui, c'est du HTML |
| `public/style.css` | Les couleurs et les tailles | Oui, c'est du CSS |
| `public/app.js` | Ce qui se passe quand on clique | Du JavaScript, dans le navigateur |
| `server.js` | Le serveur : il reçoit chaque demande et répond | Du JavaScript, hors du navigateur |
| `base.js` | Les données de départ | À lire une fois, sans plus |
| `verifier.js` | Le contrôle automatique des 5 failles | On le lance, on ne le modifie pas |
| `demarrer.js` | Le lanceur | Rien à y apprendre |
| `AGENTS.md` | Les règles du projet, lues par Claude Code | À lire à l'étape 8. Vous y ajouterez une règle |
| `CLAUDE.md` | Une seule ligne : elle renvoie vers `AGENTS.md` | Rien à y changer |
| `.gitignore` | Ce que Git ne doit jamais emporter : le dossier `secrets` | C'est pour cela qu'il n'est pas dans votre copie. Vous le créerez au guide 4 |

La phrase à garder en tête toute la journée :

> **Le navigateur est chez le visiteur. Le serveur est chez vous.**

## Étape 6. Lancer le contrôle des failles

**Où taper :** fenêtre 2.

```powershell
cd C:\formation\meetroom-simple
```

```powershell
node verifier.js
```

**Ce que l'écran affiche :**

```text
MeetRoom — contrôle des 5 failles sur http://localhost:4100

  Faille 1   Le serveur trop bavard                 OUVERTE
             L'adresse /api/utilisateurs renvoie les mots de passe de toute l'équipe.

  Faille 2   Le secret dans la page                 OUVERTE
             Le code administrateur se lit dans app.js, et il marche : n'importe qui peut vider une journée.

  Faille 3   Le bouton caché                        OUVERTE
             Bruno a annulé la réservation d'Alice : le serveur ne vérifie pas à qui elle appartient.

  Faille 4   Le texte piégé (XSS)                   OUVERTE
             Le titre est affiché avec innerHTML : le navigateur exécute ce qu'on y écrit.

  Faille 5   La phrase détournée (injection SQL)    OUVERTE
             En tapant  diane' --  comme nom, on entre comme diane sans son mot de passe.

Résultat : 5 faille(s) sur 5 encore à fermer.
```

Ce script joue les 5 attaques à votre place, puis dit pour chacune si elle a réussi. Il travaille sur une journée à part, le 1er janvier 2000 : vos réservations du jour ne bougent pas.

**Le but de la formation tient en une ligne : lire ici « les 5 failles sont fermées ».**

## Étape 7. Créer votre branche de travail

Git garde une photo du projet. Si une modification casse tout, on revient à la photo. La photo de départ est déjà là : elle est arrivée avec `git clone`.

**Où taper :** fenêtre 2.

```powershell
git log --oneline
```

**Ce que l'écran affiche :** une seule ligne. Elle finit par « Départ : MeetRoom avec ses 5 failles ».

Cette photo est sur la branche `main`. On n'y touchera pas. Tout le travail se fait sur une branche à part, la vôtre :

```powershell
git switch -c corrections-failles
```

**Ce que l'écran affiche :**

```text
Switched to a new branch 'corrections-failles'
```

C'est le premier garde-fou du vibe coding encadré : **jamais sur `main`.** Si tout se passe mal, `main` est intacte.

Les autres commandes sont au début de ce guide : « Toutes les commandes Git, d'avance ». Gardez la table sous la main.

## Étape 8. Écrire une règle, puis lancer Claude Code

Dans la vraie vie, on écrit les règles **avant** de demander du code. Ici, elles sont déjà dans le projet : c'est le fichier `AGENTS.md`. Claude Code le lit tout seul, à chaque lancement. Vous allez le lire, puis y ajouter une règle à vous.

### On fait : lire les règles

**Où taper :** fenêtre 1.

```powershell
cd C:\formation\meetroom-simple
```

```powershell
Get-Content AGENTS.md -Encoding UTF8
```

**Ce que l'écran affiche**, à la fin du fichier :

```text
## Les règles
- Réponds en français, avec des mots simples : les lecteurs connaissent HTML et CSS, peu JavaScript, pas les serveurs.
- Une seule faille à la fois. Explique d'abord, modifie ensuite, et montre ce qui a changé.
- N'installe aucune bibliothèque : uniquement ce qui est fourni avec Node.js.
- Ne change pas les adresses de l'API (`/api/...`), ni les noms des champs, ni les comptes de démonstration.
- Ne modifie pas `verifier.js`, `base.js` ni `demarrer.js`.
- Garde le style du code existant : noms en français, un commentaire court au-dessus de chaque bloc.
- Après une modification de `server.js`, rappelle qu'il faut relancer le serveur (Ctrl + C, puis `node demarrer.js`).
```

Sept règles. Du français, une règle par ligne. Pas de code, pas de réglage : c'est tout ce qu'il faut pour diriger Claude Code.

Les mots `-Encoding UTF8` disent à PowerShell comment lire les accents du fichier. Gardez-les : sur certains postes, un ancien PowerShell affiche sinon `AprÃ¨s` à la place de `Après`.

### On fait : écrire une règle

Ajoutez une huitième règle. C'est une règle d'essai : elle sert à **voir** que Claude Code lit ce fichier.

```powershell
Add-Content AGENTS.md '- Si je dis bonjour, dis seulement : "Bonjour, ici on teste avant de croire."'
```

La commande n'affiche rien. Relisez les deux dernières lignes du fichier :

```powershell
Get-Content AGENTS.md -Encoding UTF8 -Tail 2
```

**Ce que l'écran affiche :**

```text
- Après une modification de `server.js`, rappelle qu'il faut relancer le serveur (Ctrl + C, puis `node demarrer.js`).
- Si je dis bonjour, dis seulement : "Bonjour, ici on teste avant de croire."
```

Votre règle est la dernière ligne. Vous préférez votre éditeur ? Ouvrez `AGENTS.md`, ajoutez la ligne à la fin, puis enregistrez.

### On fait : lancer Claude Code, et dire bonjour

**Où taper :** fenêtre 1, toujours.

```powershell
claude
```

La première fois, Claude Code demande si vous faites confiance à ce dossier : acceptez. Puis tapez un seul mot :

```prompt
Bonjour
```

**Ce que Claude Code a répondu pendant l'essai**, trois fois sur trois :

```text
Bonjour, ici on teste avant de croire.
```

**Voilà, on a remarqué :** Claude Code suit une règle que vous venez d'écrire. Vous ne lui avez rien répété : il a lu `AGENTS.md` en arrivant.

Sans cette règle, pendant l'essai, le même « Bonjour » donnait une réponse bien plus longue : une salutation, puis une liste de propositions.

| Une bonne règle | Dans la vôtre |
|---|---|
| Elle tient en une ligne, en français | « Si je dis bonjour, dis seulement… » |
| Elle dit exactement quoi faire | La phrase attendue est entre guillemets |
| Elle se vérifie | Vous tapez « Bonjour », et vous lisez la réponse |

> **Vu pendant la préparation : une règle se teste, comme le reste.** Deux premières versions de cette règle ont été essayées, trois fois chacune. La première demandait de compter les consignes de la liste : Claude Code a répondu 11, puis 9, puis 9. Il y en avait 8. La seconde n'avait pas de guillemets : deux fois sur trois, il a seulement répondu « Bonjour ».

Vous changerez une règle plus tard ? Quittez Claude Code avec `/exit`, puis relancez `claude` : c'est en arrivant qu'il lit le fichier.

### Garder la règle dans Git

**Où taper :** fenêtre 2.

```powershell
git status --short
```

**Ce que l'écran affiche :**

```text
 M AGENTS.md
```

La lettre `M` veut dire « modifié » : Git a vu votre ligne. Prenez la photo :

```powershell
git add AGENTS.md
```

```powershell
git commit -m "Règle : le test du bonjour"
```

**Ce que l'écran affiche :**

```text
[corrections-failles 24c5259] Règle : le test du bonjour
 1 file changed, 1 insertion(+)
```

Le numéro sera différent chez vous. Juste avant, `git add` affiche parfois une ligne `warning` sur les fins de ligne : ce n'est pas une erreur. La règle voyage maintenant avec le projet : toute l'équipe la reçoit.

### Le premier prompt, pour faire connaissance

**Où taper :** fenêtre 1, dans Claude Code. Ce prompt ne modifie rien.

```prompt
Lis ce projet sans rien modifier. Explique-moi en dix lignes maximum, avec des mots simples : à quoi sert chaque fichier, et ce qui se passe quand je clique sur « Réserver ».
```

Claude Code a lu `CLAUDE.md` tout seul en arrivant. Ce fichier tient en une ligne, `@AGENTS.md` : elle l'envoie lire `AGENTS.md`, où sont les règles de la maison. Répondre en français, une faille à la fois, aucune bibliothèque. Pour voir que les deux fichiers sont bien chargés :

```prompt
/memory
```

### Demander à Claude Code de chercher les failles

Le contrôle de l'étape 6 dit qu'il y a 5 failles. Il ne dit pas où elles sont dans le code. Posez la question à Claude Code. Ce prompt ne modifie rien non plus.

```prompt
Relis server.js, base.js et public/app.js comme un attaquant. N'ouvre aucun autre fichier, et ne modifie rien.
Liste les failles de sécurité que tu trouves, de la plus grave à la moins grave. Pour chacune : le fichier, ce qu'un visiteur peut faire, et comment je peux le vérifier moi-même dans le navigateur.
```

Pendant l'essai, Claude Code a ouvert ces trois fichiers, et aucun autre. Sa réponse commençait ainsi :

```text
J'ai relu `server.js`, `base.js` et `public/app.js`, sans rien modifier ni ouvrir d'autre fichier. Voici 8 failles, de la plus grave à la moins grave.
```

Les cinq premières sont les cinq failles du contrôle :

| Dans sa liste | Ce qu'il a écrit | Dans le guide 2 |
|---|---|---|
| 1 | Les mots de passe de tout le monde sont lisibles sans être connecté | Faille 1 |
| 2 | Injection SQL sur la connexion | Faille 5 |
| 3 | La zone administrateur n'est protégée que par un code visible de tous | Faille 2 |
| 4 | XSS stocké : du code injecté dans le titre d'une réservation | Faille 4 |
| 5 | N'importe qui peut annuler la réservation d'un autre | Faille 3 |
| 6 à 8 | Trois failles plus petites : des mots de passe gardés en clair, une connexion sans limite d'essais, des contrôles trop faibles | Elles ne sont pas dans le contrôle |

Trois choses à savoir :

- **Votre liste sera différente.** Posé une seconde fois, le même prompt a donné 11 failles au lieu de 8, dans un autre ordre. Les cinq failles du contrôle étaient en tête les deux fois.
- **Une liste n'est pas une preuve.** Pendant l'essai, Claude Code a lu le code. Il n'a rien lancé. Dans le guide 2, vous jouez chaque attaque vous-même, dans le navigateur, avant de la faire corriger.
- **Il y a trois façons de trouver une faille** : jouer l'attaque à la main, lancer le contrôle, demander à Claude Code de relire le code. Elles se complètent.

> **Les mots du prompt qui comptent.** « Comme un attaquant » : il cherche ce qui peut mal tourner. « Ne modifie rien » : il cherche, il ne corrige pas. « Comment je peux le vérifier moi-même » : pour chaque faille, il vous donne un essai à faire dans le navigateur.

Vous êtes prêt. La suite : [02-les-5-failles.md](02-les-5-failles.md).

---

## Si ça bloque

| Ce que vous voyez | Pourquoi | Quoi faire |
|---|---|---|
| `MeetRoom a besoin de Node.js 22.5 ou plus récent.` | Votre Node.js est trop ancien | Installez la version « LTS » depuis nodejs.org, fermez puis rouvrez PowerShell |
| `node` n'est pas reconnu | Node.js n'est pas installé, ou PowerShell a été ouvert avant l'installation | Installez Node.js, puis ouvrez une nouvelle fenêtre PowerShell |
| `Impossible de trouver le chemin d'accès « C:\formation\meetroom-simple », car il n'existe pas.` | Le projet n'a pas été téléchargé à cet endroit | Refaites l'étape 1, puis vérifiez avec `Test-Path C:\formation\meetroom-simple` |
| `git` n'est pas reconnu | Git n'est pas installé, ou PowerShell a été ouvert avant l'installation | Installez Git depuis git-scm.com, puis ouvrez une nouvelle fenêtre PowerShell. Pas le temps ? Demandez le zip au formateur, et sautez les lignes `git` |
| `fatal: destination path … already exists and is not an empty directory.` | Un dossier `meetroom-simple` existe déjà sur votre poste. Git n'y a pas touché | Refaites le `git clone` avec un autre dossier à la fin : `C:\formation\v2\meetroom-simple` |
| `Could not resolve host: github.com` | Pas d'accès à Internet, ou GitHub est bloqué par l'entreprise | Vérifiez la connexion. Toujours bloqué ? Demandez le zip au formateur, et sautez les lignes `git` |
| `Le port 4100 est déjà utilisé` | MeetRoom tourne déjà dans une autre fenêtre, ou un autre programme occupe ce port | Fermez l'autre avec Ctrl + C. Fenêtre introuvable ? Lisez « Le port 4100 est déjà utilisé », juste après ce tableau |
| `Le serveur ne répond pas. Lancez-le dans un autre terminal` | Le contrôle ne trouve pas le serveur | Fenêtre 3 : `node demarrer.js` |
| Le contrôle teste la mauvaise adresse : sa première ligne dit 4100, et votre serveur est sur 4300 | Le réglage du port vaut pour une seule fenêtre : il manque dans la fenêtre 2. Ou votre dossier vient d'un ancien zip | Donnez l'adresse : `node verifier.js http://localhost:4300` |
| Le contrôle dit OUVERTE pour une faille que vous venez de corriger | Il interroge un ancien serveur, lancé avant la correction | Lisez « Avant chaque contrôle : le bon serveur », au début de ce guide |
| « Session terminée : reconnectez-vous. » | Le serveur a été relancé : il a oublié qui était connecté | Reconnectez-vous. C'est normal |
| Une correction est faite, mais rien ne change | Le serveur tourne encore avec l'ancien `server.js` | Fenêtre 3 : Ctrl + C, puis `node demarrer.js`. Dans le navigateur : F5 |
| `La connexion normale (alice / soleil123, bruno / ballon456) ne marche plus` | Une modification a cassé l'application | Annulez : `git restore .` ou demandez à Claude Code de réparer |
| `warning: ... LF will be replaced by CRLF` après une commande Git | Git annonce qu'il adaptera les fins de ligne à Windows | Rien : ce n'est pas une erreur |
| Après une commande Git, l'écran attend, avec `:` tout en bas | Git affiche page par page | Espace pour la suite, la touche `q` pour sortir |
| Git montre aussi les corrections des failles d'avant | Elles n'ont pas encore leur photo | Lisez « J'ai oublié une photo », au début de ce guide |
| `Filename too long` après `git add .` | Le dossier du projet est rangé trop profond : Windows limite la longueur des chemins | Clonez le projet dans `C:\formation`, comme à l'étape 1 |
| `Author identity unknown` au moment du `git commit` | Git ne sait pas qui vous êtes | `git config user.name "Votre prénom"` puis `git config user.email "vous@exemple.fr"`, et refaites le commit |
| À « Bonjour », Claude Code ne répond pas la phrase de votre règle | La ligne n'est pas dans le fichier, ou il lui manque les guillemets. Vu pendant un essai, sans guillemets : il répondait seulement « Bonjour » | `Get-Content AGENTS.md -Encoding UTF8 -Tail 2`, et comparez avec l'étape 8. Puis `/exit`, et `claude` |
| À « Bonjour », une longue réponse, alors que votre règle est bien dans `AGENTS.md` | Votre dossier vient d'un ancien zip. `CLAUDE.md` doit tenir en une ligne, `@AGENTS.md`. Sans cette ligne, Claude Code ne lit pas votre règle. Vu pendant un essai, deux fois sur deux | Refaites l'étape 1 avec un autre dossier à la fin de la commande, puis l'étape 8 |
| `2 files changed` à la photo « Faille 1 fermée », au lieu de `1 file changed` | La règle de l'étape 8 n'avait pas sa photo : elle est partie avec celle de la faille 1 | Rien : la règle est bien gardée |

## Le port 4100 est déjà utilisé

Un port, c'est une **porte numérotée**. Derrière une porte, il n'y a de la place que pour un seul serveur. Ce message veut dire que l'ancien serveur est encore là.

**Le piège :** l'ancien serveur garde l'ancien code. Tant qu'il tourne, `http://localhost:4100` montre encore la faille, même si elle est corrigée.

**Solution 1, la plus simple.** Cherchez la fenêtre qui affiche « MeetRoom est lancé » : c'est la fenêtre 3. Ctrl + C, puis `node demarrer.js`, dans cette même fenêtre.

**Solution 2 : la fenêtre est introuvable.** Regardez qui occupe le port :

```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 4100 -State Listen).OwningProcess
```

Le dernier mot est `node` ? C'est le programme qui fait tourner MeetRoom : fermez-le, puis relancez. C'est un autre nom ? N'y touchez pas, et passez à la solution 3.

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 4100 -State Listen).OwningProcess
node demarrer.js
```

PowerShell répond que le paramètre « Id » est nul ? Le port est déjà libre : tapez seulement `node demarrer.js`.

**Solution 3 : partir à neuf, sur une autre porte.** Fenêtre 3 :

```powershell
$env:PORT = 4300; node demarrer.js
```

Ensuite, écrivez 4300 partout où ces guides écrivent 4100. La page : `http://localhost:4300`.

**Une fenêtre, un réglage.** `$env:PORT` vaut pour une seule fenêtre. Tapez-le donc aussi dans la fenêtre 2, pour le contrôle :

```powershell
$env:PORT = 4300; node verifier.js
```

Une fois suffit : ensuite, dans cette fenêtre, `node verifier.js` vise tout seul la porte 4300.

Lisez toujours la première ligne du contrôle : elle dit quelle porte il interroge. Elle dit encore 4100 ? Donnez l'adresse, elle passe en premier :

```powershell
node verifier.js http://localhost:4300
```

Le réglage reste dans chaque fenêtre jusqu'à sa fermeture. Pour revenir à 4100, fenêtre 3 : Ctrl + C, puis :

```powershell
Remove-Item Env:PORT
node demarrer.js
```

Dans la fenêtre 2, tapez aussi `Remove-Item Env:PORT`.
