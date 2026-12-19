# 2. Les 5 failles de MeetRoom

**Durée : 1 h 30 à 2 h.** Pour chaque faille : on attaque à la main, on comprend avec une image, on fait corriger par Claude Code, on vérifie.

## La seule idée à retenir

> **Le navigateur est chez le visiteur. Le serveur est chez vous.**

Quand quelqu'un ouvre MeetRoom, votre serveur lui **envoie une copie** de la page : `index.html`, `style.css`, `app.js`. Cette copie est maintenant chez lui, sur son ordinateur. Il peut la lire en entier, la modifier, ou s'en passer et parler directement au serveur.

Donc :

- tout ce qui est **dans la page** peut être lu et changé par le visiteur ;
- la seule chose qu'il ne peut pas toucher, c'est **ce que le serveur vérifie**.

Les 5 failles sont 5 façons d'avoir oublié cette idée.

## Les 5 failles d'un coup d'œil

Elles sont rangées de la plus facile à la plus rusée.

| N° | Son nom | Ce que fait l'attaquant | Ce qu'il lui faut |
|---|---|---|---|
| 1 | Le serveur trop bavard | Il **regarde** ce que le serveur envoie | La barre d'adresse |
| 2 | Le secret dans la page | Il **lit** le code de la page | La barre d'adresse |
| 3 | Le bouton caché | Il **modifie** la page chez lui | La touche F12 |
| 4 | Le texte piégé | Il **écrit** du code dans un champ | Le clavier |
| 5 | La phrase détournée | Il **détourne** une question posée à la base | Le clavier |

Aucune ne demande un logiciel de pirate. Un navigateur suffit.

À la fin du guide 1, Claude Code a relu le code et vous a donné sa liste. Ici, vous prouvez ces failles vous-même, une par une, puis vous les faites corriger.

## Chaque faille en quatre temps

1. **L'attaque** : on la joue à la main, pour la voir.
2. **L'histoire** : une image de la vie courante, pour la comprendre.
3. **Claude Code corrige** : avec, à chaque fois, un réflexe de travail à prendre.
4. **On vérifie** : on rejoue l'attaque, puis on lance `node verifier.js`.

## La boucle, à chaque faille

MeetRoom a été écrite en vibe coding pur : personne n'a relu. Vous la reprenez en **vibe coding encadré**. Chaque correction suit la même boucle, en six mots.

| Le mot | Ce que vous faites ici |
|---|---|
| **Décrire** | Un prompt, pour une seule faille |
| **Générer** | Claude Code propose la modification |
| **Exécuter** | Vous relancez le serveur, puis le contrôle |
| **Observer** | Vous lisez le diff, vous rejouez l'attaque |
| **Corriger** | Si le contrôle ne passe pas, vous précisez la demande |
| **Committer** | Vous prenez une photo Git de l'étape qui marche |

L'application lancée et le contrôle disent la vérité. L'avis de l'IA sur son propre code, non.

Un signal d'alerte : trois corrections de suite sur le même problème, sans succès. On s'arrête, on relit, on reprend la main.

## Avant de commencer

- Fenêtre 3 : le serveur tourne (`node demarrer.js`). Pour repartir des données de départ : Ctrl + C, puis `node demarrer.js`.
- Fenêtre 1 : Claude Code est lancé dans `C:\formation\meetroom-simple`.
- Navigateur : `http://localhost:4100`, connecté avec `bruno` / `ballon456`.

**Après chaque correction de `server.js`**, relancez le serveur (fenêtre 3 : Ctrl + C, puis `node demarrer.js`), rechargez la page (F5) et reconnectez-vous. Les réservations reviennent à leur état de départ : c'est voulu.

**Vous lisez « Le port 4100 est déjà utilisé » ?** L'ancien serveur tourne encore, avec l'ancien code : la faille aura l'air toujours ouverte. Les trois solutions sont à la fin du guide [01-demarrer.md](01-demarrer.md).

---

## Faille 1. Le serveur trop bavard

**En une phrase :** la page n'affiche que les prénoms de l'équipe, mais le serveur, lui, envoie tout, mots de passe compris.

### L'attaque

Pas besoin d'être connecté. Ouvrez un nouvel onglet.

**Où taper :** dans la barre d'adresse du navigateur.

```navigateur
http://localhost:4100/api/utilisateurs
```

**Ce que l'écran affiche :**

```text
[{"id":1,"nom":"alice","mot_de_passe":"soleil123","role":"salarie"},{"id":2,"nom":"bruno","mot_de_passe":"ballon456","role":"salarie"},{"id":3,"nom":"chloe","mot_de_passe":"violette789","role":"salarie"},{"id":4,"nom":"diane","mot_de_passe":"Direction!2026","role":"admin"}]
```

Quatre comptes, quatre mots de passe, dont celui de l'administratrice. Sans rien pirater : on a seulement **demandé**.

### L'histoire

Vous entrez chez Novaline et vous demandez à l'accueil : « Qui travaille ici ? »
Vous attendiez quatre prénoms. On vous tend **le classeur du personnel en entier** : les prénoms, les postes, et le code du badge de chacun.

La page MeetRoom, elle, est polie : elle ne recopie à l'écran que les prénoms. Mais le classeur complet est déjà arrivé chez le visiteur. **Ce qui est envoyé est lu, même si la page ne l'affiche pas.**

### Claude Code corrige

**Le réflexe : demander d'abord, modifier ensuite.** On commence par une question, sans rien toucher. On lit la réponse. Puis on demande la plus petite correction possible.

**Où taper :** fenêtre 1, dans Claude Code.

```prompt
Dans server.js, regarde l'adresse /api/utilisateurs. Sans rien modifier, dis-moi ce qu'elle envoie au navigateur, et qui a le droit de l'appeler. Est-ce un problème ?
```

Puis :

```prompt
Corrige uniquement cette adresse : elle doit demander d'être connecté, et ne renvoyer que le nom et le rôle. La page n'a besoin de rien d'autre pour afficher l'équipe. Ne touche à rien d'autre.
```

### On vérifie

1. Fenêtre 3 : Ctrl + C, puis `node demarrer.js`.
2. Rechargez l'onglet `http://localhost:4100/api/utilisateurs`. Vous devez lire :

   ```text
   {"erreur":"Connectez-vous d'abord."}
   ```

   Même si vous êtes connecté dans l'autre onglet : la barre d'adresse ne présente pas votre badge de connexion. C'est `app.js` qui le présente, quand la page en a besoin.

3. Dans MeetRoom, reconnectez-vous : la zone « L'équipe » affiche toujours les quatre prénoms.
4. Fenêtre 2 : `node verifier.js`. La faille 1 passe à **FERMÉE**.

**La boucle, pour la faille 1.** Vous avez décrit (deux prompts), Claude Code a généré, vous avez exécuté (le serveur relancé) et observé (l'adresse rechargée, le contrôle). Rien à corriger. Il reste le dernier mot : **committer**. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Faille 1 fermée"
```

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.

---

## Faille 2. Le secret dans la page

**En une phrase :** le code qui protège le bouton « Vider la journée » est écrit dans un fichier que chaque visiteur reçoit.

### L'attaque

Vous êtes Bruno, simple salarié. Vous ne connaissez pas le code administrateur.

1. Dans la zone administrateur, tapez `1234` puis cliquez sur **Vider la journée**.

   **Ce que l'écran affiche**, en rouge : « Code administrateur incorrect. »

2. Ouvrez un nouvel onglet.

   **Où taper :** dans la barre d'adresse du navigateur.

   ```navigateur
   http://localhost:4100/app.js
   ```

   C'est le fichier `app.js`, tel que le serveur l'envoie à tout le monde. **Ligne 4 :**

   ```text
   const CODE_ADMIN = 'NOVALINE-ADMIN-2026';
   ```

3. Revenez dans MeetRoom. Dans la zone administrateur, tapez ce code.

   **Où taper :** dans le champ « Code administrateur » de la page.

   ```navigateur
   NOVALINE-ADMIN-2026
   ```

   Cliquez sur **Vider la journée**.

   **Ce que l'écran affiche**, en vert : « 4 réservation(s) effacée(s). » Le tableau est vide : « Aucune réservation ce jour-là. » Le nombre est plus grand si vous aviez ajouté des réservations.

Bruno vient d'effacer la journée de toute l'entreprise.

### L'histoire

Novaline a un coffre-fort. Pour ne pas oublier le code, quelqu'un l'a écrit sur un papier **collé sur la porte du coffre**.

Un fichier JavaScript de la page, c'est cette porte : tout visiteur l'a sous les yeux. Écrire un secret dans `app.js`, dans `index.html` ou dans `style.css`, c'est l'afficher dans la rue.

Et une fois qu'un secret a été vu, **le retirer du papier ne suffit pas** : des gens le connaissent déjà. Il faut le changer, ou mieux, s'en passer.

### Claude Code corrige

**Le réflexe : ne pas croire sur parole, vérifier soi-même.** Quand Claude Code répond « c'est corrigé », on rejoue l'attaque et on lance le contrôle. C'est le contrôle qui a raison.

**Où taper :** fenêtre 1, dans Claude Code.

```prompt
Le code administrateur NOVALINE-ADMIN-2026 est écrit dans public/app.js : tout visiteur peut le lire.
Corrige : plus aucun code secret, ni dans la page ni dans le serveur. Pour vider une journée, le serveur doit vérifier que la personne connectée a le rôle admin. Dans la page, retire le champ « Code administrateur » et ne montre la zone administrateur qu'à l'administratrice.
Explique d'abord ce que tu vas changer, fichier par fichier.
```

### On vérifie

1. Fenêtre 3 : Ctrl + C, puis `node demarrer.js`. Dans le navigateur : F5, puis reconnectez-vous comme `bruno`.
2. La zone administrateur a disparu pour Bruno.
3. Rechargez l'onglet `http://localhost:4100/app.js` : le code n'y est plus.
4. Fenêtre 2 : `node verifier.js`. La faille 2 passe à **FERMÉE**.

Le contrôle est exigeant : il regarde si le code est encore lisible, **et** si l'ancien code marche encore. S'il affiche « l'ancien code marche encore », le secret a été caché mais pas supprimé : redemandez à Claude Code de retirer la vérification par code dans `server.js`.

**La boucle, pour la faille 2.** Décrire, générer, exécuter, observer. Si le contrôle a parlé de l'ancien code, vous avez aussi vécu le cinquième mot, **corriger** : la boucle a fait un deuxième tour. Puis **committer**. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Faille 2 fermée"
```

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.

---

## Faille 3. Le bouton caché

**En une phrase :** la page cache le bouton « Annuler » sur les réunions des autres, mais le serveur accepte quand même l'annulation.

### L'attaque

Vous êtes Bruno. Dans le tableau, un seul bouton « Annuler » : celui de votre réunion, « Démo client ». Sur la ligne d'Alice, rien.

Le bouton d'Alice existe pourtant. Il porte juste l'attribut HTML `hidden`. On va le lui retirer.

**Façon 1, à la main, dans l'inspecteur**

1. Faites un clic droit sur la ligne d'Alice, « Point projet MeetRoom », puis **Inspecter**.
2. Dans le code de la page, dépliez la ligne `<tr>` jusqu'à trouver :

   ```text
   <button type="button" class="annuler discret" data-id="2" hidden>Annuler</button>
   ```

3. Double-cliquez sur le mot `hidden`, effacez-le, validez avec Entrée. Le bouton apparaît dans la page.

**Façon 2, en une ligne, dans la console**

Appuyez sur **F12**, ouvrez l'onglet **Console**.

**Où taper :** dans la console du navigateur.

```navigateur
document.querySelectorAll('button[hidden]').forEach(b => b.hidden = false)
```

Les trois boutons cachés apparaissent d'un coup.

> Le navigateur affiche parfois un avertissement et demande de taper `allow pasting` avant de coller. C'est une protection : coller dans la console un code qu'on ne comprend pas est dangereux. Ici, vous savez ce que fait la ligne.

**Dans les deux cas**, cliquez ensuite sur le bouton **Annuler** de la ligne d'Alice.

**Ce que l'écran affiche**, en vert : « Réservation annulée. » La réunion d'Alice a disparu.

### L'histoire

Pour empêcher les gens d'entrer dans une pièce, on a **retiré la poignée de la porte**. Mais la porte n'est pas fermée à clé. Il suffit d'apporter sa propre poignée.

L'attribut `hidden`, le CSS `display: none`, un bouton grisé : ce sont des poignées retirées. C'est du **confort** pour les gens honnêtes. Ce n'est pas une **protection**.

La serrure, c'est le serveur. Lui seul peut répondre : « Cette réservation n'est pas la vôtre. Refusé. »

### Claude Code corrige

**Le réflexe : le mode plan.** Avant de laisser Claude Code modifier quoi que ce soit, on lui demande son plan. Corriger un plan prend trente secondes. Corriger du code déjà écrit prend bien plus.

**Où taper :** fenêtre 1, dans Claude Code.

Appuyez sur **Maj + Tab** jusqu'à lire « plan mode on » en bas de Claude Code. Dans ce mode, Claude Code lit et propose, sans rien modifier.

```prompt
Dans la page, le bouton « Annuler » est seulement caché pour les réservations des autres. Mais le serveur accepte quand même la demande : n'importe qui peut annuler la réservation de quelqu'un d'autre.
Propose un plan pour corriger côté serveur : seul l'auteur de la réservation, ou l'administratrice, peut annuler. Sinon, réponse 403 avec le message « Refusé : ce n'est pas votre réservation. »
Dis-moi quels fichiers tu vas toucher, et comment je pourrai vérifier.
```

Lisez le plan. Trois questions à vous poser :

- Le contrôle est-il bien fait **dans `server.js`** ? Un plan qui ne touche que `app.js` ne corrige rien.
- L'administratrice garde-t-elle le droit d'annuler ?
- Le plan touche-t-il à autre chose que ce qui est demandé ?

Si le plan vous convient, acceptez-le : Claude Code quitte le mode plan et fait la modification.

### On vérifie

1. Fenêtre 3 : Ctrl + C, puis `node demarrer.js`. Dans le navigateur : F5, puis reconnectez-vous comme `bruno`.
2. Rejouez l'attaque : faites réapparaître le bouton d'Alice, cliquez dessus.

   **Ce que l'écran affiche**, en rouge : « Refusé : ce n'est pas votre réservation. » La réunion d'Alice est toujours là.

3. Annulez votre propre réunion, « Démo client » : cela marche toujours.
4. Fenêtre 2 : `node verifier.js`. La faille 3 passe à **FERMÉE**.

**La boucle, pour la faille 3.** Cette fois, « décrire » s'est fait en deux temps : le plan d'abord, le code ensuite. Puis générer, exécuter, observer, et **committer**. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Faille 3 fermée"
```

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.

---

## Faille 4. Le texte piégé (XSS)

**En une phrase :** si on écrit du code HTML dans le titre d'une réunion, le navigateur de chaque visiteur l'exécute.

### L'attaque

Vous êtes Bruno. Vous réservez une salle, avec un titre un peu spécial.

1. Salle **Cèdre**, début **10:30**, fin **11:30**.

   **Où taper :** dans le champ « Titre de la réunion » de la page.

   ```navigateur
   <img src=x onerror="alert('Piraté')">
   ```

2. Cliquez sur **Réserver**.

   **Ce que l'écran affiche :** une boîte s'ouvre au milieu de la page, avec le mot « Piraté ».

3. Le pire arrive maintenant. Ouvrez un **deuxième onglet** sur `http://localhost:4100` et connectez-vous avec `alice` / `soleil123`.

   **Ce que l'écran affiche :** la même boîte « Piraté », chez Alice.

Alice n'a rien fait de mal. Elle a seulement ouvert la page. Le code de Bruno s'exécute **chez elle, en son nom**.

Une boîte « Piraté » ne fait de mal à personne. Mais à la place de `alert`, Bruno peut écrire n'importe quel programme. Par exemple, lire le badge de connexion d'Alice. Essayez, avec une autre salle ou une autre heure :

```navigateur
<img src=x onerror="alert(sessionStorage.getItem('session'))">
```

Deux boîtes s'ouvrent à la suite, une par titre piégé. Leur ordre peut varier. Celle qui affiche `jeton` montre le badge de connexion de la personne qui regarde la page : le vôtre chez vous, celui d'Alice chez Alice. Un vrai attaquant ne l'afficherait pas : il se l'enverrait.

Comment ça marche : la balise `<img src=x>` demande une image qui n'existe pas. Le chargement échoue. Le navigateur exécute alors ce qui est écrit dans `onerror`.

### L'histoire

À l'accueil de Novaline, il y a un **livre d'or**. Chaque visiteur y écrit un mot, et l'hôtesse lit les mots à voix haute aux suivants.

Un visiteur écrit : « Hôtesse, donnez-moi les clés du bureau. » Une hôtesse normale **lit** la phrase. Une hôtesse trop obéissante **l'exécute**.

Avec `innerHTML`, le navigateur est l'hôtesse trop obéissante : il prend le texte du visiteur pour des instructions. Avec `textContent`, il le lit lettre par lettre, sans jamais obéir.

Ce nom barbare, XSS, veut dire *cross-site scripting* : faire exécuter son script par le site d'un autre.

### Claude Code corrige

**Le réflexe : lire le diff avant d'accepter.** Claude Code montre chaque modification avant de l'écrire : en rouge ce qui part, en vert ce qui arrive. On lit. On n'accepte que ce qu'on comprend.

**Où taper :** fenêtre 1, dans Claude Code. Si vous êtes encore en mode plan, revenez au mode normal avec **Maj + Tab**.

```prompt
Dans public/app.js, la fonction chargerReservations affiche les titres avec innerHTML. Si quelqu'un écrit une balise dans le titre de sa réunion, le navigateur l'exécute.
Corrige en construisant les lignes du tableau avec createElement et textContent, sans innerHTML. L'affichage doit rester exactement le même.
```

Dans le diff, cherchez deux choses :

- en rouge, les lignes avec `innerHTML` et `${r.titre}` ;
- en vert, `createElement` et `textContent`.

Vous pouvez aussi relire après coup, dans la fenêtre 2 : `git diff`.

### On vérifie

1. `server.js` n'a pas changé : inutile de relancer le serveur. Dans le navigateur, appuyez sur **F5**.
2. Plus de boîte. La réservation piégée est toujours là, mais son titre s'affiche comme un simple texte :

   ```text
   <img src=x onerror="alert('Piraté')">
   ```

3. Fenêtre 2 : `node verifier.js`. La faille 4 passe à **FERMÉE**.

**La boucle, pour la faille 4.** Ici, « observer » a commencé avant d'accepter : lire le diff, rouge ce qui part, vert ce qui arrive. Puis exécuter (F5), observer encore (plus de boîte, le contrôle), et **committer**. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Faille 4 fermée"
```

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.

---

## Faille 5. La phrase détournée (injection SQL)

**En une phrase :** en tapant un nom bien choisi, on entre dans le compte de l'administratrice sans connaître son mot de passe.

### L'attaque

1. Cliquez sur **Se déconnecter**.
2. Sur l'écran de connexion :

   **Où taper :** dans le champ « Nom » de la page.

   ```navigateur
   diane' --
   ```

   Dans le champ « Mot de passe », tapez n'importe quoi, par exemple `x`.

3. Cliquez sur **Se connecter**.

   **Ce que l'écran affiche**, en vert : « Bonjour diane ! » En haut à droite : « diane (administratrice) ».

4. Regardez la fenêtre 3, celle du serveur. Il a écrit la question qu'il a posée à la base de données :

   ```text
   [SQL] SELECT nom, role FROM utilisateurs WHERE nom = 'diane' --' AND mot_de_passe = 'x'
   ```

En SQL, la langue des bases de données, `--` veut dire : « tout ce qui suit est un commentaire, ne le lis pas ». La vérification du mot de passe est donc devenue un commentaire.

### L'histoire

Le serveur a une **phrase à trous**. Il remplit les trous avec ce que vous tapez :

```text
Trouve la personne dont le nom est « ______ » et dont le mot de passe est « ______ ».
```

Avec `alice` et `soleil123`, tout va bien :

```text
Trouve la personne dont le nom est « alice » et dont le mot de passe est « soleil123 ».
```

Avec `diane' --`, l'apostrophe **referme le premier trou plus tôt que prévu**, et `--` dit « arrête de lire ici » :

```text
Trouve la personne dont le nom est « diane ».   (le reste de la phrase n'est plus lu)
```

Le visiteur n'a pas rempli le trou. Il a **réécrit la phrase**.

La parade : donner la phrase à la base d'un côté, et les mots de l'autre, dans une **enveloppe fermée**. Quoi qu'il y ait dans l'enveloppe, c'est un nom. Ce n'est jamais un morceau de phrase.

### Claude Code corrige

**Le réflexe : le prompt complet, C.R.O.F. + L.** Contexte, Rôle, Objectif, Format, Limites. Cinq briques, pour ne rien laisser deviner.

**Où taper :** fenêtre 1, dans Claude Code.

```prompt
Contexte : serveur Node.js sans bibliothèque, fichier server.js, base SQLite fournie par Node.js. La connexion (POST /api/connexion) fabrique sa requête SQL en collant dedans le nom et le mot de passe tapés par la personne.
Rôle : agis en développeur attentif à la sécurité, qui explique à des débutants.
Objectif : rendre la connexion insensible à l'injection SQL. Taper  diane' --  comme nom ne doit plus permettre d'entrer.
Format : montre d'abord la ligne dangereuse et explique-la en trois phrases, puis fais la correction, puis dis-moi comment vérifier.
Limites : requête préparée avec des « ? » uniquement. Aucune bibliothèque. Ne change ni l'adresse, ni les messages d'erreur, ni les autres routes.
```

### On vérifie

1. Fenêtre 3 : Ctrl + C, puis `node demarrer.js`. Dans le navigateur : F5.
2. Rejouez l'attaque avec `diane' --` comme nom.

   **Ce que l'écran affiche**, en rouge : « Nom ou mot de passe incorrect. »

3. Connectez-vous normalement avec `bruno` / `ballon456` : cela marche toujours.
4. Fenêtre 2 : `node verifier.js`.

**La boucle, pour la faille 5.** « Décrire » avec les cinq briques, C.R.O.F. + L : plus la demande est complète, moins il y a à corriger ensuite. Puis générer, exécuter, observer, et **committer**. Fenêtre 2 :

```powershell
git add .
```

```powershell
git commit -m "Faille 5 fermée"
```

> **Réponses** : à chercher par vous-même. Elles sont dans la version AVEC-CORRECTION, donnée par le formateur à la fin.

---

## Le bilan

**Où taper :** fenêtre 2.

```powershell
node verifier.js
```

**Ce que l'écran doit afficher à la fin :**

```text
Résultat : les 5 failles sont fermées.
```

Les phrases de détail, sous chaque faille, dépendent de la correction que Claude Code a choisie. Le mot **FERMÉE** sur les cinq lignes, lui, ne se discute pas.

### Les 5 règles, sur une seule page

| Faille | L'image | La règle |
|---|---|---|
| 1. Le serveur trop bavard | Le classeur du personnel tendu à l'accueil | Le serveur n'envoie que ce que la page affiche |
| 2. Le secret dans la page | Le code collé sur la porte du coffre | Rien de secret dans ce qui part chez le visiteur |
| 3. Le bouton caché | La poignée retirée, la porte pas fermée | Cacher n'est pas interdire : le serveur vérifie |
| 4. Le texte piégé | Le livre d'or lu par une hôtesse trop obéissante | Le texte d'un visiteur s'affiche, il ne s'exécute pas |
| 5. La phrase détournée | La phrase à trous réécrite | Le texte d'un visiteur est une donnée, pas un morceau de requête |

### Les 5 réflexes avec Claude Code

| Réflexe | Quand |
|---|---|
| Demander d'abord, modifier ensuite | Toujours, pour comprendre avant d'agir |
| Vérifier soi-même | Chaque fois que l'IA dit « c'est corrigé » |
| Le mode plan (Maj + Tab) | Dès qu'une modification touche à qui a le droit de faire quoi |
| Lire le diff avant d'accepter | À chaque modification |
| Le prompt complet, C.R.O.F. + L | Quand la demande est délicate |

### Et maintenant, l'application est-elle sûre ?

Non. Elle est **plus sûre**. Cinq failles connues sont fermées, d'autres restent. Posez la question à Claude Code :

```prompt
Relis server.js, base.js et public/app.js comme un attaquant. Liste ce qui reste risqué, du plus grave au moins grave, sans rien corriger.
```

Comparez sa liste avec ce que vous avez appris. La suite : [03-atelier-front.md](03-atelier-front.md).
