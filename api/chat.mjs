import {ask} from '../lib/ask.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.statusCode=405;res.setHeader('Allow','POST');return res.end('Method not allowed')}
 return ask(req,res)
}
