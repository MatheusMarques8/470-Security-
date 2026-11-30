// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication

const PORT = 3000;
const SECRET = process.env.SECRET || 'mysecretkey';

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
                const token = jwt.sign({ user: creds.username, role: 'user' }, SECRET, { expiresIn: '1h' });
                res.writeHead(200, { 'Content-Type': 'application/json' }); //successful login, return token
                return res.end(JSON.stringify({ token })); //return token as json
            }

            res.writeHead(401, { 'Content-Type': 'text/plain' }); //else, unauthorized
            res.end('Invalid credentials'); //return invalid credentials

        });

    };

    // vulnerability 1: weak password
    if (req.method === 'GET' && req.url === '/account') {
        try {
            const p = jwt.verify(getToken(req), SECRET);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ message: `Account data for ${p.user}`, role: p.role }));
        } catch { res.writeHead(401); return res.end('Invalid token'); }
    }

    // vulnerability 2: "alg: none"
    if (req.method === 'GET' && req.url === '/admin') {
        try {
            const token = getToken(req) || '';
            const header = JSON.parse(Buffer.from(token.split('.')[0], 'base64url'));
            const key = header.alg === 'none' ? '' : SECRET; // BUG: never trust the client's alg

            const p = jwt.verify(token, key, { algorithms: [header.alg] })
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

    // vulnerability 3: no signature verification
    if (req.method === 'GET' && req.url === '/profile') {
        const p = jwt.decode(getToken(req)); // decoding returns without verifying
        if (!p) { res.writeHead(401); 
            return res.end('No token'); 
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ user: p.user, role: p.role }));
    }

    //handles 404 errors
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Page not found');
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});