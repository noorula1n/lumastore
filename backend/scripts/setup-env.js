const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const target = path.join(__dirname, '..', '.env');
const source = path.join(__dirname, '..', '.env.example');

if (fs.existsSync(target)) {
  console.log('.env already exists. Left it unchanged.');
  process.exit(0);
}

const value = fs
  .readFileSync(source, 'utf8')
  .replace('REPLACE_WITH_RANDOM_SECRET', randomBytes(32).toString('hex'));

fs.writeFileSync(target, value, { mode: 0o600, flag: 'wx' });
console.log('Created .env with a random JWT secret. Set the DB_* values (or DATABASE_URL) for your PostgreSQL server.');
