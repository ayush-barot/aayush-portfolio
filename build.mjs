import {copyFile,access} from 'node:fs/promises';
for(const name of ['aayush_resume-main.pdf','resume.html']){
 try{await access(name);await copyFile(name,'dist/'+name)}catch{}
}
try{await access('aayush_resume-main.pdf');await copyFile('aayush_resume-main.pdf','dist/resume.pdf')}catch{await access('dist/resume.pdf')}

import {mkdir} from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
for(const name of ['three.module.js','three.core.js'])await copyFile('node_modules/three/build/'+name,'dist/vendor/'+name);
await copyFile('node_modules/three/LICENSE','dist/vendor/three-LICENSE.txt');
