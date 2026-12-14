import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keyData,swapVoice} from '../dist/client/key-data.mjs';
import {exercise,gradeExercise,lengths,sequence} from '../dist/client/aptis-practice.mjs';
import {readFileSync} from 'node:fs';

test('Every selectable Aptis exercise validates the existing reference code and rejects a changed answer',()=>{
 const tracks=new Set();
 let total=0;
 for(const [group,rows] of Object.entries(keyData)){
  for(const [i,[,raw]] of rows.entries()){
   total++;
   for(const male of group==='speakers'?[false,true]:[false]){
    const ex=exercise(group,i,male);
    const expected=male?swapVoice(raw):raw;
    const answers=ex.memory||ex.order?expected.split(' '):[...expected];
    assert.equal(ex.questions.length,answers.length);
    assert.equal(gradeExercise(ex,answers).perfect,true);
    assert.equal(gradeExercise(ex,answers).key.replaceAll(' · ',' '),expected);
    for(const [n,q] of ex.questions.entries()){
     assert.ok(q.question);
     assert.ok(q.choices.every(([k,l])=>k&&l));
     assert.equal(new Set(q.choices.map(c=>c[1])).size,q.choices.length);
     assert.equal(q.choices.filter(([id])=>id===answers[n]).length,1);
     const other=q.choices.find(([id])=>id!==answers[n]);
     assert.equal(gradeExercise(ex,answers.with(n,other[0])).correct,answers.length-1);
    }
    if(ex.lines){
     assert.ok(ex.lines.every(([v,t])=>v&&t));
     assert.ok(!tracks.has(ex.audio));
     tracks.add(ex.audio);
     const bytes=readFileSync(new URL('../dist/client'+ex.audio,import.meta.url));
     assert.ok(bytes.length>3500);
     assert.equal(bytes.toString('ascii',0,3),'ID3');
    }
   }
  }
 }
 assert.equal(total,408);
 assert.equal(tracks.size,316);
});
test('The listening sets cover all 210 short questions once. Set routes stay in bounds',()=>{
 const items=Array.from({length:15},(_,n)=>sequence('listen',n+1)).flat();
 assert.deepEqual(items.filter(([g])=>g==='short'),sequence('short'));
 for(const [g,i] of [...items,...Array.from({length:11},(_,n)=>sequence('read',n+1)).flat()]){
  assert.ok(exercise(g,i));
 }
 for(const input of [NaN,-1,0,1.2,Infinity,16])assert.deepEqual(sequence('listen',input),[]);
 assert.equal(exercise('short',210),null);
 assert.equal(exercise('constructor',1),null);
 assert.equal(lengths.grammar,22);
});
test('All 39 Reading passages match the five original codes and always shuffle for a new attempt',async()=>{
 const {shuffledOrder,moveSentence}=await import('../dist/client/aptis-order.js');
 assert.equal(keyData.order.length,39);
 for(const [i,[,key]] of keyData.order.entries()){
  const q=exercise('order',i);
  assert.ok(q.order&&q.intro&&q.why&&!q.memory);
  assert.equal(q.sentences.length,5);
  const solution=q.sentences.map(s=>s.trim().split(/[\s']+/).slice(0,5).map(w=>w[0]).join('').toUpperCase());
  assert.equal(new Set(solution).size,5);
  assert.equal(solution.join(' '),key);
  const prev=shuffledOrder(q.questions,[],()=>.999);
  const next=shuffledOrder(q.questions,prev,()=>.999);
  assert.notDeepEqual(next,prev);
  for(const picks of [prev,next]){
   assert.deepEqual([...picks].sort(),[...solution].sort());
   assert.equal(gradeExercise(q,picks).perfect,false);
  }
  assert.equal(gradeExercise(q,solution).perfect,true);
  assert.equal(gradeExercise(q,moveSentence(solution,0,4)).correct,0);
  assert.equal(gradeExercise(q,moveSentence(solution,0,4,true)).correct,3);
  assert.deepEqual(moveSentence(moveSentence(solution,3,0),0,3),solution);
  assert.deepEqual(moveSentence(solution,0,99),solution);
  assert.equal(solution.join(' '),key);
 }
});
