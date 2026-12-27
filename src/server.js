const http = require('http');
const env = require('./config/env');
const { app, initDb } = require('./app');
const websocket = require('./websockets/socket');

async function start() {
  await initDb();

  const server = http.createServer(app);
  websocket.init(server);

  server.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
