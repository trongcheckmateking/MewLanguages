import {hskHome,hskContinuation} from './hsk.js';
import {beginnerPath} from './intro.js';
import {languageInfo,languageOf} from './targets.mjs';
import {icon,esc,dayKey} from './ui.js';
import {mascot,chessScape} from './scenes.js';
import {historyList} from './quick.js';
import {journey,recentInfo} from './journey.js';
import {sessionInfo,isLevel} from './sentence-model.mjs';
import {packs} from './packs.mjs';
import {authLabel,profile,signedIn,readDoc} from './account.js';
import {courses,levelOf} from './course.mjs';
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
 const area=page==='board'&&tab?'board/italian':(page==='hsk'&&tab==='home')?'learn/zh':(page==='vocab'&&t==='hsk')?'hsk/vocab':page==='hsk'?('hsk/'+({study:'vocab',quiz:'vocab',ear:'vocab',pinyin:'vocab',listen:'listen',sentence:'listen',pattern:'grammar',saved:'review'}[tab]||tab)):page==='learn'?'learn/'+lang:page==='start'?'start/'+lang:({word:'vocab',review:'vocab',lesson:'skills',skill:'skills',drill:'skills',unit:'skills',quiz:'exams',courses:'plan'})[page]||page;
 const nav=([key,g,name])=>`<a href="#${key}" title="${esc(name)}" ${(area===key||page==='sentences'&&key==='sentences/'+tab||page==='mentor'&&key==='mentor/'+tab||page==='sprint'&&key==='sprint/'+tab)?'class="on" aria-current="page"':''}>${icon(g)}<span>${esc(name)}</span></a>`;
 const items=[['home','home','Trang chủ']];
 const common=['pet','offline','home','quick','overview','saved','activity','settings','login','account','transfer','report'].includes(page);
 if(common||page==='goals'&&!tab){
   items.push(['mentor','spark','Gia sư Mew'],['goals','target','Mục tiêu'],['pet','fire','Mew và XP'],['offline','download','Học ngoại tuyến'],['quick','zap','Học nhanh'],['saved','bookmark','Bài đã lưu'],['activity','history','Lịch sử học']);
   const label=items.find(([id])=>page===id)?.[2]||({settings:'Cài đặt',account:'Hồ sơ',transfer:'Chuyển tiến độ',login:'Đăng nhập',report:'Góp ý',overview:'Tổng quan tài khoản'})[page];
   return {side:items.map(nav).join(''),top:`<span class="hub-where">${label}</span>`,nav};
 }
 if(['goals','checkup','talk','arena','endgame'].includes(page)){
   const subject=page==='endgame'||tab==='chess'?'chess':Object.hasOwn(courses,tab)?tab:t;
   const chess=subject==='chess',name=chess?'Cờ vua':courses[subject].title;
   items.push([chess?'chess':'learn/'+languageOf(subject),chess?'chess':'globe',name],['goals/'+subject,'target','Mục tiêu'],['checkup/'+subject,'chart','Kiểm tra'],chess?['endgame/chess','chess','Tàn cuộc']:['talk/'+subject,'mic','Nói và viết'],['arena/'+subject,'user','Phòng hai người'],['mentor/'+subject,'spark','Gia sư Mew']);
   return {side:items.map(nav).join(''),top:`<span class="hub-where">${name}</span>`,nav};
 }
 if(page==='mentor'){
   const track=['chess','toeic','aptis','hsk','jlpt'].includes(tab)?tab:t;
   const focus=track==='chess'?'chess':'learn/'+languageOf(track);
   items.push([focus,track==='chess'?'chess':'globe',track==='chess'?'Cờ vua':languageInfo[languageOf(track)].title],['mentor/'+track,'spark','Gia sư Mew']);
   return {side:items.map(nav).join(''),top:'<span class="hub-where">Gia sư Mew</span>',nav};
 }
 if(page==='chess'||page==='board'||page==='sprint'){
   const pack=page==='sprint'&&Object.hasOwn(packs,tab)?packs[tab]:null;
   const board=page==='chess'||page==='board'||pack?.track==='chess';
   const code=board?'':languageOf(pack?.track||'toeic'),label=board?'Cờ vua':languageInfo[code].title;
   const url=board?'chess':'learn/'+code;
   items.push([url,board?'chess':'globe',label]);
   if(board)items.push(['goals/chess','target','Mục tiêu'],['endgame/chess','chess','Luyện tàn cuộc'],['arena/chess','user','Đấu trực tuyến'],['board','chess','Bàn cờ tập luyện'],['board/italian','book','Học khai cuộc']);
   items.push(['mentor/'+(pack?.track||'chess'),'spark','Gia sư Mew']);
   if(pack&&!board)items.push(['sentences/'+pack.level,'headphone','Nghe và ghép câu']);
   for(const [id,v] of Object.entries(packs))if(board?v.track==='chess':v.track===pack?.track)items.push(['sprint/'+id,'zap',v.title]);
   return {side:items.map(nav).join(''),top:`<a href="#${url}" class="where">${icon(board?'chess':'globe')}<span>${label}</span></a>`,nav};
 }
 if(!home){
   items.push(['learn/'+lang,'globe',info.title],['mentor/'+t,'spark','Gia sư Mew'],['start/'+lang,'grid',({zh:'Pinyin và ghép chữ',ja:'Kana và ghép chữ',en:'ABC và ghép âm'})[lang]],['plan','route','Lộ trình'],['vocab','cards','Từ vựng'],['skills','book','Luyện kỹ năng'],['coach','target','Luyện theo mục tiêu']);
   if(t==='hsk')items.splice(5,1,['hsk/vocab','cards','Từ vựng HSK'],['hsk/write','edit','Viết chữ Hán'],['hsk/roots','grid','Bộ thủ'],['hsk/listen','headphone','Nghe chép'],['hsk/grammar','book','Ngữ pháp'],['hsk/review','repeat','Ôn tập và từ đã lưu'],['hsk/check','target','Kiểm tra nhanh']);
   items.splice(3,0,['goals/'+t,'target','Mục tiêu và kiểm tra'],['talk/'+t,'mic','Đối thoại và viết lại'],['arena/'+t,'user','Phòng hai người']);
   items.splice(8,0,['sentences/'+levelOf(p),'headphone','Nghe và ghép câu']);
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
 document.body.dataset.page=page;
 $('#nav').innerHTML=side;
 const pocket=$('#pocket');
 if(pocket){
   const p=profile(),chess=tab==='chess'||page==='endgame'||page==='board'||page==='chess'||page==='sprint'&&packs[tab]?.track==='chess'||page==='mentor'&&tab==='chess';
   const general=['goals','pet','offline','home','quick','saved','activity','account','login','settings','transfer','overview','report'].includes(page);
   const track=chess?'chess':general?journey().recent[0]?.track||p.track:p.track;
   const routes=[['home','home','Trang chủ'],general?['quick','zap','Học nhanh']:chess?['board','chess','Bàn cờ']:['sentences/'+levelOf(p),'headphone','Ghép câu'],['mentor/'+track,'chat','Gia sư'],['account','user','Hồ sơ']];
   pocket.innerHTML=routes.map(([url,g,title])=>`<a href="#${url}" ${url.split('/')[0]===page?'aria-current="page"':''}>${icon(g)}<span>${title}</span></a>`).join('');
   pocket.hidden=['exams','dictation','lesson','drill','quiz','transfer','login'].includes(page);
 }
 $('#base').innerHTML=nav(['report','chat','Góp ý'])+nav(['settings','sliders','Cài đặt'])+nav(['account','user',signedIn()?authLabel():'Hồ sơ học tập'])+(signedIn()?'':'<a class="signin" href="#login" title="Đăng nhập">'+icon('user')+'<span>Đăng nhập</span></a>');
 document.querySelectorAll('[data-menu].quiet').forEach(el=>el.innerHTML=icon('sidebar'));
 $('#switcher').innerHTML=top;
 const progressUrl=['home','overview','mentor','quick','saved','activity','settings','account','transfer','report'].includes(page)?'activity':page==='chess'||page==='board'||page==='sprint'&&packs[tab]?.track==='chess'?'chess':page==='sprint'?'home':'progress';
 $('#activity').innerHTML=`<a href="#${progressUrl}"  class="streak-count" title="Chuỗi ngày học">${icon('fire')} ${streak} ngày</a><a href="#settings" aria-label="Tùy chỉnh giao diện" class="quiet">${icon('sliders')}</a><a href="#account" class="hub-profile" aria-label="Tài khoản của bạn">${profile().name?esc(Array.from(profile().name.trim())[0]?.toUpperCase()):icon('user')}</a>`;
 document.body.classList.toggle('auth-screen',page==='login'&&!signedIn());
 drawer(false);
}
function continuation(pathway,weeklyCard,home){
 const p=profile(),t=p.track,lang=languageOf(t);
 const info=t==='toeic'?pathway.resume():t==='hsk'?hskContinuation(p.levels.hsk):resumeLanguage(p);
 const pc=info.total?Math.min(info.done<info.total?99:100,Math.round(info.done/info.total*100)):0;
 return `<div class="today-grid"><section class="panel resume"><div class="row-between"><h2>${icon('route')} ${home?'Học tiếp':'Tiến độ bài học'}</h2><a href="#${home?'learn/'+lang:'plan'}" class="textlink">${home?languageInfo[lang].title:'Lộ trình'}</a></div>
 <h3>${currentTitle(p)}</h3><p>${esc(info.title)}</p><div class="progress-line"><progress value="${info.done}" max="${info.total}" aria-label="Tiến độ"></progress>${t==='jlpt'||t==='aptis'?info.done+'/'+info.total+' bài':pc+'%'}</div>
 <div class="actions"><a href="#${home&&t!=='hsk'?'learn/'+lang:info.url}" class="btn primary">${icon('play')}${info.action||(home?'Vào học':pc===100?'Xem lại':info.done?'Học tiếp':'Bắt đầu học')}</a>
 ${!home&&t==='toeic'?'<a href="#exams/set/placement" class="btn">Kiểm tra đầu vào</a>':''}</div></section>${weeklyCard()}</div>`;
}
export function dashboard(pathway,weeklyCard){
 const p=profile(),d=journey(),step=d.recent[0],last=step?recentInfo(step,d):null;
 const level=currentTitle(p);
 const chinese=p.track==='hsk'?hskContinuation(p.levels.hsk):null;
 const legacy=!last&&chinese&&(chinese.done||readDoc('hsklab')?.pending?.[p.levels.hsk]);
 const active=readDoc('exams')?.active;
 const hero=last|| (active?{detail:'TOEIC · Bài đang làm',title:active.title}:
   legacy?{detail:level,title:'Ôn tập từ vựng'}:null);
 const href=last?'resume/0':active?'exams/run':legacy?chinese.url:'quick';
 const focus=step?.track||p.track,practiceLevel=isLevel(step?.level)?step.level:levelOf(p);
 const studyInfo=sessionInfo(practiceLevel,readDoc('sentences')?.[practiceLevel],dayKey());
 const activity=focus==='chess'?['board/italian','chess','Học khai cuộc','6 bài mẫu · Tự đi hoặc xem từng nước']:
   ['sentences/'+practiceLevel,'headphone','Nghe và ghép câu',courses[focus].title+' · '+courses[focus].levels.find(v=>v.id===practiceLevel)?.name+' · '+(studyInfo.due.length?studyInfo.due.length+' câu cần ôn':studyInfo.count+'/4 câu đã học')];
 const welcome=p.name?'Chào '+p.name+'!':'Hôm nay học gì?';
 const tiles=[['learn/en','Tiếng Anh','TOEIC · Aptis'],['learn/zh','Tiếng Trung','HSK 1–9'],['learn/ja','Tiếng Nhật','JLPT N5–N1'],['chess','Cờ vua','Luyện thế · Đấu máy']];
 return `<div class="mew-hub">
 <section class="journey-hero">${mascot()}<div class="hero-copy">
 <p class="hero-kicker">${icon(hero?'route':'clock')}${hero?esc(hero.detail):'5 phút cùng Mew'}</p>
 <h1>${esc(hero?hero.title:welcome)}</h1>
 <p>${legacy&&!active?esc(chinese.title):hero?(hero.done?'Xem lại cách giải hoặc luyện lại câu sai.':'Quay lại bài gần nhất của bạn.'):'Khởi động với một bài học ngắn theo chủ đề.'}</p>
 <a class="hero-play" href="#${href}">${icon('play')}${hero?(hero.done?'Xem kết quả':'Học tiếp'):'Học nhanh'}</a>
 </div></section>
 <a class="ac-banner" href="#goals"><span>${icon('target')}<strong>${Object.keys(readDoc('goals')||{}).length?'Lịch học và mục tiêu của bạn':'Bắt đầu từ đâu?'}</strong></span><span>Chọn trình độ hoặc kiểm tra nhanh →</span></a>
 <div class="hub-section"><h2>Chọn môn học</h2></div>
 <div class="subject-grid">${tiles.map(([url,title,label],i)=>`<a class="subject-tile landscape-${i}" href="#${url}" aria-label="${title} · ${label}">
 <div class="tile-art">${i===3?chessScape():print(i)}</div>
 <div class="tile-label"><h3>${title}</h3><p>${label}</p></div></a>`).join('')}</div>
 <div class="practice-row"><a class="mentor-ribbon" href="#mentor/${focus}"><span class="mentor-spark">${icon('chat')}</span><span><b>Gia sư Mew</b><small>Gợi ý bài ôn và lịch học ${p.minutes} phút hôm nay</small></span></a>
 <a class="mentor-ribbon" href="#${activity[0]}"><span class="mentor-spark">${icon(activity[1])}</span><span><b>${activity[2]}</b><small>${esc(activity[3])}</small></span></a></div>
 <div class="hub-bottom">${weeklyCard()}<section class="panel latest">
 <div class="widget-head"><h2>${icon('clock')}Gần đây</h2>${d.recent.length?'<a href="#activity" class="textlink">Xem tất cả</a>':''}</div>
 ${d.recent.length?historyList(2):`<div class="nothing"><p>${hero?'Bài học gần nhất của bạn đã sẵn sàng.':'Bắt đầu một bài để lưu lại vị trí đang học.'}</p>
 ${readDoc('plan')?`<a href="#plan/${p.track}" class="textlink">${esc(level)} · Xem lộ trình</a>`:'<a href="#quick" class="textlink">Xem các bài học nhanh</a>'}</div>`}
 </section></div>
 </div>`;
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
 <section class="path-options">${info.tracks.map(k=>`<a href="#plan/${k}" class="panel"><b>${courses[k].title}</b><span>${({toeic:'0 đến 990 · 5 khoảng điểm',aptis:'A1 đến C1 · Aptis ESOL General',hsk:'HSK 1 đến 6 và nhóm 7–9',jlpt:'N5 đến N1'})[k]}</span><small>${currentTitle(p,k).split(' · ').pop()} · Mở lộ trình</small></a>`).join('')}
 <a class="panel tutor-link" href="#coach"><b>${icon('target')} Luyện theo mục tiêu</b><span>${lang==='en'?'Nói, viết và từ vựng theo cấp A1–C1':'Nói, viết và đặt câu theo cấp đang học'}</span><small>Chọn kỹ năng và nhận gợi ý</small></a></section>
 <section class="quick"><h2>Luyện nhanh</h2><div>${shortcuts.map(([url,g,title,desc])=>`<a href="#${url}"><i>${icon(g)}</i><span><b>${title}</b><small>${desc}</small></span></a>`).join('')}</div></section>
 <div class="actions section"><a class="btn" href="#sentences/${levelOf(p)}">${icon('headphone')} Nghe và ghép câu</a>${Object.entries(packs).filter(([,v])=>info.tracks.includes(v.track)&&v.level===levelOf(p,v.track)).map(([key,v])=>`<a class="btn" href="#sprint/${key}">${icon('zap')}${v.label} · ${v.title}</a>`).join('')}</div>
 ${continuation(pathway,weeklyCard,false)}`;
}
