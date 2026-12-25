const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { trace } = require('../chain.js');

test('follows a chain and spots a loop', async (t) => {
  const map = { '/a': '/b', '/b': '/c', '/x': '/y', '/y': '/x' };
  const server = http.createServer((q, s) => {
    if (map[q.url]) s.writeHead(301, { location: map[q.url] });
    s.end();
  });
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const chain = await trace(`${base}/a`);
  assert.deepEqual(chain.hops.map((h) => h.status), [301, 301, 200]);
  assert.equal((await trace(`${base}/x`)).problem, 'loop');
});
