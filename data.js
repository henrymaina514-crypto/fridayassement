import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load the original JSON once. API changes stay in memory and reset on restart.
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'db.json'), 'utf8'));

export default data;
