// Serves dist/ for local play and for the browser checks.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const dist=path.join(__dirname,'../dist')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.txt':'text/plain'}
module.exports=port=>new Promise((ok,fail)=>{
 const server=http.createServer((req,res)=>{
  const name=path.basename(new URL(req.url,'http://x').pathname)||'index.html'
  fs.readFile(path.join(dist,name),(err,data)=>{
   res.writeHead(err?404:200,{'content-type':types[path.extname(name)]||'application/octet-stream'});res.end(err?'':data)
  })
 }).on('error',fail).listen(port,'127.0.0.1',()=>ok(server))
})
if(require.main===module)module.exports(Number(process.env.PORT)||4173).then(s=>console.log('http://localhost:'+s.address().port))
