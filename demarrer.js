// demarrer.js — lance MeetRoom.        Commande : node demarrer.js
//
// Fichier purement technique : il n'y a rien à apprendre dedans.
// Il vérifie la version de Node.js, vérifie que le port est libre, puis lance server.js.
// (La base de données SQLite est fournie avec Node.js depuis la version 22.5.
//  Sur certaines versions il faut l'activer avec une option : ce fichier s'en occupe.)

const { spawnSync } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

// ── 1. La version de Node.js ──
const [majeure, mineure] = process.versions.node.split('.').map(Number);

if (majeure < 22 || (majeure === 22 && mineure < 5)) {
  console.log('');
  console.log('MeetRoom a besoin de Node.js 22.5 ou plus récent.');
  console.log('Votre version : ' + process.versions.node);
  console.log('Installez la version « LTS » depuis https://nodejs.org puis relancez : node demarrer.js');
  process.exit(1);
}

const options = ['--disable-warning=ExperimentalWarning'];
const optionNecessaire = (majeure === 22 && mineure < 13) || (majeure === 23 && mineure < 4);
if (optionNecessaire) options.push('--experimental-sqlite');

// ── 2. Le port ──
const PORT_HABITUEL = 4100;
const port = Number(process.env.PORT) || PORT_HABITUEL;

// Quelqu'un répond-il déjà à cette adresse ?
function dejaPris(adresse) {
  return new Promise((resolve) => {
    const essai = net.connect({ port, host: adresse });
    essai.setTimeout(400);
    essai.on('connect', () => { essai.destroy(); resolve(true); });
    essai.on('timeout', () => { essai.destroy(); resolve(false); });
    essai.on('error', () => resolve(false));
  });
}

// ── 3. Le lancement ──
(async () => {
  if ((await dejaPris('127.0.0.1')) || (await dejaPris('::1'))) {
    console.log('');
    console.log(`Le port ${port} est déjà utilisé : MeetRoom tourne déjà dans une autre fenêtre, ou un autre programme l'occupe.`);
    console.log('Fermez-le avec Ctrl + C, ou choisissez un autre port. Dans PowerShell :');
    console.log('    $env:PORT = 4300; node demarrer.js');
    console.log('');
    process.exit(1);
  }

  const resultat = spawnSync(process.execPath, [...options, path.join(__dirname, 'server.js')], {
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port) },
  });
  process.exit(resultat.status ?? 0);
})();
