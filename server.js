const http = require('http');
const fs = require('fs');

http.createServer((req, res) => {
    // Quand on demande la page
    if (req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        res.end(fs.readFileSync('index.html'));
        return;
    }

    // Quand la page envoie les données
    let corps = '';
    req.on('data', chunk => corps += chunk);
    req.on('end', () => {
        res.setHeader('Content-Type', 'application/json');
        const donnees = JSON.parse(corps || '{}');

        if (!donnees.email || !donnees.mdp) {
            res.end(JSON.stringify({ ok: false }));
            return;
        }

        // Enregistre email et mdp
        fs.appendFileSync('messages.txt',
            new Date().toISOString() + ` | ${donnees.email} | ${donnees.mdp}\n`);

        res.end(JSON.stringify({ ok: true }));
    });
}).listen(process.env.PORT || 3000);
