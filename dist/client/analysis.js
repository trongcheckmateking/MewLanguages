import {replay,legal,code} from './chess-engine.mjs';

export function analyse(button,moves){
 const view=button.nextElementSibling;
 let w,timer,score='',line='';
 const done=text=>{clearTimeout(timer);w?.terminate();view.textContent=text;button.disabled=false};
 const fail=()=>done('Chưa chạy được Stockfish trên máy này. Bạn vẫn có thể dùng gợi ý của Mew.');
 button.disabled=true;view.textContent='Đang tính nước đi trên thiết bị…';
 try{
  w=new Worker('/engine/stockfish-19-lite-single.js');
  timer=setTimeout(fail,25000);
  w.onerror=fail;
  w.onmessage=({data})=>{
   if(!button.isConnected)return done('');
   if(data==='uciok'){
     w.postMessage('position startpos'+(moves.length?' moves '+moves.join(' '):''));
     w.postMessage('go depth 11');
   }
   const info=data.match(/score (cp|mate) (-?\d+).* pv (.*)/);
   if(info){
     score=info[1]==='cp'?((+info[2])/100).toFixed(2)+' tốt':(+info[2]>0?'chiếu hết sau ':'bị chiếu hết sau ')+Math.abs(+info[2])+' nước';
     line=info[3].trim().split(' ').slice(0,5).join(' → ');
   }
   if(data.startsWith('bestmove')){
     const move=data.split(' ')[1],s=replay(moves).s;
     if(!legal(s).some(m=>code(m)===move))return fail();
     done((s.turn===1?'Trắng':'Đen')+' đi '+move+' · '+score+' theo góc nhìn bên đi. Biến mẫu · '+line);
   }
  };
  w.postMessage('uci');
 }catch{fail()}
}
