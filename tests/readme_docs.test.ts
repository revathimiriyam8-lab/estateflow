import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('EstateFlow README.md documents project title and installation', () => {
  const readme = fs.readFileSync(path.resolve('README.md'), 'utf8');
  assert.match(readme, /EstateFlow/);
  assert.match(readme, /## Installation/);
});
