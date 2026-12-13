import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {courses,choose} from '../dist/client/course.mjs';
import {modules} from '../dist/client/modules.mjs';
import {units} from '../dist/client/mew-content.mjs';

globalThis.document={addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null};
globalThis.window={addEventListener(){}};
globalThis.sessionStorage={getItem:()=>null,setItem(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const {saveDoc,profile,authPage}=await import('../dist/client/account.js');
const {languages,syncTrack}=await import('../dist/client/languages.js');
const {setupPaths}=await import('../dist/client/pathways.js');
const {dashboard}=await import('../dist/client/shell.js');
const {mewCourse,settingsPage}=await import('../dist/client/mew.js');
const read=name=>JSON.parse(readFileSync(new URL('../dist/client/data/'+name+'.json',import.meta.url)));
const state={days:{},words:{},reviews:{},lessons:{}};
const pathway=setupPaths({catalog:read('pathways'),words:['work','commerce','life'].flatMap(read),lessons:read('lessons'),state});
function page(url){
  const route=url.split('/');
  syncTrack(route);
  const result=languages(route,pathway);
  assert.doesNotMatch(result,/(?:NaN|undefined|null)/,url);
  return result;
}

test('home, study plans, deep links, settings and sign-in render for each track',()=>{
  for(const [track,course] of Object.entries(courses)){
    for(const level of course.levels){
      saveDoc('plan',choose(profile(),track,level.id));
      const plan=page('plan/'+track);
      assert.ok(plan.includes(level.name));
      const html=dashboard(pathway,()=>'');
      assert.ok(html.includes(level.name));
      assert.doesNotMatch(html,/NaN|undefined/);
      for(const link of Object.keys(courses))assert.ok(html.includes('href="#plan/'+link+'"'));
      if(track!=='toeic'){
        for(const screen of ['skills','vocab','progress','exams'])assert.match(page(screen),/#(?:unit|quiz)\//);
      }
    }
  }
  assert.match(page('plan/s01'),/4 kỹ năng/);
  assert.equal(profile().track,'toeic');
  assert.match(authPage(),/signin-with-chatgpt/);
  assert.match(settingsPage(),/data-mew-pref="accent"/);
  for(const [path,sample] of Object.entries(units))assert.ok(mewCourse(...path.split('/')).includes(sample.title));
});

test('each unit, result and correction renders with saved input escaped',()=>{
  for(const u of modules){
    saveDoc('languages',{[u.id]:{draft:'</textarea><script>',last:u.questions.map(q=>q.answer)}});
    const unit=page('unit/'+u.id+'/2');
    assert.equal(profile().track,u.track);
    assert.match(unit,/&lt;script&gt;/);
    assert.ok(unit.includes(u.words[2][0]));
    assert.ok(unit.includes('data-voice="'+u.locale+'"'));
    assert.equal(page('quiz/'+u.id).match(/type="radio"/g).length,21);
    assert.match(page('quiz/'+u.id+'/result'),/7\/7 câu đúng/);
  }
});
test('Aptis references, 40 prompts and individual drafts are addressable',()=>{
  saveDoc('aptis',{'club-39':'last saved note','short-1':true});
  const sheet=page('keys');
  assert.equal(profile().track,'aptis');
  assert.equal(sheet.match(/data-ref="/g).length,8);
  assert.equal(sheet.match(/data-star="/g).length,210);
  assert.match(sheet,/data-star="short-1" aria-pressed="true"/);
  assert.equal(page('studio').match(/<option /g).length,40);
  assert.match(page('studio/39'),/last saved note/);
  assert.doesNotMatch(page('studio/0'),/last saved note/);
});
test('reference checking preserves leading zeroes and accepts readable separators',async()=>{
  const {checkReference}=await import('../dist/client/aptis.js');
  const {keyData}=await import('../dist/client/key-data.mjs');
  for(const [group,items] of Object.entries(keyData)){
    items.forEach(([,key],i)=>{
      assert.ok(checkReference(group,i+1,key.toLowerCase().replaceAll(' ',' - ')).correct);
      assert.equal(checkReference(group,i+1,'?').correct,false);
    });
    assert.equal(checkReference(group,items.length+1,'x'),null);
  }
  assert.ok(checkReference('speakers',14,'00 12',true).correct);
  assert.ok(!checkReference('speakers',14,'12',true).correct);
  assert.equal(checkReference('short',0,'A'),null);
  assert.equal(checkReference('short',1,'  '),null);
  assert.equal(checkReference('constructor',1,'x'),null);
});
