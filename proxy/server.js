const http = require('http');
const fileId = process.env.DRIVE_FILE_ID;
const port = Number(process.env.PORT || 8080);

if (!fileId) throw new Error('DRIVE_FILE_ID is required');

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, {'content-type': 'text/plain', 'access-control-allow-origin': '*'});
    return res.end('ok');
  }
  if (req.url !== '/video') {
    res.writeHead(404, {'content-type': 'text/plain'});
    return res.end('Not found');
  }

  const headers = { 'user-agent': 'Cikave-video-proxy/1.0' };
  if (req.headers.range) headers.range = req.headers.range;
  const upstream = await fetch(`https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`, {headers, redirect: 'follow'});
  const out = {
    'access-control-allow-origin': '*',
    'accept-ranges': 'bytes',
    'content-type': upstream.headers.get('content-type') || 'video/mp4',
    'cache-control': 'public, max-age=3600'
  };
  for (const key of ['content-length', 'content-range']) {
    const value = upstream.headers.get(key);
    if (value) out[key] = value;
  }
  res.writeHead(upstream.status, out);
  if (upstream.body) upstream.body.pipeTo(new WritableStream({write(chunk) { res.write(Buffer.from(chunk)); }, close() { res.end(); }})).catch(() => res.end());
});
server.listen(port, '0.0.0.0', () => console.log(`Cikave proxy listening on ${port}`));
