import {validJourney} from '../dist/client/journey.mjs';
import {validLab} from '../dist/client/hsk-lab-model.mjs';
import glyphs from '../dist/client/data/hanzi/chars.json' with {type:'json'};
import {validHsk} from '../dist/client/hsk-model.mjs';
import {configured,assess} from './tutor.mjs';
import {validBasics} from '../dist/client/intro-progress.mjs';
import {validPractice} from '../dist/client/drills.mjs';
import {byId} from '../dist/client/modules.mjs';
import {paths,courses,canChoose} from '../dist/client/course.mjs';
import {grade} from './grading.mjs';
const hanzi=new Set(glyphs);
// Only the Sites gateway may provide identity. Local adapters call handleApi
// with their own authenticated principal and ignore all visitor ID headers.
const aptisCounts={short:210,pairs:13,speakers:17,long:59,gaps:45,order:39,people:14,headings:11,grammar:28};
function validAptisKey(k){
 const match=/^(?:(?:result|recall)-)?([a-z]+)-(0|[1-9][0-9]{0,2})$/.exec(k);
 return !!match&&!k.startsWith('recall-grammar-')&&Object.hasOwn(aptisCounts,match[1])&&Number(match[2])<aptisCounts[match[1]];
}
const limits = { journey:24000, hsklab:120000, hsk:1400000, basics:100000, practice:1200000, languages:460000, aptis:460000, study: 500000, exams: 1200000, plan: 12000, dictation: 1200000, feedback: 1400000 };
const apiHeaders = {
  'cache-control': 'private, no-store',
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff',
  'cross-origin-resource-policy': 'same-origin',
  'referrer-policy': 'same-origin'
};
const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers: apiHeaders});
const fail = (message, status) => json({error:message}, status);
const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
const encoder = new TextEncoder();

async function parseBody(request, limit) {
  if (!request.body || Number(request.headers.get('content-length')) > limit) return null;
  const reader = request.body.getReader();
  let size = 0, body = '';
  const decoder = new TextDecoder();
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); return null; }
      body += decoder.decode(value, {stream:true});
    }
    return JSON.parse(body + decoder.decode(), (key, value) => {
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') throw Error();
      return value;
    });
  } catch { return null; }
}

function valid(kind, data) {
  if (!record(data)) return false;
  if (kind === 'journey') return validJourney(data);
  if (kind === 'plan') return (Object.hasOwn(paths,data.path)||['foundation','target','complete'].includes(data.path))
    && (data.english===undefined||['toeic','aptis'].includes(data.english))
    && (data.track===undefined||Object.hasOwn(courses,data.track))
    && (data.levels===undefined||record(data.levels)&&Object.entries(data.levels).every(([k,v])=>k!=='toeic'&&canChoose(k,v)))
    && [15,30,45].includes(data.minutes) && typeof data.name === 'string' && data.name.length <= 40;
  if(kind==='hsklab')return validLab(data,hanzi);
  if(kind==='hsk')return validHsk(data);
  if(kind==='basics')return validBasics(data);
  if(kind==='practice')return validPractice(data);
  if(kind==='aptis')return Object.entries(data).every(([k,v])=>
    /^club-(?:[0-9]|[1-3][0-9])$/.test(k) ? typeof v==='string'&&v.length<=2500 :
    typeof v==='boolean'&&validAptisKey(k));
  if(kind==='languages')return Object.entries(data).every(([id,r])=>byId.has(id)&&record(r)
    && Object.keys(r).every(k=>['draft','done','best','last','sentences','pending'].includes(k))
    && (r.draft===undefined||typeof r.draft==='string'&&r.draft.length<=3000)
    && (r.done===undefined||typeof r.done==='boolean')
    && (r.best===undefined||Number.isInteger(r.best)&&r.best>=0&&r.best<=7)
    && (r.pending===undefined||Array.isArray(r.pending)&&r.pending.length===7&&r.pending.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<3))
    && (r.last===undefined||Array.isArray(r.last)&&r.last.length===7&&r.last.every(n=>Number.isInteger(n)&&n>=0&&n<3))
    && (r.sentences===undefined||record(r.sentences)&&Object.entries(r.sentences).every(([k,v])=>/^[0-4]$/.test(k)&&typeof v==='string'&&v.length<=350)));
  if (kind === 'study') return ['saved','words','reviews','lessons','drafts','days'].every(k=>record(data[k]))
    && typeof data.first === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.first);
  if (kind === 'feedback') return Object.keys(data).length<=650 && Object.values(data).every(row=>
    record(row) && Number.isFinite(row.score) && row.score>=0 && row.score<=100);
  if (kind === 'dictation') return Object.keys(data).length <= 620 && Object.values(data).every(record);
  return Array.isArray(data.history) && record(data.mistakes) && record(data.notes)
    && (data.active === null || record(data.active));
}

async function identityKey(id) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(id));
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
}

async function learner(db, id) {
  const find = () => db.prepare('SELECT namespace FROM learners WHERE learner_id = ?').bind(id).first();
  const existing = await find();
  if (existing) return existing;
  await db.prepare('INSERT OR IGNORE INTO learners (learner_id, namespace) VALUES (?, ?)').bind(id, crypto.randomUUID()).run();
  return find();
}

async function getDocument(db, id, kind) {
  const row = await db.prepare('SELECT revision, content FROM progress WHERE learner_id = ? AND kind = ?')
    .bind(id, kind).first();
  return row ? {revision:row.revision, data:JSON.parse(row.content)} : {revision:0, data:null};
}

export async function handleApi(request, db, principal, env={}) {
  const url = new URL(request.url);
  const method = request.method;
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail('origin', 403);
  if (url.pathname === '/api/grade') {
    if (method!=='POST') return fail('method',405);
    if (request.headers.get('origin')!==url.origin || request.headers.get('content-type')!=='application/json')return fail('origin',403);
    const result=grade(await parseBody(request,50000));
    return result ? json(result) : fail('invalid_submission',400);
  }
  if (method === 'GET' && url.pathname === '/api/me' && !principal) return json({signedIn:false});
  if (!principal) return fail('sign_in', 401);
  const id = await identityKey(principal);
  if (method === 'GET' && url.pathname === '/api/me') {
    const account = await learner(db, id);
    const docs = {};
    const {results} = await db.prepare('SELECT kind, revision, content FROM progress WHERE learner_id = ?').bind(id).all();
    for (const row of results) docs[row.kind] = {revision:row.revision, data:JSON.parse(row.content)};
    return json({signedIn:true, namespace:account.namespace, docs,...(configured(env)?{ai:true}:{})});
  }
if(url.pathname==='/api/reports'){
    const account=await db.prepare('SELECT namespace FROM learners WHERE learner_id=?').bind(id).first();
    if(!account||account.namespace!==request.headers.get('x-mochi-learner'))return fail('account_changed',403);
    if(method==='GET'){
      const {results}=await db.prepare('SELECT ticket,category,content,elapsed_ms,created_at FROM learner_reports WHERE learner_id=? ORDER BY created_at DESC LIMIT 10').bind(id).all();
      return json({reports:results});
    }
    if(method!=='POST')return fail('method',405);
    if(request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return fail('origin',403);
    const body=await parseBody(request,6000);
    if(!record(body)||typeof body.ticket!=='string'||!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(body.ticket)
       ||!['bug','lesson','idea'].includes(body.category)||typeof body.content!=='string'
       ||body.content.trim().length<5||body.content.length>1000||body.content.includes('\0')
       ||(body.elapsed_ms!=null&&(!Number.isInteger(body.elapsed_ms)||body.elapsed_ms<0||body.elapsed_ms>600000))
       ||Object.keys(body).some(k=>!['ticket','category','content','elapsed_ms'].includes(k)))return fail('payload',400);
    const {meta}=await db.prepare(`INSERT OR IGNORE INTO learner_reports(learner_id,ticket,category,content,elapsed_ms)
        SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM learner_reports WHERE learner_id=? AND created_at>=unixepoch()-86400)<20`)
      .bind(id,body.ticket,body.category,body.content.trim(),body.elapsed_ms??null,id).run();
    if(!meta.changes){
      const old=await db.prepare('SELECT category,content,elapsed_ms FROM learner_reports WHERE learner_id=? AND ticket=?').bind(id,body.ticket).first();
      if(!old)return fail('too_many',429);
      if(old.category!==body.category||old.content!==body.content.trim()||old.elapsed_ms!==(body.elapsed_ms??null))return fail('conflict',409);
    }
    return json({ticket:body.ticket},meta.changes?201:200);
  }
  if(url.pathname==='/api/grade/ai'){
    if(!configured(env))return fail('ai_disabled',503);
    if(method!=='POST'||request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return fail('origin',403);
    const account=await db.prepare('SELECT namespace FROM learners WHERE learner_id=?').bind(id).first();
    if(!account||account.namespace!==request.headers.get('x-mochi-learner'))return fail('account_changed',403);
    if(Number(request.headers.get('content-length'))>7750000)return fail('size',413);
    const input=await parseBody(request,7750000);
    const [status,result]=await assess(input,env,db,id);
    return status===200?json(result):fail('assessment_unavailable',status);
  }
  const kind = url.pathname.match(/^\/api\/progress\/([a-z]+)$/)?.[1];
  if (!Object.hasOwn(limits, kind)) return fail('route', 404);
  if (method !== 'PUT') return fail('method', 405);
  if (request.headers.get('origin') !== url.origin
    || request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail('origin', 403);
  // Prevent a tab left open under one account writing into a later session.
  const account = await db.prepare('SELECT namespace FROM learners WHERE learner_id = ?').bind(id).first();
  if (!account || request.headers.get('x-mochi-learner') !== account.namespace) return fail('account_changed', 403);
  const body = await parseBody(request, limits[kind] + 256);
  if (!body || !Number.isSafeInteger(body.revision) || body.revision < 0 || !valid(kind, body.data)) return fail('payload', 400);
  const content = JSON.stringify(body.data);
  if (encoder.encode(content).length > limits[kind]) return fail('size', 413);
  // A single conditional statement keeps concurrent tabs from overwriting a newer revision.
  const result = body.revision === 0
    ? await db.prepare('INSERT OR IGNORE INTO progress (learner_id,kind,revision,content) VALUES (?,?,1,?)')
      .bind(id,kind,content).run()
    : await db.prepare('UPDATE progress SET revision=revision+1, content=?, updated_at=unixepoch() WHERE learner_id=? AND kind=? AND revision=?')
      .bind(content,id,kind,body.revision).run();
  if (result.meta.changes !== 1) {
    const current = await getDocument(db,id,kind);
    if (JSON.stringify(current.data) === content) return json({revision:current.revision});
    return json(current,409);
  }
  return json({revision:body.revision + 1});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response('Not found', {status:404});
    }
    try {
      return await handleApi(request, env.DB, request.headers.get('oai-authenticated-user-id'),env);
    } catch { return fail('storage_unavailable',503); }
  }
};
