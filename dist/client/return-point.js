import {dayKey} from './ui.js';
import {levelOf} from './course.mjs';
import {stages} from './goals-model.mjs';
import {tracks} from './mentor-model.mjs';

// Only the current tab retains short exercise drafts. Never save AI replies or recordings here.
export function draftStore(storage,scope,day=dayKey()){
 const key=mode=>'mew-tab-v1:'+scope+':'+mode;
 function remove(mode){try{storage.removeItem(key(mode))}catch{}}
 function get(mode){
   try{
     const v=JSON.parse(storage.getItem(key(mode)));
     if(!v)return null;
     if(v.day!==day||!Number.isSafeInteger(v.at)){remove(mode);return null}
     return v;
   }catch{return null}
 }
 function put(mode,v){
   try{storage.setItem(key(mode),JSON.stringify({...v,day,at:Date.now()}));return true}catch{return false}
 }
 return {get,put,remove};
}
export const checkKey=(track,isWeek)=>track+(isWeek?'-week':'-entry');
export const talkKey=(t,l,scene)=>'talk-'+t+'-'+l+'-'+scene;
export function readyCheck(v,g,isWeek){
 return !!v&&v.level===g.start&&(!isWeek||v.round===g.round&&v.method===g.method)&&Number.isInteger(v.seed)&&v.seed>=0&&v.seed<=2&&
  Array.isArray(v.votes)&&v.votes.length>0&&v.votes.length<15&&v.votes.every(n=>Number.isInteger(n)&&n>=-1&&n<=(isWeek?3:2));
}
const text=v=>typeof v==='string'&&v.length<=380;
export function readyDialogue(v){
 return !!v&&text(v.current)&&text(v.first)&&Array.isArray(v.turns)&&v.turns.length<4&&
 v.turns.every(h=>h&&text(h.text)&&text(h.first));
}
export function newestTalk(t,l,store){
 return ['cafe','meet','lesson'].map(scene=>({scene,value:store.get(talkKey(t,l,scene))}))
   .filter(x=>readyDialogue(x.value)).sort((a,b)=>b.value.at-a.value.at)[0];
}
export function latestDraft(p,goals,store){
 const rows=[];
 for(const t of Object.keys(tracks)){
   const l=t==='chess'?'ch0':levelOf(p,t);
   const talk=t!=='chess'&&newestTalk(t,l,store);
   if(talk)rows.push({at:talk.value.at,t,href:'talk/'+t,title:talk.scene==='lesson'?'Viết theo chủ đề':'Luyện hội thoại',detail:tracks[t]+' · Lượt '+(1+talk.value.turns.length)+'/4'});
   for(const week of [true,false]){
     const v=store.get(checkKey(t,week));
     if(!readyCheck(v,goals[t]||{start:l,round:0,method:'mixed'},week))continue;
     if((!week||t==='chess')&&v.votes.length>=2*stages(t).length)continue;
     rows.push({t,at:v.at,href:'checkup/'+t+(week?'/weekly':''),title:week?'Kiểm tra tuần':'Kiểm tra đầu vào',detail:tracks[t]+' · Câu '+(v.votes.length+1)});
   }
 }
 return rows.sort((a,b)=>b.at-a.at)[0];
}

export function timeLeft(ms){
 const n=Math.max(0,Math.ceil(ms/1000)),two=x=>String(x).padStart(2,'0');
 return (n>=3600?Math.floor(n/3600)+':':'')+two(Math.floor(n/60)%60)+':'+two(n%60);
}
export function examSummary(a,now=Date.now()){
 if(!a||a.end||!Array.isArray(a.ids)||!a.ids.length||!a.answers||!Number.isFinite(a.deadline))return null;
 const reading=a.section==='listening'&&a.mode==='full'&&a.deadline&&a.deadline<=now;
 const until=reading?a.deadline+75*60000:a.deadline;
 const expired=!!until&&until<=now;
 const section=reading?'reading':a.section;
 const progress=a.ids.filter(id=>Number.isInteger(a.answers[id])).length;
 const label=section==='listening'?'Nghe':section==='reading'?'Đọc':'Luyện đề';
 return {until,expired,progress,count:a.ids.length,href:'exams/run',t:'toeic',title:a.title||'Đề TOEIC',detail:'TOEIC · '+(expired?'Hết giờ':label)};
}
export function goalSummary(goals,preferred,today){
 const ids=Object.keys(goals).filter(t=>Object.hasOwn(tracks,t));
 const day=new Date(today+'T00:00:00Z').getUTCDay();
 const on=t=>(!goals[t].by||goals[t].by>=today)&&goals[t].days.includes(day);
 ids.sort((a,b)=>Number(on(b))-Number(on(a))||Number(b===preferred)-Number(a===preferred)||goals[b].at-goals[a].at);
 const t=ids[0];if(!t)return null;
 const g=goals[t],name=t==='toeic'?g.target+' điểm':stages(t).find(s=>s.id===g.target)?.name;
 const schedule=g.by&&g.by<today?'Cập nhật lịch':on(t)?'Hôm nay':'Lịch học';
 return {t,schedule,title:t==='hsk'?name:tracks[t]+' · '+name,minutes:g.minutes};
}
