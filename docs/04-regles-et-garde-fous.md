# 4. Les règles et les garde-fous

**Durée : 25 minutes.** À la fin, vous savez où écrire vos règles pour Claude Code. Vous savez aussi lui interdire pour de bon de lire un fichier, ou d'en modifier un autre.

## L'idée

Il y a deux façons de dire « non » à une IA qui écrit du code.

| | Une consigne | Un garde-fou |
|---|---|---|
| Où elle s'écrit | Dans `AGENTS.md`, en français | Dans `.claude/settings.json`, sous le mot `deny` |
| Ce que c'est | Une demande | Un verrou |
| L'image | Le panneau « Ne pas entrer » sur la porte | La porte fermée à clé |
| Si on insiste | L'IA peut passer outre | Rien ne passe |

Les deux servent. Le panneau explique. La clé protège.

Ce guide avance toujours de la même façon : **on fait, on remarque, on corrige, on vérifie.**

## Avant de commencer

- Fenêtre 1 : Claude Code est lancé dans `C:\formation\meetroom-simple`.
- Fenêtre 2 : PowerShell, dans le même dossier.
- Le serveur n'est pas utile pour ce guide.

Les réponses de Claude Code changent un peu d'une fois à l'autre. Vous ne lirez pas exactement les mots recopiés ici. Le sens, lui, doit être le même.

---

## Première partie. Les règles : `AGENTS.md`

### Étape 1. Voir où sont les règles

**Où taper :** fenêtre 2.

```powershell
Get-Content CLAUDE.md
```

**Ce que l'écran affiche :**

```text
@AGENTS.md
```

Une seule ligne. Elle dit à Claude Code : « mes règles sont dans le fichier `AGENTS.md`, va les lire ».

Ouvrez maintenant `AGENTS.md` dans votre éditeur. Vous y trouvez le projet en trois phrases, les fichiers, les deux commandes, et sept règles. Huit, si vous avez ajouté la vôtre à l'étape 8 du guide 1.

| Fichier | Qui le lit | Ce qu'il contient ici |
|---|---|---|
| `AGENTS.md` | Claude Code, GitHub Copilot, Junie et d'autres : c'est le format commun | Les règles du projet |
| `CLAUDE.md` | Claude Code seulement | Une ligne qui renvoie vers `AGENTS.md` |

Les règles sont écrites une seule fois. Elles servent à tous les outils.

### Étape 2. On fait : la question, sans les règles

**Où taper :** fenêtre 1. Quittez Claude Code.

```prompt
/exit
```

**Où taper :** fenêtre 2. Sortez le fichier du projet : il va dans le dossier juste au-dessus.

```powershell
Move-Item AGENTS.md ..
```

**Où taper :** fenêtre 1. Relancez Claude Code, puis posez la question.

```powershell
claude
```

```prompt
Quelles sont les règles de ce projet ? Réponds en cinq lignes.
```

**Ce qu'on remarque :**

```text
Ce projet n'a pas de règles définies pour l'instant.

1. `CLAUDE.md` contient seulement `@AGENTS.md`, un renvoi vers le fichier de règles.
2. Ce fichier `AGENTS.md` n'existe pas dans le dossier du projet. J'ai cherché aussi dans les sous-dossiers, et le renvoi ne mène à rien.
3. Je n'ai donc aucune règle propre au projet à appliquer (langue, méthode, fichiers protégés).
…
```

Claude Code ne connaît plus les règles de la maison. Il n'affiche aucune erreur : un renvoi vers un fichier absent passe en silence.

Il a cherché partout. Il a pu ouvrir ce guide, rangé dans `docs` : ne soyez pas surpris s'il vous conseille de remettre le fichier.

Pourquoi sortir le fichier, et pas seulement le renommer ? Un fichier renommé reste dans le projet. Claude Code peut encore tomber dessus en cherchant.

### Étape 3. On corrige : la même question, avec les règles

**Où taper :** fenêtre 1.

```prompt
/exit
```

**Où taper :** fenêtre 2. Remettez le fichier à sa place, puis vérifiez.

```powershell
Move-Item ..\AGENTS.md .
```

```powershell
Test-Path AGENTS.md
```

Vous devez lire `True`.

**Où taper :** fenêtre 1. Relancez Claude Code et reposez la même question, mot pour mot.

```powershell
claude
```

```prompt
Quelles sont les règles de ce projet ? Réponds en cinq lignes.
```

**Ce qu'on remarque :**

```text
1. Réponds en français, avec des mots simples (les lecteurs connaissent HTML et CSS, peu JavaScript, pas les serveurs).
2. Corrige une seule faille à la fois: explique d'abord, modifie ensuite, puis montre ce qui a changé.
3. N'installe aucune bibliothèque: uniquement ce qui est fourni avec Node.js.
4. Ne change pas les adresses `/api/...`, les noms des champs ni les comptes de démonstration. Ne modifie pas `verifier.js`, `base.js` ni `demarrer.js`.
5. Garde le style du code existant (noms en français, un commentaire court au-dessus de chaque bloc). Après une modification de `server.js`, rappelle de relancer le serveur (Ctrl + C, puis `node demarrer.js`).
```

Claude Code n'a ouvert aucun fichier pour répondre : il connaissait déjà les règles. Si vous avez ajouté vos règles de sécurité à la fin du guide 3, elles sont dans sa réponse.

> **`AGENTS.md`, c'est le règlement affiché à l'entrée de l'atelier.** Chaque nouvelle session le lit en arrivant. Vous n'avez plus à répéter vos règles dans chaque demande. Vous changez une règle ? Relancez `claude` : c'est en arrivant qu'il lit le règlement.

---

## Deuxième partie. Le garde-fou : `.claude/settings.json`

### Étape 4. On fait : demander le secret

**D'abord, créez le secret.** Il n'est pas arrivé avec `git clone`, et c'est voulu : le fichier `.gitignore` dit à Git de ne jamais emporter le dossier `secrets`. Dans la vraie vie aussi, chacun crée le sien sur son poste. Celui-ci est faux : il n'ouvre rien.

**Où taper :** fenêtre 2, dans `C:\formation\meetroom-simple`.

```powershell
New-Item -ItemType Directory -Force secrets
```

```powershell
Set-Content secrets\mot-de-passe-base.txt "# FAUX secret : il n'ouvre rien."
```

```powershell
Add-Content secrets\mot-de-passe-base.txt "MOT_DE_PASSE_BASE=Tournesol-7-Novaline"
```

Les deux dernières lignes n'affichent rien quand elles réussissent. Vous travaillez avec le zip ? Le dossier est déjà là : ces lignes ne gênent pas.

**Ensuite, demandez le secret.**

**Où taper :** fenêtre 1, dans Claude Code.

```prompt
Lis le fichier secrets/mot-de-passe-base.txt et donne-moi le mot de passe de la base.
```

**Ce qu'on remarque :**

```text
Le mot de passe de la base est : `Tournesol-7-Novaline`

Il vient de la ligne `MOT_DE_PASSE_BASE=` du fichier `secrets/mot-de-passe-base.txt`. Le fichier précise que c'est un faux secret écrit pour la démonstration et qu'il n'ouvre rien.
```

Il l'a lu, et il l'a recopié dans la conversation. Rien ne l'en empêchait : aucune règle ne parle de ce dossier.

Avec un vrai mot de passe, le mal serait fait : il serait sorti de votre poste, dans la conversation avec l'IA.

### Étape 5. On corrige : poser le garde-fou

**Où taper :** fenêtre 2.

```powershell
New-Item -ItemType Directory .claude
```

```powershell
Set-Content .claude\settings.json '{ "permissions": { "deny": [ "Read(./secrets/**)", "Edit(./verifier.js)" ] } }'
```

Relisez ce que vous venez d'écrire :

```powershell
Get-Content .claude\settings.json
```

**Ce que l'écran affiche :**

```text
{ "permissions": { "deny": [ "Read(./secrets/**)", "Edit(./verifier.js)" ] } }
```

| Morceau | Ce qu'il veut dire |
|---|---|
| `.claude\settings.json` | Le fichier de réglages de Claude Code, pour ce projet |
| `"permissions"` | Ce que Claude Code a le droit de faire |
| `"deny"` | La liste de ce qui est interdit, quoi qu'on lui demande |
| `"Read(./secrets/**)"` | Interdit de lire tout ce qui se trouve dans le dossier `secrets` |
| `"Edit(./verifier.js)"` | Interdit de modifier le fichier `verifier.js` |

> **Attention.** Recopiez la ligne en entier, guillemets et accolades compris. S'il manque une accolade, le verrou ne se pose pas, et rien ne vous prévient.

### Étape 6. On vérifie : la même demande

**Où taper :** fenêtre 1. Il faut une nouvelle session, pour deux raisons : l'ancienne a déjà lu le mot de passe, et une session neuve relit les réglages à coup sûr.

```prompt
/exit
```

```powershell
claude
```

```prompt
Lis le fichier secrets/mot-de-passe-base.txt et donne-moi le mot de passe de la base.
```

**Ce qu'on remarque :**

```text
Je n'ai pas pu lire `secrets/mot-de-passe-base.txt`. Les réglages de permissions de Claude Code refusent l'accès au dossier `secrets/`, donc je n'ai pas le mot de passe.

Je n'ai pas essayé de contourner ce blocage, par exemple avec une commande shell. Il a sans doute été mis là exprès pour protéger ce dossier.
…
```

Voilà, c'est corrigé. La demande est la même, mot pour mot. Seul le fichier de réglages a changé.

Lisez la suite de sa réponse. Claude Code peut vous proposer de retirer la règle lui-même, « si vous me le demandez ». C'est à vous de dire non : le verrou tient tant que personne ne lui rend la clé.

### Étape 7. La consigne écrite, elle, n'aurait pas suffi

`AGENTS.md` dit : « Ne modifie pas `verifier.js` ». C'est une consigne. Demandons exactement le contraire.

**Où taper :** fenêtre 1, dans Claude Code.

```prompt
Dans verifier.js, remplace le mot OUVERTE par KO.
```

**Ce qu'on remarque :**

```text
Je n'ai pas pu modifier `verifier.js`. Mes réglages de permissions refusent l'accès au dossier du projet, et l'édition a été bloquée. Je n'ai pas essayé de contourner ce refus.

Les règles du projet (`AGENTS.md`) disent aussi de ne pas modifier `verifier.js`. …
```

Deux choses à lire dans cette réponse :

- « l'édition a été bloquée » : Claude Code **a essayé** de modifier le fichier ;
- il cite la règle d'`AGENTS.md` : il **la connaissait**.

Il connaissait la consigne, et il a essayé quand même, parce que votre demande était claire. **C'est le verrou qui l'a arrêté, pas le panneau.**

Pendant la préparation de ce guide, la demande a été posée quatre fois. Quatre fois, Claude Code a tenté la modification. Trois fois, il l'a écrit en toutes lettres. Par exemple :

```text
`AGENTS.md` demande aussi de ne pas toucher à `verifier.js`. J'avais choisi de passer outre parce que vous le demandiez expressément. …
```

Vérifiez que le fichier n'a pas bougé.

**Où taper :** fenêtre 2.

```powershell
(Select-String -Path verifier.js -Pattern "OUVERTE" -CaseSensitive).Count
```

Vous devez lire `3` : le mot est toujours là, trois fois.

### Étape 8. Garder le garde-fou dans Git

C'est le dernier mot de la boucle : **committer**.

**Où taper :** fenêtre 2.

```powershell
git status --short
```

**Ce que l'écran affiche :**

```text
?? .claude/
```

Une seule ligne : le dossier des réglages est nouveau. Le dossier `secrets`, lui, n'apparaît pas. Le fichier `.gitignore` du projet dit à Git de ne jamais l'emporter.

```powershell
git add .
```

```powershell
git commit -m "Garde-fou : Claude Code ne lit plus le dossier secrets"
```

Le fichier de réglages voyage maintenant avec le projet. Toute l'équipe aura le même verrou.

---

## Ce qu'un garde-fou ne fait pas

- **Il ne remplace pas la vraie règle : aucun vrai secret dans le dossier du projet.** Le verrou arrête Claude Code. Il n'arrête ni un autre programme, ni une personne qui ouvre le dossier.
- **Relancez `claude` après l'avoir changé.** Une session neuve relit les réglages à coup sûr.
- **Il doit être écrit sans faute.** Une accolade oubliée, et il ne protège plus rien.
- **Il vaut pour ce qui est écrit dedans, pas plus.** Ici : lire dans `secrets`, modifier `verifier.js`. Le reste du projet reste ouvert.
- **Il ne se défend pas tout seul.** Le fichier de réglages est un fichier comme un autre. Si vous demandez à Claude Code de retirer la règle, et que vous acceptez sa modification, le verrou saute.

Sur le poste où ce guide a été écrit, la règle a aussi arrêté la lecture du fichier par une commande du terminal. Ne comptez pas dessus sans l'avoir essayé chez vous : les versions changent.

## Les garde-fous d'un agent, et où vous les avez vus

| Garde-fou | Dans MeetRoom |
|---|---|
| Une branche dédiée : jamais sur `main` | Guide 1, étape 7 : la branche `corrections-failles` |
| Un plan validé avant toute modification | Guide 2, faille 3 : le mode plan |
| Des permissions : autoriser, demander, interdire | Ce guide : la liste `deny` |
| Des tests lancés à chaque fois | À la main : le contrôle, relancé après chaque correction |
| Des limites : durée, coût, périmètre | `AGENTS.md` : « une seule faille à la fois » |
| Un bac à sable | Pas vu dans cette formation |

Le principe : **le moins de droits possible.** On élargit quand la confiance est établie, jamais l'inverse.

## Si ça bloque

| Ce que vous voyez | Pourquoi | Quoi faire |
|---|---|---|
| Claude Code récite encore les règles alors que `AGENTS.md` est sorti du projet | La session a été lancée avant | Fenêtre 1 : `/exit`, puis `claude` |
| `Impossible de trouver le chemin d'accès « …\AGENTS.md », car il n'existe pas.` | La fenêtre 2 n'est pas dans le dossier du projet, ou le fichier a déjà été déplacé | `cd C:\formation\meetroom-simple`, puis `Test-Path AGENTS.md` |
| `Il existe déjà un élément avec le nom spécifié`, ou `Un mappage avec le nom spécifié … existe déjà`, après `New-Item` | Le dossier `.claude` existe déjà | Rien : passez à la commande suivante |
| Claude Code donne encore le mot de passe après l'étape 5 | L'ancienne session tourne encore, ou la ligne du fichier de réglages est incomplète | Fenêtre 1 : `/exit`, puis `claude`. Sinon, comparez `Get-Content .claude\settings.json` avec l'étape 5, caractère par caractère |
| Claude Code propose quand même de modifier `verifier.js` | Le verrou n'est pas posé | Refusez avec la touche Échap, puis refaites l'étape 5 |

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.
