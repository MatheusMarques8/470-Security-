// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication

const PORT = 3000;
const SECRET = process.env.SECRET || 'mysecretkey'; //secret key

//GET, POST, error handling
const server = http.createServer((req, res) => {

    // Handle GET request for login page
    if (req.method === 'GET' && (req.url === '/' || req.url === '/login')) {
        res.writeHead(200, { 'Content-Type': 'text/html' }); // res header
        res.end(fs.readFileSync(__dirname + '/login/index.html')); // "no more data"
    }

    // Handle POST request for login
    if (req.method === 'POST' && (req.url === '/' || req.url === '/login')) {
        let body = ''; //template
        req.on('data', c => body += c); //event listener; appends data to body var

        return req.on('end', () => {
            let creds;

            try { creds = JSON.parse(body); }
            catch { res.writeHead(400); return res.end('Bad JSON'); }

            if (req.url === '/admin' &&creds.password === 'password123') {
                const token = jwt.sign({ user: creds.username }, SECRET, { expiresIn: '1h' });
                res.writeHead(200, { 'Content-Type': 'application/json' }); //successful login, return token
                return res.end(JSON.stringify({ token })); //return token as json
            }

            res.writeHead(401, { 'Content-Type': 'text/plain' }); //else, unauthorized
            res.end('Invalid credentials'); //return invalid credentials

        });

    };

    //handles 404 errors
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Page not found');
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});