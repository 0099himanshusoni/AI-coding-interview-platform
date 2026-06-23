import http from 'http';

const urls = [
  { name: 'GET /', path: '/' },
  { name: 'GET /login', path: '/login' },
  { name: 'GET /signup', path: '/signup' },
  { name: 'GET /problems', path: '/problems' },
  { name: 'GET /api/study', path: '/api/study' },
  { name: 'GET /api/peer/questions', path: '/api/peer/questions' },
];

async function fetchURL(name, path, options = {}) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3011,
      path,
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: 10000,
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        const status = res.statusCode;
        const preview = data.length > 200 ? data.substring(0, 200) + '...' : data;
        console.log(`${name}: ${status} ${status < 400 ? '✓' : '✗'} | ${preview.replace(/\n/g, ' ')}`);
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log(`${name}: ERROR ${e.message}`);
      resolve();
    });
    req.on('timeout', () => {
      console.log(`${name}: TIMEOUT`);
      req.destroy();
      resolve();
    });
    if (options.body) req.write(options.body);
    req.end();
  });
}

console.log('=== Testing Public Routes ===');
for (const u of urls) {
  await fetchURL(u.name, u.path);
}

console.log('\n=== Testing API Routes ===');
await fetchURL('POST /api/ai/hints', '/api/ai/hints', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: 'function add(a,b){return a+b}', language: 'javascript', problemTitle: 'Add', problemDescription: 'Add two numbers', level: 1 }),
});

await fetchURL('POST /api/code/execute', '/api/code/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: 'function solve(){return 42}', language: 'javascript', problemId: 'none' }),
});

await fetchURL('GET /api/study/data-structures-algorithms', '/api/study/data-structures-algorithms');

console.log('\nDone!');
