const http = require('http');
const fs = require('fs');
const path = require('path');

const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

http.createServer((req, res) => {

  // POST : enregistrer un message
  if (req.method === 'POST') {
    let corps = '';
    req.on('data', chunk => corps += chunk);
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      const donnees = JSON.parse(corps || '{}');

      if (!donnees.caca || !donnees.pipi) {
        res.end(JSON.stringify({ ok: false }));
        return;
      }

      fs.appendFileSync('messages.txt',
        new Date().toISOString() + ` | ${donnees.caca} | ${donnees.pipi}\n`);

      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  // GET : servir les fichiers
  let fichier = decodeURIComponent(req.url.split('?')[0]); // enlève ?params et #
  if (fichier === '/') fichier = '/index.html';
  const chemin = path.join(__dirname, fichier);

  // sécurité : empêche de sortir du dossier
  if (!chemin.startsWith(__dirname)) {
    res.statusCode = 403;
    res.end('Interdit');
    return;
  }

  fs.readFile(chemin, (err, contenu) => {
    if (err) {
      res.statusCode = 404;
      res.end('Page introuvable');
      return;
    }
    const ext = path.extname(chemin);
    res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
    res.end(contenu);
  });

}).listen(process.env.PORT || 3000);
