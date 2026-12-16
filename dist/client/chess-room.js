import {readDoc,saveDoc} from './account.js';
import {square,side,legal,play,code,replay,check,ending,names,recommend} from './chess-engine.mjs';
import {chessIcon} from './quick.js';
import {checkpoint} from './journey.mjs';
import {journey} from './journey.js';
import {icon,toast} from './ui.js';

const modes={easy:'Máy · Dễ',coach:'Máy · Tập trung',duo:'Hai người'};
const color=p=>p===1?'Trắng':'Đen';
const fresh=mode=>({mode,moves:[],updated:Date.now()});
const piece=p=>names[p.toLowerCase()]+' '+color(side(p)).toLowerCase();
function describe(s,m){
 const p=s.board[m.from].toLowerCase(),dest=square(m.to);
 if(p==='k'&&Math.abs(m.to-m.from)===2)return 'Nhập thành để đưa vua vào vị trí an toàn hơn.';
 if(check(play(s,m)))return 'Nước này chiếu vua đối phương. Hãy kiểm tra xem đối thủ có thể bắt lại quân chiếu không.';
 if(s.board[m.to]!=='.'||p==='p'&&s.ep===m.to)return 'Có thể bắt quân ở '+dest+'. Hãy tính nước bắt lại của đối thủ trước khi quyết định.';
 if('nb'.includes(p)&&[0,7].includes(m.from>>3))return 'Đưa quân nhẹ ra khỏi hàng cuối để có thêm ô hoạt động.';
 if('d4 e4 d5 e5'.includes(dest))return 'Kiểm soát trung tâm giúp quân của bạn tiếp cận cả hai cánh.';
 return 'Thử hình dung nước đáp trả của đối thủ và kiểm tra các quân đang bị đe dọa.';
}

export function mountBoard(root,log){
 let game=readDoc('chess')||fresh('easy');
 let selected=null,reverse=false,hint=null,promote=null,confirmNew=false,engineTimer;
 let state,moves,end,bot;
 const draw=()=>{
   clearTimeout(engineTimer);
   const {s,history,repeats}=replay(game.moves);state=s;
   moves=legal(s);end=ending(s,repeats,moves)||(history.length>=500?'Đã đạt giới hạn 500 lượt của phòng tập':'');
   bot=!end&&game.mode!=='duo'&&s.turn===-1;
   const last=history.at(-1),threat=check(s);
   const options=moves.filter(m=>m.from===selected);
   const title=end||(bot?'Máy đang tính…':color(s.turn)+' đi'+(threat?' · Đang bị chiếu':''));
   const cells=s.board.map((_,i)=>{
     const idx=reverse?63-i:i,p=s.board[idx],position=square(idx),can=options.some(m=>m.to===idx);
     const classes=['square',((idx>>3)+idx)%2?'blue-square':'pale-square'];
     if(last&&(last.from===idx||last.to===idx))classes.push('was-moved');
     if(idx===selected||hint?.from===idx)classes.push('at-source');
     if(can)classes.push(p==='.'?'can-step':'can-take');
     if(threat&&p.toLowerCase()==='k'&&side(p)===s.turn)classes.push('in-check');
     if(idx===hint?.to)classes.push('suggested');
     const desc=position+(p==='.'?' trống':' '+piece(p))+(can?' · Có thể đi tới':'');
     return `<button class="${classes.join(' ')}" aria-label="${desc}" aria-pressed="${idx===selected}" data-cell="${idx}" ${end||bot||promote||confirmNew?'disabled':''}>
       ${p==='.'?'':chessIcon(p.toUpperCase(),side(p)<0)}
       ${i%8?'':'<span class="rank">'+position[1]+'</span>'}${i<56?'':'<span class="file">'+position[0]+'</span>'}</button>`;
   }).join('');
   const list=history.map((m,i)=>`<span>${i%2?'':'<b>'+(i/2+1)+'.</b>'}${square(m.from)}–${square(m.to)}${m.promo?.toUpperCase()||''}</span>`).join('');
   const prompts=promote?`<div class="promotions"><b>Phong tốt thành</b>${promote.map(m=>`<button class="btn" data-promote="${m.promo}">${names[m.promo]}</button>`).join('')}<button class="textlink" data-board="cancel">Hủy</button></div>`:
    confirmNew?`<div class="new-game"><p>Ván mới sẽ thay ván đang lưu. Bắt đầu lại?</p><div class="actions"><button data-board="yes" class="btn primary">Bắt đầu ván mới</button><button data-board="cancel" class="btn">Hủy</button></div></div>`:'';
   root.innerHTML=`<header class="fast-top"><div><a href="#chess" class="textlink">Phòng cờ vua</a><h1>Bàn cờ tập luyện</h1></div>
    <a class="btn" href="#mentor/chess">${icon('chat')} Gia sư Mew</a></header>
    <div class="game-layout"><section>
     <div class="game-players"><b>${reverse?'Trắng':game.mode==='duo'?'Đen':'Máy · Đen'}</b>
      <span aria-live="polite" class="move-turn">${title}</span></div>
     <div role="group" class="mini-board live-board" aria-label="Bàn cờ vua">${cells}</div>
     <div class="game-players"><b>${reverse?(game.mode==='duo'?'Đen':'Máy · Đen'):'Trắng'}</b><button data-board="flip" class="textlink">${icon('repeat')} Xoay bàn</button></div>
    </section><aside class="game-tools">
     <div class="panel"><h2>Chế độ chơi</h2><div class="game-modes">${Object.entries(modes).map(([id,name])=>`<button aria-pressed="${game.mode===id}" data-mode-board="${id}" ${promote||confirmNew?'disabled':''}>${name}</button>`).join('')}</div>
      <p class="helper">${game.mode==='duo'?'Hai người thay phiên trên cùng thiết bị.':game.mode==='easy'?'Bạn cầm Trắng. Máy chọn nước dựa trên thế quân hiện tại.':'Bạn cầm Trắng. Máy xem thêm một lượt đáp trả của bạn.'}</p>
      ${prompts||`<div class="game-actions"><button class="btn" data-board="hint" ${bot||end?'disabled':''}>${icon('zap')} Gợi ý</button>
       <button class="btn" data-board="undo" ${!history.length?'disabled':''}>${icon('history')} Đi lại</button>
       <button class="btn" data-board="reset">Ván mới</button></div>`}
     <div class="board-note" role="status">${hint?'<b>'+piece(s.board[hint.from])+' · '+square(hint.from)+' → '+square(hint.to)+'</b><p>'+describe(s,hint)+'</p>':end|| (selected!==null?piece(s.board[selected])+' có '+new Set(options.map(m=>m.to)).size+' ô hợp lệ.':bot?'Đến lượt máy.':'Chọn một quân rồi chạm ô được đánh dấu để đi.')}</div>
     </div>
     <div class="panel"><h2>Biên bản ván cờ</h2><div class="game-log">${list||'<small>Chưa có nước đi.</small>'}</div><small>Ván hiện tại tự lưu sau từng nước.</small></div>
    </aside></div>`;
   const sheet=root.querySelector('.game-log');sheet.scrollTop=sheet.scrollHeight;
   if(bot&&!confirmNew){
     const expected=game;
     engineTimer=setTimeout(()=>{
       if(!root.isConnected||expected!==game||location.hash!=='#board')return;
       commit(recommend(s,game.mode));
     },480);
   }
 };
 function persist(played=false){
   saveDoc('chess',game);
   const d=journey();
   saveDoc('journey',checkpoint(d,{route:'board',track:'chess',level:'basic',time:game.updated}));
   if(played)log('chess:board');
 }
 function clear(){hint=null;promote=null;selected=null;confirmNew=false;}
 function commit(move){
   if(!move)return;
   const own=!bot;
   game={...game,moves:[...game.moves,code(move)],updated:Date.now()};
   clear();persist(own);draw();
 }
 function reset(mode){
   clear();game=fresh(mode);persist();draw();
 }
 root.addEventListener('click',e=>{
   const el=e.target.closest('button');
   if(!el||el.disabled)return;
   const {cell,modeBoard,board,promote:promotion}=el.dataset;
   if(cell!==undefined){
     if(end||promote||bot||confirmNew)return;
     const to=Number(cell),opt=moves.filter(m=>m.from===selected&&m.to===to);
     hint=null;
     if(opt.length===1)return commit(opt[0]);
     if(opt.length>1)promote=opt;
     else if(side(state.board[to])===state.turn)selected=selected===to?null:to;
     else{toast('Chọn quân '+color(state.turn).toLowerCase()+' rồi chọn ô hợp lệ.');return;}
   }else if(promotion)return commit(promote?.find(m=>m.promo===promotion));
   else if(modeBoard||board==='reset'){
     if(modeBoard===game.mode)return;
     if(!game.moves.length)return reset(modeBoard||game.mode);
     clear();confirmNew=modeBoard||game.mode;
   }else if(board==='yes'&&confirmNew)return reset(confirmNew);
   else if(board==='flip')reverse=!reverse;
   else if(board==='cancel')clear();
   else if(board==='hint'&&!end&&!bot){selected=null;hint=recommend(state);}
   else if(board==='undo'){
     const n=game.mode==='duo'||state.turn===-1?1:2;
     game={...game,moves:game.moves.slice(0,-n),updated:Date.now()};
     clear();persist();
   }else return;
   draw();
   if(cell!==undefined)root.querySelector('[data-cell="'+cell+'"]')?.focus({preventScroll:true});
   if(promote)root.querySelector('[data-promote]')?.focus();
 });
 draw();
}
