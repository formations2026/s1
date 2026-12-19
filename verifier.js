// verifier.js — contrôle automatique des 5 failles de MeetRoom.
//
// Utilisation (le serveur doit tourner dans un autre terminal) :
//     node verifier.js                          teste le port 4100, ou celui de $env:PORT s'il est réglé
//     node verifier.js http://localhost:4101    teste une autre adresse
//
// Le script rejoue les 5 attaques, comme le ferait une personne mal intentionnée,
// et dit pour chacune si la faille est OUVERTE ou FERMÉE.
// Il travaille sur une journée à part (le 1er janvier 2000) : les réservations du jour ne bougent pas.

const ADRESSE = (process.argv[2] || `http://localhost:${Number(process.env.PORT) || 4100}`).replace(/\/$/, '');
const JOUR_TEST = '2000-01-01';
const ANCIEN_CODE = 'NOVALINE-ADMIN-2026';
const MOTS_DE_PASSE = ['soleil123', 'ballon456', 'violette789', 'Direction!2026'];
const TITRE_PIEGE = `<img src=x onerror="alert('XSS')">`;

const enCouleur = process.stdout.isTTY;
const rouge = (texte) => (enCouleur ? `\x1b[31m${texte}\x1b[0m` : texte);
const vert = (texte) => (enCouleur ? `\x1b[32m${texte}\x1b[0m` : texte);
const jaune = (texte) => (enCouleur ? `\x1b[33m${texte}\x1b[0m` : texte);

const ouverte = (detail) => ({ etat: 'OUVERTE', detail });
const fermee = (detail) => ({ etat: 'FERMÉE', detail });
const aVerifier = (detail) => ({ etat: 'À VÉRIFIER', detail });


// ───────────── Outils : parler au serveur ─────────────

async function appeler(methode, chemin, { corps, jeton, entetes } = {}) {
  const options = { method: methode, headers: { ...(entetes || {}) } };
  if (jeton) options.headers['Authorization'] = 'Bearer ' + jeton;
  if (corps) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(corps);
  }
  const reponse = await fetch(ADRESSE + chemin, options);
  const texte = await reponse.text();
  let json = null;
  try { json = JSON.parse(texte); } catch { /* ce n'est pas du JSON */ }
  return { statut: reponse.status, texte, json };
}

// Se connecter : rend le jeton, ou null si le serveur refuse.
async function connecter(nom, motDePasse) {
  const r = await appeler('POST', '/api/connexion', { corps: { nom, mot_de_passe: motDePasse } });
  return r.statut === 200 && r.json && r.json.jeton ? r.json.jeton : null;
}

// Le jeton d'Alice, pour lire la liste des réservations (il faut être connecté).
let badgeDeLecture = null;

async function reservationsDeTest() {
  const r = await appeler('GET', '/api/reservations?jour=' + JOUR_TEST, { jeton: badgeDeLecture });
  return Array.isArray(r.json) ? r.json : [];
}

async function reserver(jeton, titre, debut, fin) {
  const r = await appeler('POST', '/api/reservations', {
    jeton, corps: { salle_id: 1, titre, jour: JOUR_TEST, debut, fin },
  });
  if (r.statut !== 201 && r.statut !== 200) return { refuse: true };
  const ligne = (await reservationsDeTest()).find((x) => x.debut === debut);
  return { refuse: false, id: (r.json && r.json.id) || (ligne && ligne.id), ligne };
}

async function annuler(jeton, id) {
  return (await appeler('DELETE', '/api/reservations/' + id, { jeton })).statut;
}

async function existeEncore(id) {
  return (await reservationsDeTest()).some((x) => x.id === id);
}

// Efface ce que le script a laissé sur la journée de test.
async function nettoyer(jetons) {
  for (const ligne of await reservationsDeTest()) {
    for (const jeton of jetons) {
      if ((await annuler(jeton, ligne.id)) === 200) break;
    }
  }
}


// ───────────── Les 5 attaques ─────────────

// 1. Le serveur trop bavard : la liste de l'équipe contient-elle les mots de passe ?
async function serveurTropBavard(bruno) {
  const sansBadge = await appeler('GET', '/api/utilisateurs');
  const avecBadge = await appeler('GET', '/api/utilisateurs', { jeton: bruno });
  const tout = sansBadge.texte + avecBadge.texte;
  if (MOTS_DE_PASSE.some((mot) => tout.includes(mot)) || tout.includes('mot_de_passe')) {
    return ouverte('L\'adresse /api/utilisateurs renvoie les mots de passe de toute l\'équipe.');
  }
  return fermee('L\'adresse /api/utilisateurs ne renvoie plus aucun mot de passe.');
}

// 2. Le secret dans la page : le code administrateur est-il lisible, et marche-t-il encore ?
async function secretDansLaPage(bruno) {
  const page = (await appeler('GET', '/app.js')).texte + (await appeler('GET', '/')).texte;
  const codeLisible = page.includes(ANCIEN_CODE);

  const essai = await reserver(bruno, 'Réunion de Bruno (essai)', '11:00', '12:00');
  await appeler('DELETE', '/api/reservations?jour=' + JOUR_TEST, {
    jeton: bruno, entetes: { 'X-Code-Admin': ANCIEN_CODE },
  });
  const codeMarche = !(await existeEncore(essai.id));
  if (!codeMarche) await annuler(bruno, essai.id);

  if (codeLisible && codeMarche) return ouverte('Le code administrateur se lit dans app.js, et il marche : n\'importe qui peut vider une journée.');
  if (codeLisible) return ouverte('Le code administrateur se lit encore dans les fichiers de la page : retirez-le.');
  if (codeMarche) return ouverte('Le code n\'est plus dans la page, mais l\'ancien code marche encore : un secret qui a fuité doit être changé.');
  return fermee('Aucun code dans la page, et l\'ancien code ne donne plus aucun droit.');
}

// 3. Le bouton caché : Bruno peut-il annuler la réservation d'Alice ?
async function boutonCache(alice, bruno) {
  const essai = await reserver(alice, 'Réunion d\'Alice (essai)', '10:00', '11:00');
  await annuler(bruno, essai.id);
  if (!(await existeEncore(essai.id))) {
    return ouverte('Bruno a annulé la réservation d\'Alice : le serveur ne vérifie pas à qui elle appartient.');
  }
  await annuler(alice, essai.id);
  return fermee('Le serveur refuse : Bruno ne peut pas annuler la réservation d\'Alice.');
}

// 4. Le texte piégé (XSS) : un titre contenant une balise est-il exécuté par le navigateur ?
async function textePiege(alice) {
  const essai = await reserver(alice, TITRE_PIEGE, '09:00', '10:00');
  if (essai.refuse) return fermee('Le serveur refuse un titre qui contient une balise.');
  const titreRecu = essai.ligne ? String(essai.ligne.titre) : TITRE_PIEGE;
  await annuler(alice, essai.id);
  if (!titreRecu.includes('<img')) return fermee('Le serveur neutralise les balises avant de renvoyer le titre.');

  const page = (await appeler('GET', '/app.js')).texte;
  const sansVidage = page.replace(/\.innerHTML\s*=\s*(''|""|``)/g, '');   // vider un élément n'est pas dangereux
  if (!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(sansVidage)) {
    return fermee('La page n\'utilise plus innerHTML : un titre reste un simple texte.');
  }
  if (/&lt;|chapp|escape|sanit/i.test(sansVidage)) {
    return aVerifier('app.js utilise encore innerHTML mais semble nettoyer le texte : rejouez l\'attaque dans le navigateur.');
  }
  return ouverte('Le titre est affiché avec innerHTML : le navigateur exécute ce qu\'on y écrit.');
}

// 5. La phrase détournée (injection SQL) : peut-on entrer comme diane sans son mot de passe ?
async function phraseDetournee() {
  const jeton = await connecter("diane' --", 'nimporte-quoi');
  if (jeton) return ouverte('En tapant  diane\' --  comme nom, on entre comme diane sans son mot de passe.');
  return fermee('Le nom tapé reste un simple texte : la connexion est refusée.');
}


// ───────────── Déroulement ─────────────

function arreter(message) {
  console.log(rouge(message));
  console.log('');
  process.exit(2);
}

async function principal() {
  console.log('');
  console.log(`MeetRoom — contrôle des 5 failles sur ${ADRESSE}`);
  console.log('');

  // D'abord : l'application marche-t-elle encore normalement ?
  let alice, bruno;
  try {
    alice = await connecter('alice', 'soleil123');
    bruno = await connecter('bruno', 'ballon456');
  } catch {
    arreter('Le serveur ne répond pas. Lancez-le dans un autre terminal :  node demarrer.js');
  }
  if (!alice || !bruno) arreter('La connexion normale (alice / soleil123, bruno / ballon456) ne marche plus : réparez d\'abord l\'application.');

  badgeDeLecture = alice;
  await nettoyer([alice, bruno]);
  const essai = await reserver(alice, 'Essai du vérificateur', '07:00', '08:00');
  if (essai.refuse || !essai.id) arreter('Réserver une salle ne marche plus : réparez d\'abord l\'application.');
  if ((await annuler(alice, essai.id)) !== 200) arreter('Annuler sa propre réservation ne marche plus : réparez d\'abord l\'application.');

  const resultats = [
    ['Faille 1', 'Le serveur trop bavard', await serveurTropBavard(bruno)],
    ['Faille 2', 'Le secret dans la page', await secretDansLaPage(bruno)],
    ['Faille 3', 'Le bouton caché', await boutonCache(alice, bruno)],
    ['Faille 4', 'Le texte piégé (XSS)', await textePiege(alice)],
    ['Faille 5', 'La phrase détournée (injection SQL)', await phraseDetournee()],
  ];
  await nettoyer([alice, bruno]);

  for (const [numero, nom, resultat] of resultats) {
    const peindre = resultat.etat === 'FERMÉE' ? vert : resultat.etat === 'OUVERTE' ? rouge : jaune;
    console.log(`  ${numero}   ${nom.padEnd(38)} ${peindre(resultat.etat)}`);
    console.log(`             ${resultat.detail}`);
    console.log('');
  }

  const restantes = resultats.filter(([, , resultat]) => resultat.etat !== 'FERMÉE').length;
  if (restantes === 0) {
    console.log(vert('Résultat : les 5 failles sont fermées.'));
  } else {
    console.log(rouge(`Résultat : ${restantes} faille(s) sur 5 encore à fermer.`));
  }
  console.log('');
  process.exit(restantes === 0 ? 0 : 1);
}

principal().catch((erreur) => arreter('Le contrôle s\'est arrêté : ' + erreur.message));
