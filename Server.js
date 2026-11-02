// Jacques, Aiden, Matheus
// Requires http module, Node.js built-in module for creating HTTP servers

const http = require('http'); //import http module
const fs = require('fs'); //read and write files
const jwt = require('jsonwebtoken'); //json web token for authentication

const PORT = 3000;
const SECRET = process.env

const server = http.createServer((req, res) => {

  //reads the index.html file and sends it as a response to the client
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' }); //res head
    return fs.createReadStream('index.html').pipe(res); //read index.html and pipe to res
  }

  //handles 404 errors
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Page not found');
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});