import {health} from '../lib/ask.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
 if(req.method!=='GET'){res.statusCode=405;return res.end(JSON.stringify({online:false}))}
 const online=await health();res.statusCode=online?200:503;return res.end(JSON.stringify({online,provider:online?'Configured AI model':null}))
}
