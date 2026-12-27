'use strict';
// node tests/run.js  (ROOT=<library folder> and CHROME=<browser> are optional)
// One file only: node --test tests/engine.test.js   One item: node --test-name-pattern=E01 tests/run.js
const fs = require('node:fs'), path = require('node:path');
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort()) require(path.join(__dirname, f));
