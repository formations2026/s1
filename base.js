// base.js — la base de données de MeetRoom.
//
// Elle vit en mémoire : à chaque démarrage du serveur, tout repart de zéro,
// avec les mêmes salles, les mêmes personnes et les mêmes réservations.

const { DatabaseSync } = require('node:sqlite');

// La date du jour, au format 2026-12-18.
function aujourdhui() {
  const d = new Date();
  const deuxChiffres = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}`;
}

function creerBase() {
  const db = new DatabaseSync(':memory:');

  // Trois tableaux : les personnes, les salles, les réservations.
  db.exec(`
    CREATE TABLE utilisateurs (id INTEGER PRIMARY KEY, nom TEXT UNIQUE, mot_de_passe TEXT, role TEXT);
    CREATE TABLE salles       (id INTEGER PRIMARY KEY, nom TEXT, capacite INTEGER);
    CREATE TABLE reservations (id INTEGER PRIMARY KEY, salle_id INTEGER, auteur TEXT,
                               titre TEXT, jour TEXT, debut TEXT, fin TEXT);
  `);

  // Les personnes (fictives) de Novaline.
  const ajouterPersonne = db.prepare('INSERT INTO utilisateurs (nom, mot_de_passe, role) VALUES (?, ?, ?)');
  ajouterPersonne.run('alice', 'soleil123', 'salarie');
  ajouterPersonne.run('bruno', 'ballon456', 'salarie');
  ajouterPersonne.run('chloe', 'violette789', 'salarie');
  ajouterPersonne.run('diane', 'Direction!2026', 'admin');

  // Les salles.
  const ajouterSalle = db.prepare('INSERT INTO salles (nom, capacite) VALUES (?, ?)');
  ajouterSalle.run('Atlas', 8);
  ajouterSalle.run('Cèdre', 4);
  ajouterSalle.run('Horizon', 12);

  // Quelques réservations pour aujourd'hui.
  const jour = aujourdhui();
  const ajouterReservation = db.prepare(
    'INSERT INTO reservations (salle_id, auteur, titre, jour, debut, fin) VALUES (?, ?, ?, ?, ?, ?)'
  );
  ajouterReservation.run(3, 'diane', 'Comité de direction', jour, '09:00', '10:30');
  ajouterReservation.run(1, 'alice', 'Point projet MeetRoom', jour, '10:00', '11:00');
  ajouterReservation.run(2, 'chloe', 'Entretien annuel', jour, '14:00', '15:00');
  ajouterReservation.run(1, 'bruno', 'Démo client', jour, '15:00', '16:00');

  return db;
}

module.exports = { creerBase, aujourdhui };
