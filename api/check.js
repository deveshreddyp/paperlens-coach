const {grade}=require("../scoring")
function handler(req,res){
 res.setHeader('Content-Type','application/json')
 if(req.method!=='POST')return res.writeHead(405).end('{}')
 try{res.end(JSON.stringify(grade(req.body)))}catch{res.writeHead(400).end('{}')}
}
if(typeof module!=='undefined'){module.exports=handler;module.exports.grade=grade}
