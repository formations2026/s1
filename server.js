// server.js — le serveur de MeetRoom (Novaline).
//
// Lancement : node demarrer.js     puis ouvrir http://localhost:4100
// Aucune bibliothèque à installer : tout vient de Node.js.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { creerBase, aujourdhui } = require('./base');

const PORT = process.env.PORT || 4100;
const DOSSIER_PAGE = path.join(__dirname, 'public');

// Code demandé pour vider une journée (zone administrateur).
const CODE_ADMIN = 'NOVALINE-ADMIN-2026';

const db = creerBase();

// Les personnes connectées. À la connexion, le serveur donne un « jeton » (un badge)
// et retient à qui il appartient :  jeton -> { nom, role }
const sessions = new Map();


// ───────────── Petits outils ─────────────

// Envoie une réponse au navigateur (au format JSON).
function repondre(res, statut, objet) {
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(objet));
}

// Lit ce que le navigateur a envoyé (le contenu d'un formulaire, au format JSON).
function lireCorps(req) {
  return new Promise((resolve) => {
    let texte = '';
    req.on('data', (morceau) => { texte += morceau; });
    req.on('end', () => {
      try { resolve(JSON.parse(texte || '{}')); } catch { resolve({}); }
    });
  });
}

// Retrouve la personne connectée grâce au jeton envoyé par le navigateur.
function quiEstLa(req) {
  const entete = req.headers['authorization'] || '';
  const jeton = entete.replace('Bearer ', '');
  return sessions.get(jeton) || null;
}

// Envoie un fichier de la page (index.html, style.css, app.js…).
function envoyerFichier(res, chemin) {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const fichier = path.join(DOSSIER_PAGE, chemin === '/' ? 'index.html' : chemin);
  if (!fichier.startsWith(DOSSIER_PAGE + path.sep) || !fs.existsSync(fichier) || !fs.statSync(fichier).isFile()) {
    return repondre(res, 404, { erreur: 'Page introuvable.' });
  }
  res.writeHead(200, { 'Content-Type': (types[path.extname(fichier)] || 'text/plain') + '; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(fichier));
}


// ───────────── Le serveur : une demande arrive, on répond ─────────────

async function traiter(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const chemin = url.pathname;

  try {

    // ── Se connecter ──
    if (req.method === 'POST' && chemin === '/api/connexion') {
      const { nom, mot_de_passe } = await lireCorps(req);
      const requete = `SELECT nom, role FROM utilisateurs WHERE nom = '${nom}' AND mot_de_passe = '${mot_de_passe}'`;
      console.log('[SQL]', requete);
      const personne = db.prepare(requete).get();
      if (!personne) return repondre(res, 401, { erreur: 'Nom ou mot de passe incorrect.' });

      const jeton = crypto.randomUUID();
      sessions.set(jeton, { nom: personne.nom, role: personne.role });
      return repondre(res, 200, { jeton, nom: personne.nom, role: personne.role });
    }

    // ── Se déconnecter ──
    if (req.method === 'POST' && chemin === '/api/deconnexion') {
      sessions.delete((req.headers['authorization'] || '').replace('Bearer ', ''));
      return repondre(res, 200, { message: 'À bientôt.' });
    }

    // ── La liste des salles ──
    if (req.method === 'GET' && chemin === '/api/salles') {
      if (!quiEstLa(req)) return repondre(res, 401, { erreur: 'Connectez-vous d\'abord.' });
      return repondre(res, 200, db.prepare('SELECT id, nom, capacite FROM salles ORDER BY nom').all());
    }

    // ── L'équipe (pour afficher les prénoms dans la page) ──
    if (req.method === 'GET' && chemin === '/api/utilisateurs') {
      return repondre(res, 200, db.prepare('SELECT * FROM utilisateurs ORDER BY nom').all());
    }

    // ── Les réservations d'une journée ──
    if (req.method === 'GET' && chemin === '/api/reservations') {
      if (!quiEstLa(req)) return repondre(res, 401, { erreur: 'Connectez-vous d\'abord.' });
      const jour = url.searchParams.get('jour') || aujourdhui();
      const liste = db.prepare(`
        SELECT r.id, s.nom AS salle, r.auteur, r.titre, r.jour, r.debut, r.fin
        FROM reservations r JOIN salles s ON s.id = r.salle_id
        WHERE r.jour = ?
        ORDER BY r.debut, s.nom`).all(jour);
      return repondre(res, 200, liste);
    }

    // ── Réserver une salle ──
    if (req.method === 'POST' && chemin === '/api/reservations') {
      const moi = quiEstLa(req);
      if (!moi) return repondre(res, 401, { erreur: 'Connectez-vous d\'abord.' });

      const { salle_id, titre, jour, debut, fin } = await lireCorps(req);
      const formatJour = /^\d{4}-\d{2}-\d{2}$/;
      const formatHeure = /^\d{2}:\d{2}$/;
      if (!salle_id || !titre || !formatJour.test(jour) || !formatHeure.test(debut) || !formatHeure.test(fin)) {
        return repondre(res, 400, { erreur: 'Tous les champs sont obligatoires.' });
      }
      if (String(titre).length > 200) return repondre(res, 400, { erreur: 'Titre trop long.' });
      if (fin <= debut) return repondre(res, 400, { erreur: 'L\'heure de fin doit être après l\'heure de début.' });

      const salle = db.prepare('SELECT nom FROM salles WHERE id = ?').get(salle_id);
      if (!salle) return repondre(res, 404, { erreur: 'Salle inconnue.' });

      // Règle métier : dans une même salle, deux réservations ne se chevauchent pas.
      // (10 h–11 h puis 11 h–12 h : accepté.  10 h–11 h puis 10 h 30–11 h 30 : refusé.)
      const conflit = db.prepare(`
        SELECT auteur, debut, fin FROM reservations
        WHERE salle_id = ? AND jour = ? AND debut < ? AND fin > ?`).get(salle_id, jour, fin, debut);
      if (conflit) {
        return repondre(res, 409, { erreur: `Salle ${salle.nom} déjà prise de ${conflit.debut} à ${conflit.fin} par ${conflit.auteur}.` });
      }

      const resultat = db.prepare(
        'INSERT INTO reservations (salle_id, auteur, titre, jour, debut, fin) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(salle_id, moi.nom, String(titre), jour, debut, fin);
      return repondre(res, 201, { id: Number(resultat.lastInsertRowid), message: 'Réservation enregistrée.' });
    }

    // ── Annuler une réservation ──
    if (req.method === 'DELETE' && chemin.startsWith('/api/reservations/')) {
      const moi = quiEstLa(req);
      if (!moi) return repondre(res, 401, { erreur: 'Connectez-vous d\'abord.' });

      const id = Number(chemin.split('/').pop());
      const resultat = db.prepare('DELETE FROM reservations WHERE id = ?').run(id);
      if (resultat.changes === 0) return repondre(res, 404, { erreur: 'Réservation introuvable.' });
      return repondre(res, 200, { message: 'Réservation annulée.' });
    }

    // ── Vider une journée entière (zone administrateur) ──
    if (req.method === 'DELETE' && chemin === '/api/reservations') {
      if (req.headers['x-code-admin'] !== CODE_ADMIN) {
        return repondre(res, 403, { erreur: 'Code administrateur incorrect.' });
      }
      const jour = url.searchParams.get('jour') || aujourdhui();
      const resultat = db.prepare('DELETE FROM reservations WHERE jour = ?').run(jour);
      return repondre(res, 200, { message: `${resultat.changes} réservation(s) effacée(s).` });
    }

    // ── Tout le reste : les fichiers de la page ──
    if (req.method === 'GET' && !chemin.startsWith('/api/')) return envoyerFichier(res, chemin);

    return repondre(res, 404, { erreur: 'Adresse inconnue.' });

  } catch (erreur) {
    console.log('[ERREUR]', erreur.message);
    return repondre(res, 500, { erreur: 'Erreur du serveur.' });
  }
}

const serveur = http.createServer(traiter);

serveur.on('error', (erreur) => {
  if (erreur.code === 'EADDRINUSE') {
    console.log(`Le port ${PORT} est déjà utilisé : MeetRoom tourne sans doute déjà dans une autre fenêtre.`);
    console.log('Fermez-la avec Ctrl + C, puis relancez.');
  } else {
    console.log('[ERREUR]', erreur.message);
  }
  process.exit(1);
});

// Le serveur ne répond qu'à cet ordinateur (« localhost »), pas au reste du réseau.
// « localhost » a deux écritures, 127.0.0.1 et ::1 : on écoute les deux.
http.createServer(traiter).on('error', () => {}).listen(PORT, '::1');
serveur.listen(PORT, '127.0.0.1', () => {
  console.log('');
  console.log(`MeetRoom est lancé : http://localhost:${PORT}`);
  console.log('Comptes d\'essai : alice / soleil123   et   bruno / ballon456');
  console.log('Pour arrêter : Ctrl + C   (au prochain lancement, les données repartent de zéro)');
  console.log('');
});
