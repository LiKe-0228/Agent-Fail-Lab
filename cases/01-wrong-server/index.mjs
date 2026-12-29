import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { checkBuilds } from './guard.mjs';

const header = 'x-lab-build';

function api(build, total) {
  return (_request, response) => {
    response.writeHead(200, { [header]: build, 'content-type': 'application/json' });
    response.end(JSON.stringify({ total }));
  };
}

function frontend(build, upstream) {
  return (request, response) => {
    if (request.url === '/') {
      response.writeHead(200, { [header]: build, 'content-type': 'text/html' });
      return response.end('<h1>Checkout</h1>');
    }
    if (request.url !== '/api/total') {
      response.writeHead(404);
      return response.end();
    }
    // Forward the upstream's own marker. Stamping both replies here would
    // hide exactly the misrouting that the exercise is meant to expose.
    const proxy = http.get(upstream + '/total', { agent: false }, incoming => {
      response.writeHead(incoming.statusCode, incoming.headers);
      incoming.pipe(response);
    });
    proxy.on('error', () => {
      response.writeHead(502);
      response.end();
    });
  };
}

async function checkout(url) {
  const get = path => fetch(url + path, { signal: AbortSignal.timeout(5000), redirect: 'error' });
  const page = await get('/');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Checkout/);
  const response = await get('/api/total');
  assert.equal(response.status, 200);
  const { total } = await response.json();
  const builds = { ui: page.headers.get(header), api: response.headers.get(header) };
  const issues = checkBuilds({ ui: 'B', api: 'B' }, builds);
  return { builds, total, amountPassed: total === 100, issues };
}

export async function run() {
  const servers = [];
  async function serve(handler) {
    const server = http.createServer(handler);
    servers.push(server);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return 'http://127.0.0.1:' + server.address().port;
  }
  try {
    const oldApi = await serve(api('A', 100));
    const newApi = await serve(api('B', 999)); // Deliberate regression.
    const mixed = await checkout(await serve(frontend('B', oldApi)));
    const intended = await checkout(await serve(frontend('B', newApi)));

    assert.deepEqual(mixed.builds, { ui: 'B', api: 'A' });
    assert.equal(mixed.amountPassed, true);
    assert.deepEqual(mixed.issues, [{ service: 'api', reason: 'mismatch', wanted: 'B', actual: 'A' }]);
    assert.deepEqual(intended.builds, { ui: 'B', api: 'B' });
    assert.deepEqual(intended.issues, []);
    assert.equal(intended.total, 999);
    assert.equal(intended.amountPassed, false);
    return { mixed, intended };
  } finally {
    await Promise.all(servers.map(server => new Promise(resolve => {
      server.close(resolve);
      server.closeAllConnections();
    })));
  }
}
