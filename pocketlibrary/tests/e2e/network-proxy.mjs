// Test-only loopback proxy. Disconnects requests at the transport layer,
// including requests issued by a service worker (not just page requests).
import http from 'node:http';

let disconnected=false;
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1:4321');
  if(url.pathname==='/__pocketlibrary_test__/network'&&req.method==='POST'){
    const mode=url.searchParams.get('mode');
    if(mode!=='offline'&&mode!=='online'){res.writeHead(400).end();return;}
    disconnected=mode==='offline';
    res.writeHead(204,{'Cache-Control':'no-store'}).end();
    return;
  }
  if(disconnected){
    req.socket.destroy();
    return;
  }
  const upstream=http.request({
    hostname:'127.0.0.1',port:4322,path:req.url,method:req.method,
    headers:{...req.headers,host:'127.0.0.1:4322'}
  },incoming=>{
    res.writeHead(incoming.statusCode??502,incoming.headers);
    incoming.pipe(res);
  });
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end();});
  req.on('aborted',()=>upstream.destroy());
  req.pipe(upstream);
});
server.listen(4321,'127.0.0.1');
