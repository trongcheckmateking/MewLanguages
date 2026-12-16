import {learnerHeader,signedIn} from './account.js';
import {icon,esc} from './ui.js';

const names={bug:'Báo lỗi',lesson:'Góp ý học liệu',idea:'Đề xuất tính năng'};
let elapsed;
export const bootCompleted=()=>{elapsed=Math.min(Math.round(performance.now()),600000);};

export function reportView(){
 return `<div class="narrow"><div class="page-head"><div><h1>Góp ý cho MEW</h1><p>Cho Mew biết bạn gặp khó khăn ở bước nào. Tránh đính kèm thông tin cá nhân.</p></div></div>
 <form id="alpha-report" class="panel">
 <label>Chủ đề<select name="category">${Object.entries(names).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></label>
 <label>Nội dung<textarea name="message" rows="5" required minlength="5" maxlength="1000" placeholder="Mình đang ở bài nào? Điều gì đã xảy ra?"></textarea></label>
 ${signedIn()?`<label class="metrics-opt"><input type="checkbox" name="speed">Đính kèm thời gian mở ứng dụng (${elapsed??0} ms)</label>`:''}
 <button type="submit" class="btn primary">${icon('chat')}${signedIn()?'Gửi góp ý':'Sao chép nội dung'}</button>
 <p role="status" class="helper">${signedIn()?'Nội dung sẽ được lưu trong hệ thống MEW.':'Cần đăng nhập để gửi góp ý. Bạn có thể sao chép nội dung trước.'}</p></form>
 ${signedIn()?'<section class="report-history" id="my-reports"><h2>Góp ý gần nhất của bạn</h2><div></div></section>':''}</div>`;
}
export async function loadReports(){
 const target=document.querySelector('#my-reports div');
 if(!target)return;
 try{
  const response=await fetch('/api/reports',{cache:'no-store',headers:learnerHeader()});
  if(!response.ok)throw Error();
  const {reports}=await response.json();
  target.innerHTML=reports.map(r=>`<article class="panel"><b>${esc(names[r.category])}</b><small>${new Date(r.created_at*1000).toLocaleString('vi-VN')}${r.elapsed_ms!=null?' · '+r.elapsed_ms+' ms':''}</small><p>${esc(r.content)}</p></article>`).join('')||'<p class="helper">Bạn chưa gửi góp ý nào.</p>';
 }catch{target.textContent='Chưa tải được lịch sử góp ý. Thử mở lại trang này.';}
}
export function bindReports(){
 let pending;
 document.addEventListener('submit',async e=>{
  const form=e.target;
  if(form.id!=='alpha-report')return;
  e.preventDefault();
  const status=form.querySelector('[role=status]'),btn=form.querySelector('button');
  if(btn.disabled)return;
  const content=form.elements.message.value.trim(),category=form.elements.category.value;
  if(content.length<5){status.textContent='Nhập ít nhất 5 ký tự.';return;}
  if(!signedIn()){
   try{await navigator.clipboard.writeText(names[category]+' · '+content);status.textContent='Đã sao chép.';}
   catch{form.elements.message.select();status.textContent='Hãy chọn Sao chép trên thiết bị.';}
   return;
  }
  const data={content,category,elapsed_ms:form.elements.speed.checked?elapsed:null};
  const key=JSON.stringify(data);
  if(key!==pending?.key)pending={key,ticket:crypto.randomUUID()};
  btn.disabled=true;
  status.textContent='Đang gửi…';
  try{
   const res=await fetch('/api/reports',{method:'POST',headers:{...learnerHeader(),'content-type':'application/json'},body:JSON.stringify({...data,ticket:pending.ticket})});
   if(res.status===429){status.textContent='Bạn đã gửi đủ 20 góp ý trong 24 giờ. Hãy thử lại sau.';return;}
   if(!res.ok)throw Error();
   pending=null;
   if(form.elements.message.value.trim()===content)form.reset();
   status.textContent='Đã nhận góp ý của bạn. Cảm ơn bạn!';
   if(form.isConnected)await loadReports();
  }catch{status.textContent='Chưa gửi được góp ý. Giữ nội dung và thử lại.';}
  finally{btn.disabled=false;}
 });
}
