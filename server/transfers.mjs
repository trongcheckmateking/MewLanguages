import {readStored} from '../dist/client/exam-storage.mjs';
import {storeContent,validDocument, transferLimit} from '../dist/client/transfer-model.mjs';
import {summarize} from '../dist/client/exam-engine.mjs';
import {limits} from '../dist/client/progress-schema.mjs';

const record=x=>x!==null && typeof x==='object' && !Array.isArray(x);
const exact=(v,keys)=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);
const stale=`NOT EXISTS (
 SELECT 1 FROM progress_snapshots s LEFT JOIN progress p
 ON s.learner_id=p.learner_id AND s.kind=p.kind
 WHERE s.learner_id=progress_transfers.learner_id
 AND (p.revision IS NULL OR p.revision<>s.after_revision)
)`;

// Each learner owns one restore point. A fresh server-only token gates every
// statement after the first. Nothing can write if a revision check fails.
export async function handleTransfers({request,db,id,url,json,fail,parseBody,hanzi,bank}) {
 const account=await db.prepare('SELECT namespace FROM learners WHERE learner_id=?').bind(id).first();
 if(!account||account.namespace!==request.headers.get('x-mochi-learner'))return fail('account_changed',403);
 const undo=url.pathname.endsWith('/undo');
 if(request.method==='GET'&&!undo){
   const download=url.searchParams.get('backup');
   const {results}=await db.prepare(`SELECT t.transfer_id,t.created_at,s.kind,s.after_revision,p.revision,(s.previous_content<>'null') AS has_data
      ${download!==null?',s.previous_content':''}
      FROM progress_transfers t JOIN progress_snapshots s ON s.learner_id=t.learner_id
      LEFT JOIN progress p ON p.learner_id=t.learner_id AND p.kind=s.kind
      WHERE t.learner_id=? ORDER BY s.kind`).bind(id).all();
   const first=results[0];
   if(download!==null){
     if(!first||download!==first.transfer_id)return fail('not_found',404);
     const docs=Object.fromEntries(results.map(r=>[r.kind,readStored(r.kind,r.previous_content)]).filter(([,v])=>v!==null));
     return json({docs});
   }
   return json({backup:first?{id:first.transfer_id,created:first.created_at,
     kinds:results.map(r=>r.kind),hasData:results.some(r=>r.has_data===1),canUndo:results.every(r=>r.revision===r.after_revision)}:null});
 }
 if(request.method!=='POST')return fail('method',405);
 if(request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return fail('origin',403);
 const body=await parseBody(request,undo?256:transferLimit);
 const token=crypto.randomUUID();
 const gate='EXISTS(SELECT 1 FROM progress_transfers WHERE learner_id=? AND transfer_id=?)';
 if(undo){
   if(!exact(body,['id'])||!uuid(body.id))return fail('payload',400);
   // A JSON null stands for a previously absent document. Keep the new
   // revision, so a stale tab still cannot write with an old version.
   const writes=await db.batch([
     db.prepare(`UPDATE progress_transfers SET transfer_id=? WHERE learner_id=? AND transfer_id=? AND ${stale}`)
       .bind(token,id,body.id),
     db.prepare(`UPDATE progress SET content=(SELECT s.previous_content FROM progress_snapshots s
       WHERE s.learner_id=progress.learner_id AND s.kind=progress.kind),
       revision=revision+1,updated_at=unixepoch() WHERE learner_id=? AND ${gate}
       AND kind IN(SELECT kind FROM progress_snapshots WHERE learner_id=?)`).bind(id,id,token,id),
     db.prepare('DELETE FROM progress_transfers WHERE learner_id=? AND transfer_id=?').bind(id,token)
   ]);
   return writes[0].meta.changes===1?json({restored:true}):fail('changed',409);
 }
 if(!exact(body,['previous','changes'])||!(body.previous===null||uuid(body.previous))||
   !record(body.changes)||!Object.keys(body.changes).length)return fail('payload',400);
 const checks=[],params=[],entries=[];
 for(const [kind,row] of Object.entries(body.changes)){
   if(!Object.hasOwn(limits,kind)||!exact(row,['revision','data'])||
      !Number.isSafeInteger(row.revision)||row.revision<0||
      !validDocument(kind,row.data,{hanzi,bank}))return fail('payload',400);
   checks.push('COALESCE((SELECT revision FROM progress WHERE learner_id=? AND kind=?),0)=?');
   params.push(id,kind,row.revision);
   // JSON exports are portable and editable. Re-score imported attempts
   // against this deployment's answer key before displaying verified scores.
   if(kind==='exams'){
     for(const attempt of row.data.history){
       attempt.score=summarize(attempt,bank).correct;
       attempt.verified=true;
     }
     if(row.data.active){delete row.data.active.verified;delete row.data.active.score;}
     if(!validDocument(kind,row.data,{hanzi,bank}))return fail('payload',400);
   }
   entries.push([kind,row.revision,storeContent(kind,row.data,bank)]);
 }
 // D1 and SQLite evaluate the guard and all snapshots/writes in one batch.
 // Checking the previous backup also prevents two disjoint imports racing.
 const statements=[
   db.prepare(`INSERT INTO progress_transfers (learner_id,transfer_id)
      SELECT ?,? WHERE (SELECT transfer_id FROM progress_transfers WHERE learner_id=?) IS ?
      AND ${checks.join(' AND ')}
      ON CONFLICT(learner_id) DO UPDATE SET transfer_id=excluded.transfer_id,created_at=unixepoch()`)
     .bind(id,token,id,body.previous,...params),
   db.prepare(`DELETE FROM progress_snapshots WHERE learner_id=? AND ${gate}`).bind(id,id,token)
 ];
 for(const [kind,revision,content] of entries){
   statements.push(
     db.prepare(`INSERT INTO progress_snapshots (learner_id,kind,after_revision,previous_content)
       SELECT ?,?,?,COALESCE((SELECT content FROM progress WHERE learner_id=? AND kind=?),'null')
       WHERE ${gate}`).bind(id,kind,revision+1,id,kind,id,token),
     db.prepare(`INSERT INTO progress (learner_id,kind,revision,content)
       SELECT ?,?,?,? WHERE ${gate} ON CONFLICT(learner_id,kind) DO UPDATE
       SET revision=excluded.revision,content=excluded.content,updated_at=unixepoch()`)
       .bind(id,kind,revision+1,content,id,token)
   );
 }
 const writes=await db.batch(statements);
 return writes[0].meta.changes===1?json({id:token,count:entries.length},201):fail('changed',409);
}
