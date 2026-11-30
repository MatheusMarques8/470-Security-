// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication
const crypto = require('crypto'); //for the RSA keypair

const PORT = 3000;

// RSA keypair
const { publicKey: PUBLIC_KEY, privateKey: PRIVATE_KEY } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

const ALGS = ['RS256'];

// pulls token out of "Authorization: Bearer <token>"
function getToken(req) {
    const h = req.headers.authorization || '';
    return h.startsWith('Bearer ') ? h.slice(7) : null;
}

//GET, POST, error handling
const server = http.createServer((req, res) => {
    res.on('finish', () => console.log(req.method, req.url, res.statusCode)); // log all status codes

    // Handle GET request for login page
    if (req.method === 'GET' && (req.url === '/' || req.url === '/login')) {
        res.writeHead(200, { 'Content-Type': 'text/html' }); // res header
        return res.end(fs.readFileSync(__dirname + '/login/index.html')); // "no more data"
    }

    // Handle POST request for login
    if (req.method === 'POST' && (req.url === '/' || req.url === '/login')) {
        let body = ''; //template
        req.on('data', c => body += c); //event listener; appends data to body var

        return req.on('end', () => {
            let creds;

            try { creds = JSON.parse(body); }
            catch { res.writeHead(400); return res.end('Bad JSON'); }

            if (creds.username === 'admin' && creds.password === 'password123') {
                const token = jwt.sign({ user: creds.username, role: 'user' }, PRIVATE_KEY, { algorithm: 'RS256', expiresIn: '1h' });
                res.writeHead(200, { 'Content-Type': 'application/json' }); //successful login, return token
                return res.end(JSON.stringify({ token })); //return token as json
            }

            res.writeHead(401, { 'Content-Type': 'text/plain' }); //else, unauthorized
            res.end('Invalid credentials'); //return invalid credentials

        });

    };

    // serve the public key so clients can verify RS256 tokens (it's public)
    if (req.method === 'GET' && req.url === '/public-key') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        return res.end(PUBLIC_KEY);
    }

    // FIX 1: no algorithm confusion — verify with the public key, pinned to RS256.
    // An HS256 token forged from the public key is rejected (HS256 not allowed).
    if (req.method === 'GET' && req.url === '/account') {
        try {
            const p = jwt.verify(getToken(req), PUBLIC_KEY, { algorithms: ALGS });
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ message: `Account data for ${p.user}`, role: p.role }));
        } catch { res.writeHead(401); return res.end('Invalid token'); }
    }

    // FIX 2: "alg: none" is rejected because only RS256 is allowed.
    if (req.method === 'GET' && req.url === '/admin') {
        try {
            const p = jwt.verify(getToken(req), PUBLIC_KEY, { algorithms: ALGS });
            if (p.role !== 'admin') {
                res.writeHead(403);
                return res.end('Admins only');
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ secret: 'top-secret admin panel' }));
        } catch {
            res.writeHead(401); return res.end('Invalid token');
        }
    }

    // FIX 3: verify the signature instead of blindly decoding — a tampered payload fails.
    if (req.method === 'GET' && req.url === '/profile') {
        try {
            const p = jwt.verify(getToken(req), PUBLIC_KEY, { algorithms: ALGS });
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ user: p.user, role: p.role }));
        } catch { res.writeHead(401); return res.end('Invalid token'); }
    }

    //handles 404 errors
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Page not found');
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
