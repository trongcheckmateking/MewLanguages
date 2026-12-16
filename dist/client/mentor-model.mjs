import {sessionInfo} from './sentence-model.mjs';
import {packs} from './packs.mjs';
import {courses,levelOf,paths,wordAtStep} from './course.mjs';
import {forLevel,targetFor} from './targets.mjs';
import {wordLevel} from './hsk-model.mjs';
export const tracks={toeic:'TOEIC',aptis:'Aptis',hsk:'HSK',jlpt:'JLPT',chess:'Cờ vua'};
export const focusNames={auto:'Tự điều chỉnh',speaking:'Nói',writing:'Viết',vocab:'Từ vựng',review:'Ôn lỗi',play:'Thực chiến'};
export const options=t=>t==='chess'?['auto','review','play']:['auto','speaking','writing','vocab','review'];
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export const validMemory=d=>obj(d)&&Object.entries(d).every(([t,m])=>
 Object.hasOwn(tracks,t)&&obj(m)&&Object.keys(m).every(k=>['focus','note','days'].includes(k))&&
 options(t).includes(m.focus)&&typeof m.note==='string'&&m.note.length<=180&&obj(m.days)&&Object.keys(m.days).length<=31&&
 Object.entries(m.days).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(v)&&v.length<=12&&new Set(v).size===v.length&&v.every(item=>typeof item==='string'&&/^[a-z0-9/-]{1,48}$/.test(item))));
export const emptyMemory=()=>({focus:'auto',note:'',days:{}});
export function markDay(memory,day,url){
 const days={...memory.days};
 const items=days[day]||[];
 days[day]=items.includes(url)?items.filter(v=>v!==url):[url,...items].slice(0,12);
 if(!days[day].length)delete days[day];
 return {...memory,days:Object.fromEntries(Object.entries(days).sort(([a],[b])=>b.localeCompare(a)).slice(0,31))};
}
export function summaryFor(t,level,d){
 let attempted=0,missed=0,lastError=null;
 const sets=Object.entries(packs).filter(([,p])=>p.track===t&&p.level===level);
 for(const [id] of sets){
   const run=d.journey?.runs?.[id];
   if(!run)continue;
   run.votes.forEach((v,i)=>{
     const idx=run.order[i],q=packs[id].questions[idx];
     attempted++;
     if(v!==q.right){missed++;lastError={id,idx};}
   });
 }
 return {attempted,missed,lastError};
}
export function dailyPlan(t,p,d,day,now=Date.now()){
 const chess=t==='chess',level=chess?'basic':levelOf(p,t);
 const current=d.mentor?.[t]||emptyMemory();
 const label=chess?'Nhập môn':courses[t].levels.find(x=>x.id===level)?.name;
 const {attempted,missed,lastError}=summaryFor(t,level,d);
 const id=lastError?.id||Object.keys(packs).find(k=>packs[k].track===t&&packs[k].level===level);
 const units=chess?[]:forLevel(t,level);
 const weak=units.filter(u=>d.languages?.[u.id]?.best!=null&&d.languages[u.id].best<5)
   .sort((a,b)=>d.languages[a.id].best-d.languages[b.id].best)[0];
 const unit=weak||units.find(u=>!d.languages?.[u.id]?.done)||units[0];
 const minutes=p.minutes,focus=current.focus;
 const dayIndex=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 const part=t==='toeic'?paths[level]:null;
 const index=part?part.start+dayIndex%(part.end-part.start):0;
 const seq=Object.entries(d.study?.lessons||{}).filter(([name,result])=>{
   const [skill,num]=name.split('-');
   return part&&['reading','listening'].includes(skill)&&+num>=part.start&&+num<part.end&&result?.correct===false;
 });
 const examErrors=Object.keys(d.exams?.mistakes||{}).length;
 const due=t==='hsk'?Object.entries(d.hsk?.cards||{}).filter(([k,v])=>wordLevel(+k)===level&&v[1]*1000<=now).length:
   t==='toeic'?Object.values(d.study?.reviews||{}).filter(v=>v?.due<=day).length:0;
 const feedback=t==='toeic'?['writing','speaking'].map(key=>[key,d.feedback?.[key+'-'+index]?.score]):
   ['speaking','writing'].map(key=>[key,d.feedback?.['coach:'+unit?.id+'.'+key]?.score]);
 const low=feedback.filter(([,score])=>Number.isFinite(score)&&score<70).sort((a,b)=>a[1]-b[1])[0];
 const skill=focus==='auto'||focus==='review'?low?.[0]||['vocab','speaking','writing'][dayIndex%3]:focus;
 const push=(title,url,detail)=>({title,url,detail});
 const remedial=missed?'Bạn còn '+missed+' câu sai trong '+attempted+' câu đã trả lời ở lượt gần nhất.':
    weak?'Bài “'+weak.title+'” đang đạt '+d.languages[weak.id].best+'/7. Mốc ôn tiếp là 5/7.':
    seq.length?'Bạn còn '+seq.length+' bài nghe hoặc đọc làm sai ở chặng này.':
    t==='toeic'&&examErrors?'Sổ lỗi có '+examErrors+' câu cần xem lại.':
    due?'Có '+due+' từ đến lịch ôn.':
    low?'Bài '+focusNames[low[0]].toLowerCase()+' gần nhất đạt '+low[1]+'/100. Hãy sửa một điểm trước khi làm bài mới.':
    attempted?'Bạn đã trả lời đúng '+attempted+' câu trong lượt hiện tại. Hãy thử áp dụng vào tình huống mới.':'Bắt đầu bằng một bài ngắn để Mew biết bạn cần ôn phần nào.';
 const tasks=[push(missed?'Chữa lỗi · '+packs[id].title:packs[id].title,'sprint/'+id,
   missed?'Mở lời giải. Khi kết thúc lượt, chọn ôn câu sai.':chess?'Quan sát đường đi, tìm quân chắn rồi mới bắt quân.':'Nghe từng câu và chọn nghĩa trước khi xem giải thích.')];
 let advice='';
 if(chess){
   tasks.push(push('Bắt quân trong một nước','sprint/capture','Kiểm tra đường đi của từng quân và các ô bị chặn.'),
     push(d.chess?.moves?.length?'Tiếp tục ván cờ':'Chơi một ván tập','board','Chọn một nước đi rồi thử đoán nước đáp trả trước khi xem gợi ý.'));
   if(id==='capture')tasks[1]=push('Ôn đường đi của sáu quân','sprint/pieces','Tập phân biệt đường chéo, đường thẳng và nước nhảy của mã.');
   if(focus==='play')tasks.unshift(tasks.pop());
   advice='Trước mỗi nước, tự hỏi vua mình có đang bị chiếu không, quân nào đang bị đe dọa và đối thủ sẽ đáp thế nào.';
 }else if(part){
   const firstWord=wordAtStep(part.start*50+dayIndex%((part.end-part.start)*50));
   const middle=seq.length?push('Sửa câu đã làm sai','lesson/'+seq[0][0].replace('-','/'),'Đọc lời giải rồi thử lại mà không nhìn đáp án.'):
     examErrors?push('Chữa đề TOEIC','exams/mistakes','Tìm cụm từ khiến bạn chọn nhầm.'):
     due?push('Ôn từ đến hạn','vocab-due','Tự đặt lại một câu trước khi xem nghĩa.'):
     push('Nghe và chép lại','dictation/listening/'+index,'Chép một lượt rồi so từng từ với lời mẫu.');
   tasks.push(middle);
   advice=skill==='speaking'?'Nói một câu nêu ý chính, thêm lý do và thu lại lần hai với tốc độ tự nhiên.':
    skill==='writing'?'Viết một câu chính rõ chủ ngữ, thêm lý do rồi rà lại động từ.':'Dùng từ mới trong một tình huống đi làm rồi thay thời gian hoặc địa điểm.';
   tasks.push(push('Áp dụng · '+focusNames[skill],skill==='vocab'?'word/'+firstWord:'lesson/'+skill+'/'+index,advice));
 }else{
   const target=targetFor(unit.id,skill,0);
   advice=target.goal;
   tasks.push(weak?push('Kiểm tra lại · '+unit.title,'quiz/'+unit.id,'Cố gắng đạt ít nhất 5 câu đúng trên 7.'):
    due?push('Ôn từ đến hạn','hsk/review/'+level,'Tự đọc trước khi mở phiên âm.'):
    push(unit.title,'unit/'+unit.id,'Đọc đoạn mẫu, học 5 từ và tự đặt câu.'),
    push('Áp dụng · '+focusNames[skill],'coach/'+unit.id+'/'+skill+(skill==='vocab'?'/0':''),advice));
 }
 if(!chess&&['vocab','speaking','writing'].includes(focus))tasks.unshift(tasks.pop());
 else if(!chess&&!missed&&(weak||seq.length||due||t==='toeic'&&examErrors))tasks.unshift(tasks.splice(1,1)[0]);
 const sentenceInfo=chess?null:sessionInfo(level,d.sentences?.[level],day);
 if(!chess&&sentenceInfo.due.length&&!missed&&['auto','review'].includes(focus)){
    const task=push('Ôn câu đã ghép','sentences/'+level+'/'+sentenceInfo.next,'Còn '+sentenceInfo.due.length+' câu cần ôn. Thử ghép lại mà không dùng gợi ý.');
    tasks.splice(2,1);tasks.unshift(task);
 }
 const done=current.days[day]||[];
 return {t,label,level,current,attempted,missed,lastError,remedial:tasks[0].title==='Ôn câu đã ghép'?tasks[0].detail:remedial,advice,id,minutes,day,sentenceInfo,
   tasks:tasks.map((task,i)=>({...task,minutes:[5,minutes===45?20:minutes===30?15:5,minutes===45?20:minutes===30?10:5][i],checked:done.includes(task.url)}))};
}
