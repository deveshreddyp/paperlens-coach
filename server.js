const http=require('node:http'), fs=require('node:fs'), check=require('./api/check')
http.createServer(async (req,res)=>{
 const url=req.url.split('?')[0]
 if(url==='/api/check'){
  let raw=''
  try{for await(const part of req){raw+=part;if(raw.length>4096)return res.writeHead(413).end()}
  req.body=raw?JSON.parse(raw):null}catch{return res.writeHead(400).end()}
  return check(req,res)
 }
 const media={'/demo.html':'text/html; charset=utf-8','/demo-cover.jpg':'image/jpeg','/paperlens-demo.mp4':'video/mp4'}
 if(Object.hasOwn(media,url)){
  res.setHeader('Content-Type',media[url])
  res.setHeader('Content-Length',fs.statSync(__dirname+url).size)
  fs.createReadStream(__dirname+url).pipe(res)
  return
 }
 if(!['/','/index.html','/scoring.js','/coach.js','/classroom.js','/weights.js','/retrieval.js'].includes(url))return res.writeHead(404).end()
 res.setHeader('Content-Type',url.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
 res.end(fs.readFileSync(__dirname+(url==='/'?'/index.html':url)))
}).listen(process.env.PORT||3000)
