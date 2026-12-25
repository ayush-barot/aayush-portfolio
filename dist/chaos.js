(()=>{
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),board=q('.chaos-board'),logs=q('#chaos-logs');
let fault='timeout',mode='safe',project=2,running=false,epoch=0,started=0,state={requests:0,retries:0,records:0,visible:0},eventCount=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,reduce?Math.min(ms,120):ms));
function number(v){return String(v).padStart(2,'0')}
function stats(){q('#chaos-requests').textContent=number(state.requests);q('#chaos-retries').textContent=number(state.retries);q('#chaos-records').textContent=number(state.records);q('#chaos-bookmark').textContent=state.visible}
function log(level,msg){const el=document.createElement('div');el.className='chaos-log '+({ERROR:'error',WARN:'warn',OK:'ok',RECOVER:'ok'}[level]||'');let t=document.createElement('span'),l=document.createElement('b'),p=document.createElement('p');t.textContent='+'+String(Math.round(performance.now()-started)).padStart(4,'0')+'ms';l.textContent=level;p.textContent=msg;el.append(t,l,p);logs.append(el);q('#chaos-event-count').textContent=number(++eventCount)+' EVENTS';logs.scrollTop=logs.scrollHeight}
function node(id,status,label){const el=q('#chaos-'+id);el.className='service-node '+status;el.querySelector('.node-state').textContent=label}
function health(text,status=''){q('#chaos-status').textContent=text;q('#chaos-status').className=status;q('#chaos-light').className='chaos-light '+status}
function message(text,type=''){let el=q('#chaos-user-message');el.textContent=text;el.className='chaos-user-message '+type}
function result(text,type=''){let el=q('#chaos-result');el.textContent=text;el.className='chaos-result '+type}
function preview(tag,overlay='',cached=false){q('#chaos-card-tag').textContent=tag;q('#chaos-card-tag').style.color=tag.includes('ERROR')?'#ff895c':'#9cf58c';let e=q('#chaos-fallback');e.hidden=!overlay;e.textContent=overlay;e.className='chaos-fallback'+(cached?' cached':'')}
function setProject(i){project=+i;const p=projects[project];q('#chaos-project').value=project;q('#chaos-project-name').textContent=p.name;q('#chaos-project-image').src='assets/'+p.img;q('#chaos-project-image').alt=p.name+' project screenshot';q('#chaos-preview-img').className='chaos-preview-img '+(p.cls||'')}
projects.forEach((p,i)=>{let el=document.createElement('option');el.textContent=p.name;el.value=i;q('#chaos-project').append(el)});setProject(project);
function enable(flag){running=!flag;board.classList.toggle('running',!flag);q('#chaos-run').disabled=!flag;q('#chaos-run').textContent=flag?'INJECT FAULT':'INJECTING…';qa('[data-fault],[data-mode]').forEach(e=>e.disabled=!flag);q('#chaos-project').disabled=!flag}
function reset(){epoch++;enable(true);state={requests:0,retries:0,records:0,visible:0};eventCount=0;started=performance.now();stats();health('SYSTEM HEALTHY');node('browser','','READY');node('api','','READY');node('db','','READY');preview('PROJECT AVAILABLE');q('#chaos-outcome').textContent='READY';logs.replaceChildren();log('READY','Sandbox online. No faults injected.');message('System healthy. Choose a fault and inject it.');result('Select a fault to see the outcome here.')}
qa('[data-fault]').forEach(b=>b.onclick=()=>{if(running)return;fault=b.dataset.fault;qa('[data-fault]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});reset()});
qa('[data-mode]').forEach(b=>b.onclick=()=>{if(running)return;mode=b.dataset.mode;qa('[data-mode]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});q('#chaos-mode-desc').textContent=mode==='safe'?'Retries, cache fallback, transactions and deduplication enabled.':'Defensive mechanisms disabled for this experiment.';reset()});q('#chaos-project').onchange=e=>{setProject(e.target.value);reset()};q('#chaos-reset').onclick=reset;
async function run(){if(running)return;reset();const token=epoch,safe=mode==='safe',p=projects[project];enable(false);health('FAULT INJECTION ACTIVE','alert');q('#chaos-outcome').textContent='RUNNING';const step=async(ms,fn)=>{await pause(ms);if(token!==epoch)throw new Error('cancelled');fn()};const request=()=>{state.requests++;stats()};const retry=()=>{state.retries++;request()};node('browser','working','REQUEST');log('INFO','Browser starts '+(fault==='timeout'?'GET /projects/'+p.code:'POST /bookmarks')+'.');
try{
if(fault==='timeout'){
request();preview('LOADING','REQUESTING PROJECT…');message('Loading the selected project…');
await step(400,()=>{node('api','working','WAITING');log('INFO','Simulated API receives metadata request.');});
await step(600,()=>{node('api','bad','TIMEOUT');log('ERROR','504 Gateway Timeout — upstream unavailable.');});
if(safe){
await step(350,()=>{node('browser','good','FALLBACK');preview('CACHED PROJECT','API temporarily unavailable.',true);message('API unavailable. Showing cached project while retrying.','good');log('WARN','Cache hit. Displaying last known project snapshot without blocking the visitor.');});
await step(600,()=>{retry();node('api','working','RETRY 01');log('INFO','Retry with bounded backoff.');});
await step(550,()=>{node('api','good','RECOVERED');node('db','good','READY');node('browser','good','HEALTHY');preview('PROJECT AVAILABLE');message('Connection restored. Fresh project data displayed.','good');log('RECOVER','200 OK — cache refreshed; visitor never lost access to the project.');finish(true,'RECOVERED','Graceful degradation: cached UI kept the project visible, then a bounded retry restored fresh data.');});
}else await step(400,()=>{node('browser','bad','BLOCKED');preview('ERROR','504 • PROJECT UNAVAILABLE\nNo fallback configured.');message('Cannot load project. The visitor sees an error.','bad');log('ERROR','No retry or cached fallback. Request failed.');finish(false,'FAILED','Without a fallback, one API timeout made the project unavailable.');});
}else if(fault==='database'){
request();message('Saving this project to the simulated bookmark store…');node('api','working','WRITE');node('db','working','BEGIN');
await step(500,()=>{state.records=1;stats();log('INFO','BEGIN bookmark write; provisional record created.');if(!safe){log('WARN','Autocommit is enabled; partial write persisted.');}});
await step(600,()=>{node('db','bad','DISCONNECTED');node('api','bad','WRITE ERROR');log('ERROR','Database connection interrupted before completing the bookmark transaction.');});
if(safe){
await step(400,()=>{state.records=0;stats();node('browser','working','RETRYING');preview('PROJECT AVAILABLE');message('Save interrupted. Data is unchanged; retrying safely.','good');log('OK','ROLLBACK: provisional record removed, no partial state.');});
await step(650,()=>{retry();node('db','working','RECONNECT');node('api','working','RETRY 01');log('INFO','Database recovered. Retrying complete transaction.');});
await step(500,()=>{state.records=1;state.visible=1;stats();node('db','good','COMMIT');node('api','good','200 OK');node('browser','good','SAVED');preview('PROJECT SAVED');message('Saved successfully after recovery. Exactly one bookmark.','good');log('RECOVER','COMMIT: bookmark and UI state match.');finish(true,'RECOVERED','Atomic rollback prevented a half-written bookmark; retry committed one consistent record.');});
}else await step(400,()=>{state.visible=0;stats();node('browser','bad','UNSAVED');message('Save failed, but the database contains an incomplete record.','bad');preview('PROJECT AVAILABLE');log('ERROR','Record exists in store, UI reports unsaved. Inconsistent state.');finish(false,'INCONSISTENT','Without transaction rollback, the write partially survived the failure. Database records: 1; visible saved count: 0.');});
}else{
request();node('api','working','REQUEST A');node('db','working','INSERT');message('Saving this project; a network interruption may replay the request.');
await step(450,()=>{state.records=1;stats();log('INFO','Request A id=demo-abc → COMMIT bookmark.');});
await step(450,()=>{node('api','bad','RESPONSE LOST');log('WARN','First response lost in transit. Client received no confirmation.');});
await step(550,()=>{retry();node('api','working','REQUEST B');log('INFO','Request B repeats id=demo-abc.');});
await step(450,()=>{if(safe){state.visible=1;stats();node('db','good','DEDUPED');node('api','good','200 OK');node('browser','good','SAVED');log('OK','Unique request key found. Existing bookmark returned; second write skipped.');preview('PROJECT SAVED');message('Request replayed safely. Exactly one bookmark.','good');finish(true,'DEDUPED','Idempotency recognized the repeated request ID and returned the existing result without a duplicate write.');}else{state.records=2;state.visible=2;stats();node('db','bad','DUPLICATE');node('api','bad','DOUBLE WRITE');node('browser','bad','2 SAVED');log('ERROR','No uniqueness guard. Duplicate insert accepted.');preview('DUPLICATE RECORDS');message('One save action created two bookmark records.','bad');finish(false,'DUPLICATED','Without idempotency, replaying a request created a second record for one user action.')}});
}
}catch(e){if(e.message!=='cancelled'){enable(true);health('SIMULATION ERROR','broken');message('Simulation interrupted. Reset and try again.','bad')}}
}
function finish(ok,text,detail){q('#chaos-outcome').textContent=text;health(ok?'SYSTEM RECOVERED':'UNPROTECTED FAILURE',ok?'':'broken');result((ok?'✓ RESILIENT — ':'✕ FAILURE — ')+detail,ok?'ok':'error');enable(true)}
q('#chaos-run').onclick=run;reset();
})();
