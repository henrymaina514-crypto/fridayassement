const fs = require('fs');
const path = require('path');

// Load the original JSON once. API changes stay in memory and reset on restart.
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'db.json'), 'utf8'));
module.exports = data;
