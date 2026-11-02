// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication

const PORT = 3000;
const SECRET = process.env.SECRET || 'mysecretkey'; //secret key for
const server = http.createServer((req, res) => {

  //reads the index.html file and sends it as a response to the client
  //should return status code based on successful login or not
  if (req.method == 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html' }); //res head
    return fs.createReadStream(__dirname + '/login/index.html').pipe(res); //read index.html and pipe to res
  }
  
  if (req.method === 'POST' && req.url === '/login') {
    
    let body = ''; //
    req.on('data', c => body += c); //event listener; appends data to body var
    
    return req.on('end', () => {
      let creds;
      try { creds = JSON.parse(body); } catch { res.writeHead(400); return res.end('Bad JSON'); }
      if (creds.username === 'admin' && creds.password === 'password123') {
        const token = jwt.sign({ user: creds.username }, SECRET, { expiresIn: '1h' });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ token }));
      }
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Invalid credentials');
    });

  };


  //handles 404 errors
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Page not found');
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});