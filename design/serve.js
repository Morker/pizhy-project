// Preview: node design/serve.js, then open http://localhost:5182/catch-flow.html
const http=require('http'),fs=require('fs'),path=require('path'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((q,r)=>{const p=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'catch-flow.html');
if(!p.startsWith(__dirname+path.sep)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}
r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(p).pipe(r)}).listen(5182,'127.0.0.1');
