// Minimal SSE server, no dependencies. Run: node sse-server/server.js
const http = require('http');

http.createServer((req, res) => {
  if (req.url !== '/events') { res.writeHead(404); return res.end(); }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',   // required for SSE
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',    // Angular dev server runs on :4200
  });

  let id = 0;
  const timer = setInterval(() => {
    const payload = { id: ++id, time: new Date().toLocaleTimeString(), value: Math.round(Math.random() * 100) };
    res.write(`id: ${id}\ndata: ${JSON.stringify(payload)}\n\n`); // blank line ends one event
  }, 1000);

  req.on('close', () => clearInterval(timer));
}).listen(3000, () => console.log('SSE server on http://localhost:3000/events'));
