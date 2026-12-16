import {icon,esc,toast} from './ui.js';
import {tabStore,profile,aiEnabled,learnerHeader} from './account.js';
import {levelOf} from './course.mjs';
import {chapters} from './phrases.mjs';
import {audioData,feedbackMarkup,aiGrade} from './feedback.js';
import {mountRecorder,recordBlock,leaveMedia} from './media.js';
import {newestTalk,readyDialogue,talkKey} from './return-point.js';
import {compareExample,scenes,dialogueTask} from './dialogue-model.mjs';
export function dialogue(el,t,log,requested){
 if(!el.isConnected)return;
 const level=levelOf(profile(),t),{locale}=chapters[level],topics=scenes(level);
 const store=tabStore(),recent=newestTalk(t,level,store);
 let scene=topics.some(s=>s.id===requested)?requested:recent?.scene||'cafe',step=0,history=[],previous='';
 const draftId=()=>talkKey(t,level,scene);
 function loadTopic(id){
   scene=id;previous='';
   const route='#talk/'+t+'/'+level+'/'+scene;
   if(location.hash!==route)window.history.replaceState(null,'',route);
   const draft=store.get(draftId()),items=topics.find(s=>s.id===id).items;
   history=readyDialogue(draft)?draft.turns.map((turn,i)=>({text:turn.text,first:turn.first,last:'',q:items[i]})):[];
   step=history.length;draw(readyDialogue(draft)?draft:null);
 }
 function draw(draft=null){
  leaveMedia();
  const topic=topics.find(s=>s.id===scene),q=topic.items[step],writing=scene==='lesson';
  const key='dialogue-'+level+'-'+scene+'-'+step,task=dialogueTask(level,scene,step);
  const say=(text,label)=>`<button class="btn" data-voice="${locale}" data-text="${esc(text)}">${icon('volume')} ${label}</button>`;
  el.innerHTML=`<header><small>${esc(task.target)} · Lượt ${step+1}/4</small><h1>Nói và viết</h1></header>
  <div class="actions">${topics.map(s=>`<button class="btn" data-scene="${s.id}" aria-pressed="${scene===s.id}">${s.id==='lesson'?'Viết theo chủ đề · ':''}${esc(s.title)}</button>`).join('')}</div>
  <div class="ac-split"><section class="panel ac-tint"><small>${writing?'Diễn đạt lại':'Mew hỏi'}</small><h2>${esc(q.ask)}</h2>
   ${writing?'':say(q.ask,'Nghe câu hỏi')}<p>${esc(q.vi)}</p>
   <details><summary>Xem câu mẫu</summary><p>${esc(q.text)}</p>${q.reading?'<p>'+esc(q.reading)+'</p>':''}${say(q.text,'Nghe câu mẫu')}<p>${esc(q.why||'Hãy thử thay một chi tiết trong câu trả lời.')}</p></details>
   ${recordBlock(key)}<small>Bản thu được giữ trên thiết bị. Thu lại sẽ thay bản cũ của lượt này.</small></section>
  <section class="panel ac-form"><label>Câu trả lời của bạn<textarea rows="4" maxlength="380" placeholder="Viết câu của bạn hoặc chép lời vừa nói…"></textarea></label>
   <div class="tab-save"><span data-draft-state>${draft?'Đã mở lại bản nháp trong thẻ này.':'Tự lưu phần chữ trong thẻ này hôm nay.'}</span><button data-clear-draft ${draft?'':'hidden'}>Xóa nháp</button></div>
   <div class="actions"><button class="btn primary" data-compare>Đối chiếu câu</button><button class="btn" data-voice="${locale}" data-read="my-response">Nghe bài viết</button></div>
   <div data-result aria-live="polite"></div>
   ${aiEnabled()?`<details><summary>Gia sư AI</summary><p>Chỉ khi bạn bấm nút bên dưới, Mew gửi đề và bài viết hoặc bản thu đã chọn tới OpenAI. Hội thoại gửi thêm lượt trước. Mỗi lần gửi dùng một lượt AI.</p><div class="actions">
    <button class="btn" data-ai-task="speaking">Gửi bản thu để chấm</button><button class="btn" data-ai-task="writing">Gửi bài viết để chấm</button>${writing?'':'<button class="btn" data-ai-task="role">Gửi câu và đối thoại</button>'}</div><div data-answer aria-live="polite"></div></details>`:'<small>Đang dùng bài mẫu trên máy. Chấm AI cần đăng nhập và máy chủ đã bật AI.</small>'}
   <button class="btn" data-forward>${step===3?'Xem lại 4 lượt':'Lượt tiếp theo'}</button></section></div>`;
  const input=el.querySelector('textarea'),out=el.querySelector('[data-result]');input.id='my-response';
  input.value=draft?.current||'';
  let first=draft?.first||'',last='';
  const status=el.querySelector('[data-draft-state]'),clear=el.querySelector('[data-clear-draft]');
  const remember=()=>{
    const turns=history.map(h=>({first:h.first,text:h.text})),current=input.value;
    if(!current&&!first&&!turns.length){
      store.remove(draftId());clear.hidden=true;status.textContent='Chưa nhập câu trả lời.';return;
    }
    const ok=store.put(draftId(),{current,first,turns});
    clear.hidden=false;status.textContent=ok?'Đã lưu nháp trong thẻ này hôm nay.':'Trình duyệt không lưu được nháp.';
  };
  input.oninput=remember;
  clear.onclick=()=>{
    if(confirm('Xóa phần chữ đã nhập cho tình huống này? Bản ghi âm được giữ nguyên.')){
      store.remove(draftId());loadTopic(scene);
    }
  };
  const mark=()=>log('talk-'+level+'-'+scene+'-'+step);
  el.querySelector('[data-compare]').onclick=()=>{
   const text=input.value.trim();if(!text)return toast('Nhập câu của bạn để đối chiếu.');
   const missed=compareExample(q.text,text).filter(x=>!x.found);
   out.innerHTML=`<p>${esc(q.text)}</p><small>${missed.length?'Chưa khớp theo thứ tự · '+esc(missed.map(x=>x.word).join(' ')):'Đã có đủ các thành phần của câu mẫu.'} Cách diễn đạt khác vẫn có thể đúng.</small>
    ${first?'<p>Bản đầu · '+esc(first)+'</p>':''}<button class="textlink" data-rewrite>Viết lại</button>`;
   if(!first)first=text;remember();
   out.querySelector('button').onclick=()=>{input.select();input.focus()};mark();
  };
  for(const btn of el.querySelectorAll('[data-ai-task]'))btn.onclick=async()=>{
   const kind=btn.dataset.aiTask,text=input.value.trim(),answer=el.querySelector('[data-answer]');
   if(kind!=='speaking'&&!text)return toast('Nhập câu trả lời trước.');
   const buttons=el.querySelectorAll('[data-ai-task]');
   buttons.forEach(b=>b.disabled=true);answer.textContent='Đang gửi bài…';
   try{
    if(kind==='role'){
     const question=(previous?'Lượt trước · '+previous.slice(-170)+'\n':'')+'Học viên · '+text;
     const r=await fetch('/api/mentor',{method:'POST',headers:{'Content-Type':'application/json',...learnerHeader()},body:JSON.stringify({track:t,level,focus:'speaking',consent:true,question,role:{scene,step}})});
     if(!r.ok)throw Error(r.status===429?'Hết lượt hoặc đang chấm bài khác.':'Chưa nhận được trả lời từ AI.');
     const result=await r.json();answer.textContent=result.answer;
     if(answer.isConnected)previous=text+' · '+result.answer;
    }else{
     const result=await aiGrade({level,scene,step,kind,...(kind==='speaking'?{audio:await audioData(key)}:{text})});
     answer.innerHTML=feedbackMarkup(result);
    }
    if(answer.isConnected){last=answer.textContent;mark()}
   }catch(e){answer.textContent=e.message}finally{buttons.forEach(b=>b.disabled=false)}
  };
  for(const b of el.querySelectorAll('[data-scene]'))b.onclick=()=>{if(scene!==b.dataset.scene)loadTopic(b.dataset.scene)};
  el.querySelector('[data-forward]').onclick=()=>{
   history.push({q,first,text:input.value.trim(),last});
   if(++step<4){
     const draft={current:'',first:'',turns:history.map(h=>({first:h.first,text:h.text}))};
     const ok=store.put(draftId(),draft);draw(ok?draft:null);
     el.querySelector('[data-draft-state]').textContent=ok?'Đã lưu các lượt trước trong thẻ này.':'Trình duyệt không lưu được nháp.';
     return;
   }
   store.remove(draftId());leaveMedia();
   el.innerHTML=`<header><small>${esc(task.target)}</small><h1>${esc(topic.title)}</h1></header>${history.map(h=>`<section class="panel"><b>${esc(h.q.ask)}</b>
     ${h.first&&h.first!==h.text?'<p>Bản đầu · '+esc(h.first)+'</p>':''}<p>Bạn · ${esc(h.text||'Chưa nhập')}</p>
     <p>Mẫu · ${esc(h.q.text)}</p><small>${esc(h.last)}</small></section>`).join('')}<div class="actions"><button class="btn primary">Luyện lại</button><a class="btn" href="#goals/${t}">Về mục tiêu</a></div>`;
   el.querySelector('button').onclick=()=>{history=[];previous='';step=0;draw()};
  };
  mountRecorder();
 }
 loadTopic(scene);
}
