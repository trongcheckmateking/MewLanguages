import {hskHome,hskContinuation} from './hsk.js';
import {beginnerPath} from './intro.js';
import {languageInfo,languageOf} from './targets.mjs';
import {icon,esc} from './ui.js';
import {authLabel,profile,signedIn} from './account.js';
import {courses} from './course.mjs';
import {currentTitle,resumeLanguage} from './languages.js';
import {print} from './postcards.js';

const $=s=>document.querySelector(s);
const mobile=matchMedia('(max-width: 800px)');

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
export function navigation(page,tab){
 const p=profile(),t=p.track,lang=languageOf(t),info=languageInfo[lang],home=page==='home';
 const area=(page==='hsk'&&tab==='home')?'learn/zh':(page==='vocab'&&t==='hsk')?'hsk/vocab':page==='hsk'?('hsk/'+({study:'vocab',quiz:'vocab',ear:'vocab',pinyin:'vocab',listen:'listen',sentence:'listen',pattern:'grammar',saved:'review'}[tab]||tab)):page==='learn'?'learn/'+lang:page==='start'?'start/'+lang:({word:'vocab',review:'vocab',lesson:'skills',skill:'skills',drill:'skills',unit:'skills',quiz:'exams',courses:'plan'})[page]||page;
 const nav=([key,g,name])=>`<a href="#${key}" title="${esc(name)}" ${area===key?'class="on" aria-current="page"':''}>${icon(g)}<span>${esc(name)}</span></a>`;
 const items=[['home','home','Trang chủ']];
 if(!home){
   items.push(['learn/'+lang,'globe',info.title],['start/'+lang,'grid',({zh:'Pinyin và ghép chữ',ja:'Kana và ghép chữ',en:'ABC và ghép âm'})[lang]],['plan','route','Lộ trình'],['vocab','cards','Từ vựng'],['skills','book','Luyện kỹ năng'],['coach','target','Luyện theo mục tiêu']);
   if(t==='hsk')items.splice(4,1,['hsk/vocab','cards','Từ vựng HSK'],['hsk/write','edit','Viết chữ Hán'],['hsk/roots','grid','Bộ thủ'],['hsk/listen','headphone','Nghe chép'],['hsk/grammar','book','Ngữ pháp'],['hsk/review','repeat','Ôn tập và từ đã lưu'],['hsk/check','target','Kiểm tra nhanh']);
   if(t==='toeic')items.push(['dictation','headphone','Chép chính tả']);
   items.push(['exams','flag','Luyện đề']);
   if(t==='aptis')items.push(['keys','list','Key Aptis'],['studio','mic','Nói và viết']);
   items.push(['progress','chart','Tiến độ']);
 }
 const side=items.map(nav).join('')+(home?'':`<div class="nav-label">${info.title}</div>`+info.tracks.map(k=>`<a href="#plan/${k}" class="shortcut ${t===k?'current':''}" title="${courses[k].title}"><i>${{toeic:'T',aptis:'A',hsk:'中',jlpt:'あ'}[k]}</i><span>${courses[k].title}</span></a>`).join(''));
 const top=home?'':`<a href="#learn/${lang}" class="where">${icon('globe')}<span>${info.title}</span><small>${currentTitle(p).split(' · ').pop()}</small></a>`;
 return {side,top,nav};
}
export function shell([page,tab],streak){
 const {side,top,nav}=navigation(page,tab);
 $('#nav').innerHTML=side;
 $('#base').innerHTML=nav(['settings','sliders','Cài đặt'])+nav(['account','user',signedIn()?authLabel():'Hồ sơ học tập'])+(signedIn()?'':'<a class="signin" href="#login" title="Đăng nhập">'+icon('user')+'<span>Đăng nhập</span></a>');
 document.querySelectorAll('[data-menu].quiet').forEach(el=>el.innerHTML=icon('sidebar'));
 $('#switcher').innerHTML=top;
 $('#activity').innerHTML=`<a href="#${page==='home'?'account':'progress'}" title="Chuỗi ngày học">${icon('fire')} ${streak} ngày</a><a href="#settings" aria-label="Tùy chỉnh giao diện" class="quiet">${icon('sliders')}</a>`;
 document.body.classList.toggle('auth-screen',page==='login'&&!signedIn());
 drawer(false);
}
function continuation(pathway,weeklyCard,home){
 const p=profile(),t=p.track,lang=languageOf(t);
 const info=t==='toeic'?pathway.resume():t==='hsk'?hskContinuation(p.levels.hsk):resumeLanguage(p);
 const pc=info.total?Math.min(info.done<info.total?99:100,Math.round(info.done/info.total*100)):0;
 return `<div class="today-grid"><section class="panel resume"><div class="row-between"><h2>${icon('route')} ${home?'Học tiếp':'Tiến độ của bạn'}</h2><a href="#${home?'learn/'+lang:'plan'}" class="textlink">${home?languageInfo[lang].title:'Lộ trình'}</a></div>
 <h3>${currentTitle(p)}</h3><p>${esc(info.title)}</p><div class="progress-line"><progress value="${info.done}" max="${info.total}" aria-label="Tiến độ"></progress>${pc}%</div>
 <div class="actions"><a href="#${home&&t!=='hsk'?'learn/'+lang:info.url}" class="btn primary">${icon('play')}${info.action||(home?'Vào học':pc===100?'Xem lại':info.done?'Học tiếp':'Bắt đầu học')}</a>
 ${!home&&t==='toeic'?'<a href="#exams/set/placement" class="btn">Kiểm tra đầu vào</a>':''}</div></section>${weeklyCard()}</div>`;
}
export function dashboard(pathway,weeklyCard){
 const p=profile();
 return `<section class="welcome"><h1>${p.name?'Chào '+esc(p.name)+'!':'Hôm nay bạn muốn học gì?'}</h1>
 <p>Chọn ngôn ngữ để mở góc học của bạn.</p></section>
 <div class="postcards">${Object.entries(languageInfo).map(([lang,{title,native,tracks,art}])=>`<a class="postcard c${art}" href="#learn/${lang}">${print(art)}
 <h2>${title}</h2><span>${native}</span><div>${tracks.map(k=>`<span>${k==='aptis'?'Aptis':courses[k].title}</span>`).join('')}</div></a>`).join('')}</div>
 ${continuation(pathway,weeklyCard,true)}`;
}
export function languageHome(pathway,weeklyCard){
 const p=profile(),t=p.track,lang=languageOf(t),info=languageInfo[lang];
 if(t==='hsk')return hskHome(p.levels.hsk);
 const shortcuts=t==='toeic'?[['vocab','cards','Từ vựng','600 từ theo chủ đề'],['skills','book','Bốn kỹ năng','48 bài tình huống'],['exams','flag','Luyện đề','Đề ngắn và đề 200 câu']]:
 [['skills','book','Luyện kỹ năng',t==='jlpt'?'Kana, Kanji, ngữ pháp, đọc và nghe':t==='hsk'?'Pinyin, nghe, đọc và viết':'Nghe, đọc và ngữ pháp'],['vocab','cards','Từ vựng','Nghe từ và đặt câu'],t==='aptis'?['keys','list','Key Aptis','Luyện chọn đáp án và tra cứu 408 key']:['exams','flag','Kiểm tra','7 câu mỗi bài']];
 return `<section class="postcard language-banner c${info.art} room-cover">${print(info.art)}<span>${info.native}</span><h1>${info.title}</h1>
 <div><a class="room-start" href="#start/${lang}">${icon('play')} ${{zh:'Bắt đầu với Pinyin',ja:'Bắt đầu với Hiragana',en:'Bắt đầu với ABC'}[lang]}</a>${info.tracks.map(k=>`<a href="#plan/${k}">${courses[k].title}</a>`).join('')}</div></section>
 ${beginnerPath(lang)}
 <div class="room-title"><h2>Lộ trình luyện thi</h2><a href="#home" class="textlink">Đổi ngôn ngữ</a></div>
 <section class="path-options">${info.tracks.map(k=>`<a href="#plan/${k}" class="panel"><b>${courses[k].title}</b><span>${({toeic:'0 đến 990 · 5 khoảng điểm',aptis:'A1 đến B2 · Aptis ESOL General',hsk:'HSK 1 đến 6 và nhóm 7–9',jlpt:'N5 đến N1'})[k]}</span><small>${currentTitle(p,k).split(' · ').pop()} · Mở lộ trình</small></a>`).join('')}
 <a class="panel tutor-link" href="#coach"><b>${icon('target')} Luyện theo mục tiêu</b><span>${lang==='en'?'Nói, viết và từ vựng theo cấp A1–B2':'Nói, viết và đặt câu theo cấp đang học'}</span><small>Chọn kỹ năng và nhận gợi ý</small></a></section>
 <section class="quick"><h2>Luyện nhanh</h2><div>${shortcuts.map(([url,g,title,desc])=>`<a href="#${url}"><i>${icon(g)}</i><span><b>${title}</b><small>${desc}</small></span></a>`).join('')}</div></section>
 ${continuation(pathway,weeklyCard,false)}`;
}
