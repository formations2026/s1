// app.js — tout ce que fait la page MeetRoom dans le navigateur.

// Code demandé pour vider une journée (zone administrateur).
const CODE_ADMIN = 'NOVALINE-ADMIN-2026';

// La personne connectée : { jeton, nom, role }.
// On la garde tant que l'onglet reste ouvert (même après un rafraîchissement).
let session = JSON.parse(sessionStorage.getItem('session') || 'null');

// Raccourci : el('#titre') trouve l'élément de la page qui a l'identifiant « titre ».
const el = (selecteur) => document.querySelector(selecteur);


// ───────────── Parler au serveur ─────────────

// Envoie une demande au serveur et rend sa réponse.
async function appeler(methode, adresse, corps, entetes = {}) {
  const options = { method: methode, headers: { ...entetes } };
  if (session) options.headers['Authorization'] = 'Bearer ' + session.jeton;
  if (corps) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(corps);
  }

  const reponse = await fetch(adresse, options);
  const donnees = await reponse.json();

  // Le serveur ne nous reconnaît plus (il a été relancé) : retour à la connexion.
  if (reponse.status === 401 && session) {
    oublierSession();
    afficherPage();
    throw new Error('Session terminée : reconnectez-vous.');
  }
  if (!reponse.ok) throw new Error(donnees.erreur || 'Une erreur est survenue.');
  return donnees;
}

// Affiche un message en haut de la page (vert = ok, rouge = erreur).
function dire(texte, genre = 'ok') {
  const zone = el('#message');
  zone.textContent = texte;
  zone.className = 'message ' + genre;
  zone.hidden = false;
}

function oublierSession() {
  session = null;
  sessionStorage.removeItem('session');
}


// ───────────── Afficher ─────────────

// Montre soit l'écran de connexion, soit l'application.
async function afficherPage() {
  const connecte = session !== null;
  el('#ecran-connexion').hidden = connecte;
  el('#ecran-application').hidden = !connecte;
  el('#qui').hidden = !connecte;
  if (!connecte) return;

  el('#qui-nom').textContent = session.nom + (session.role === 'admin' ? ' (administratrice)' : '');
  try {
    await chargerSalles();
    await chargerEquipe();
    await chargerReservations();
  } catch (erreur) {
    dire(erreur.message, 'erreur');
  }
}

async function chargerSalles() {
  const salles = await appeler('GET', '/api/salles');
  const liste = el('#salle');
  liste.replaceChildren();
  for (const salle of salles) {
    const option = document.createElement('option');
    option.value = salle.id;
    option.textContent = `${salle.nom} (${salle.capacite} places)`;
    liste.appendChild(option);
  }
}

async function chargerEquipe() {
  const personnes = await appeler('GET', '/api/utilisateurs');
  const liste = el('#equipe');
  liste.replaceChildren();
  for (const personne of personnes) {
    const ligne = document.createElement('li');
    ligne.textContent = personne.nom + (personne.role === 'admin' ? ' · administratrice' : '');
    liste.appendChild(ligne);
  }
}

async function chargerReservations() {
  const reservations = await appeler('GET', '/api/reservations?jour=' + el('#jour').value);
  const tableau = el('#reservations');
  tableau.innerHTML = '';

  for (const r of reservations) {
    const ligne = document.createElement('tr');
    // Le bouton « Annuler » n'est visible que sur mes propres réservations.
    ligne.innerHTML = `
      <td>${r.salle}</td>
      <td>${r.debut} – ${r.fin}</td>
      <td>${r.titre}</td>
      <td>${r.auteur}</td>
      <td><button type="button" class="annuler discret" data-id="${r.id}" ${r.auteur === session.nom ? '' : 'hidden'}>Annuler</button></td>`;
    tableau.appendChild(ligne);
  }
  el('#aucune').hidden = reservations.length > 0;
}


// ───────────── Réagir aux clics ─────────────

// Se connecter
el('#form-connexion').addEventListener('submit', async (evenement) => {
  evenement.preventDefault();
  try {
    session = await appeler('POST', '/api/connexion', {
      nom: el('#nom').value,
      mot_de_passe: el('#mot-de-passe').value,
    });
    sessionStorage.setItem('session', JSON.stringify(session));
    el('#form-connexion').reset();
    dire('Bonjour ' + session.nom + ' !');
    afficherPage();
  } catch (erreur) {
    dire(erreur.message, 'erreur');
  }
});

// Se déconnecter
el('#deconnexion').addEventListener('click', async () => {
  try { await appeler('POST', '/api/deconnexion'); } catch { /* rien à faire */ }
  oublierSession();
  el('#message').hidden = true;
  afficherPage();
});

// Changer de jour
el('#jour').addEventListener('change', () => {
  chargerReservations().catch((erreur) => dire(erreur.message, 'erreur'));
});

// Réserver
el('#form-reservation').addEventListener('submit', async (evenement) => {
  evenement.preventDefault();
  try {
    await appeler('POST', '/api/reservations', {
      salle_id: Number(el('#salle').value),
      titre: el('#titre').value,
      jour: el('#jour').value,
      debut: el('#debut').value,
      fin: el('#fin').value,
    });
    el('#titre').value = '';
    dire('Réservation enregistrée.');
    await chargerReservations();
  } catch (erreur) {
    dire(erreur.message, 'erreur');
  }
});

// Annuler une réservation (clic sur un bouton « Annuler » du tableau)
el('#reservations').addEventListener('click', async (evenement) => {
  const bouton = evenement.target.closest('.annuler');
  if (!bouton) return;
  try {
    await appeler('DELETE', '/api/reservations/' + bouton.dataset.id);
    dire('Réservation annulée.');
    await chargerReservations();
  } catch (erreur) {
    dire(erreur.message, 'erreur');
  }
});

// Zone administrateur : vider la journée affichée
el('#form-admin').addEventListener('submit', async (evenement) => {
  evenement.preventDefault();
  const code = el('#code-admin').value;
  if (code !== CODE_ADMIN) {
    dire('Code administrateur incorrect.', 'erreur');
    return;
  }
  try {
    const reponse = await appeler('DELETE', '/api/reservations?jour=' + el('#jour').value, null, { 'X-Code-Admin': code });
    el('#code-admin').value = '';
    dire(reponse.message);
    await chargerReservations();
  } catch (erreur) {
    dire(erreur.message, 'erreur');
  }
});


// ───────────── Au chargement de la page ─────────────

// Le champ « Jour » commence à aujourd'hui.
const maintenant = new Date();
const deuxChiffres = (n) => String(n).padStart(2, '0');
el('#jour').value = `${maintenant.getFullYear()}-${deuxChiffres(maintenant.getMonth() + 1)}-${deuxChiffres(maintenant.getDate())}`;

afficherPage();
