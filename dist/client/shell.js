import {icon,esc} from './ui.js';
import {authLabel,profile,signedIn} from './account.js';
import {courses} from './course.mjs';
import {currentTitle,resumeLanguage} from './languages.js';
import {print} from './postcards.js';

const $=s=>document.querySelector(s);
const mobile=matchMedia('(max-width: 800px)');
const tracks=Object.keys(courses);
function drawer(open){
 document.body.classList.toggle('drawer',open);
 $('#sidebar').inert=mobile.matches&&!open;
 $('.workspace').inert=mobile.matches&&open;
 $('#toolbar [data-menu]').setAttribute('aria-expanded',String(open));
 if(open)$('#sidebar [data-menu]').focus();
}
mobile.addEventListener('change',()=>drawer(false));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(document.body.classList.contains('drawer')){drawer(false);$('#toolbar [data-menu]').focus();}
 $('#switcher details')?.removeAttribute('open');
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-menu]')){
  if(mobile.matches)drawer(!document.body.classList.contains('drawer'));
  else document.documentElement.classList.toggle('compact');
 }
 if(e.target.closest('a'))drawer(false);
 if(!e.target.closest('#switcher')||e.target.closest('a'))$('#switcher details')?.removeAttribute('open');
});
export function shell([page],streak){
 const p=profile(),t=p.track;
 const area=({word:'vocab',review:'vocab',lesson:'skills',skill:'skills',unit:'skills',quiz:'exams',courses:'plan'})[page]||page;
 const nav=([key,g,name])=>`<a href="#${key}" title="${esc(name)}" ${area===key?'class="on" aria-current="page"':''}>${icon(g)}<span>${esc(name)}</span></a>`;
 const items=[['home','home','Trang chủ'],['plan','route','Lộ trình'],['vocab','cards','Từ vựng'],['skills','book','Luyện kỹ năng']];
 if(t==='toeic')items.push(['dictation','headphone','Chép chính tả']);
 items.push(['exams','flag','Luyện đề']);
 if(t==='aptis')items.push(['keys','list','Key Aptis'],['studio','mic','Nói và viết']);
 items.push(['progress','chart','Tiến độ']);
 $('#nav').innerHTML=items.map(nav).join('')+`<div class="nav-label">Khóa học</div>${tracks.map(k=>`<a href="#plan/${k}" class="shortcut ${t===k?'current':''}" title="${courses[k].title}"><i>${{toeic:'T',aptis:'A',hsk:'中',jlpt:'あ'}[k]}</i><span>${courses[k].title}</span></a>`).join('')}`;
 $('#base').innerHTML=nav(['settings','sliders','Cài đặt'])+nav(['account','user',signedIn()?authLabel():'Hồ sơ học tập'])+(signedIn()?'':'<a class="signin" href="#login" title="Đăng nhập">'+icon('user')+'<span>Đăng nhập</span></a>');
 document.querySelectorAll('[data-menu].quiet').forEach(el=>el.innerHTML=icon('sidebar'));
 $('#switcher').innerHTML=`<details><summary>${icon('globe')}<span>${currentTitle(p)}</span><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary><div>${tracks.map(k=>`<a href="#plan/${k}">${currentTitle(p,k)}${k===t?icon('check'):''}</a>`).join('')}</div></details>`;
 $('#activity').innerHTML=`<a href="#progress" title="Chuỗi ngày học">${icon('fire')} ${streak} ngày</a><a href="#settings" aria-label="Tùy chỉnh giao diện" class="quiet">${icon('sliders')}</a>`;
 document.body.classList.toggle('auth-screen',page==='login'&&!signedIn());
 drawer(false);
}
export function dashboard(pathway,weeklyCard){
 const p=profile(),t=p.track;
 const info=t==='toeic'?pathway.resume():resumeLanguage(p);
 const pc=Math.round(info.done/info.total*100);
 const cards=[['Tiếng Anh','English',['toeic','aptis']],['Tiếng Trung','中文',['hsk']],['Tiếng Nhật','日本語',['jlpt']]];
 const quick=t==='toeic'?[['vocab','cards','Từ vựng','600 từ theo chủ đề'],['skills','book','Bốn kỹ năng','48 bài tình huống'],['exams','flag','Luyện đề','Đề ngắn và đề 200 câu']]:
 [['vocab','cards','Từ vựng','Từ và câu ví dụ'],['skills','mic','Luyện kỹ năng','Nghe, đọc, nói và viết'],t==='aptis'?['keys','list','Key Aptis','408 mục tra cứu']:['exams','flag','Kiểm tra','7 câu mỗi bài']];
 return `<section class="welcome"><h1>${p.name?'Chào '+esc(p.name)+'!':'Hôm nay bạn muốn học gì?'}</h1>
 <p>Chọn ngôn ngữ và kỳ thi để bắt đầu lộ trình của bạn.</p></section>
 <div class="postcards">${cards.map(([name,native,keys],i)=>`<section class="postcard c${i}">${print(i)}
 <h2><a href="#plan/${keys.includes(t)?t:keys[0]}">${name}</a></h2>
 <span>${native}</span><div>${keys.map(k=>`<a href="#plan/${k}" aria-label="Học ${courses[k].title}">${k==='aptis'?'Aptis':courses[k].title}</a>`).join('')}</div></section>`).join('')}</div>
 <div class="today-grid"><section class="panel resume"><div class="row-between"><h2>${icon('route')} Lộ trình hiện tại</h2><a href="#plan" class="textlink">Xem lộ trình</a></div>
 <h3>${currentTitle(p)}</h3><p>${esc(info.title)}</p><div class="progress-line"><progress value="${info.done}" max="${info.total}" aria-label="Tiến độ"></progress>${pc}%</div>
 <div class="actions"><a href="#${info.url}" class="btn primary">${icon('play')}${pc===100?'Xem lại':info.done?'Học tiếp':'Bắt đầu học'}</a>
 ${t==='toeic'?'<a href="#exams/set/placement" class="btn">Kiểm tra đầu vào</a>':''}</div></section>${weeklyCard()}</div>
 <section class="quick"><h2>Luyện nhanh</h2><div>${quick.map(([url,g,title,desc])=>`<a href="#${url}"><i>${icon(g)}</i><span><b>${title}</b><small>${desc}</small></span></a>`).join('')}</div></section>`;
}
