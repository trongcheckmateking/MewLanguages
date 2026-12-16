import {initial,square} from './chess-engine.mjs';
const base=[
 ['Hậu và vua','Dùng vua bảo vệ hậu ngay trước mặt vua đen.',{a8:'k',c6:'K',b1:'Q'}],
 ['Xe khóa hàng','Vua trắng chặn đường thoát. Đưa xe lên hàng cuối.',{a8:'k',b6:'K',h1:'R'}],
 ['Hai xe bậc thang','Giữ một xe khóa hàng kế, dùng xe còn lại chiếu.',{d8:'k',a7:'R',h1:'R',b2:'K'}],
 ['Hậu khóa biên','Tận dụng vua để chặn ba ô thoát.',{e8:'k',e6:'K',a1:'Q'}]
];
export const endgames=Array.from({length:12},(_,i)=>{
 const [title,tip,pieces]=base[i%base.length];
 const s={...initial(),rights:'',board:Array(64).fill('.')};
 for(let j=0;j<64;j++){
   const cell=i<4?j:i<8?(j^7):63-j;
   s.board[cell]=pieces[square(j)]||'.';
 }
 return {s,title,tip:i>=8?tip.replace('lên hàng cuối','tới hàng biên'):tip};
});
