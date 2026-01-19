const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const JSONDB = require('./db');

async function main() {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());

  // initialize simple JSON DB
  const file = path.join(__dirname, 'db.json');
  const db = new JSONDB(file);
  await db.read();
  db.data = db.data || { cases: [], work: [], chatbotSessions: [] };
  await db.write();

  // attach db to app locals so routes can access it (same shape as lowdb)
  app.locals.db = db;

  // routes
  app.use('/api/cases', require('./routes/cases'));
  app.use('/api/work', require('./routes/work'));
  app.use('/api/chatbot', require('./routes/chatbot'));
  app.use('/api/filings', require('./routes/filings'));
  // Authentication routes (local fallback for development)
  app.use('/api', require('./routes/auth'));

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`MLS backend listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
