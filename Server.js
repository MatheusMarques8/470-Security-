// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication

const PORT = 3000;
const SECRET = process.env.SECRET || 'mysecretkey'; //secret key

REQ_URL = (req.url === '/' || req.url === '/login') ? true : false; //check if url is / or /login
POST = (req.method === 'POST') ? true : false; //check if method is POST
GET = (req.method === 'GET') ? true : false; //check if method is GET

const server = http.createServer((req, res) => {

  // Handle GET request for login page
  if (GET && REQ_URL) {
    res.writeHead(200, { 'Content-Type': 'text/html' }); //res head
    res.end(fs.readFileSync(__dirname + '/login/index.html'));
  }
  
  // Handle POST request for login
  if (POST && REQ_URL) {
    let body = ''; //
    req.on('data', c => body += c); //event listener; appends data to body var
    
    return req.on('end', () => {
      let creds;

      try { creds = JSON.parse(body); } 
      catch { res.writeHead(400); return res.end('Bad JSON'); }

      if (creds.username === 'admin' && creds.password === 'password123') {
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