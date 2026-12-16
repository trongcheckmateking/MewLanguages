import {chapters} from './phrases.mjs';
import {courses} from './course.mjs';
const scripts=`
@cafe|Gọi món tại quán
What would you like to drink?|I'd like a coffee, please.|你想喝什么？|我想喝咖啡。|何を飲みますか。|コーヒーをお願いします。|Gọi một ly cà phê.
Would you like it hot or iced?|Iced, please.|要热的还是冰的？|我要冰的。|ホットですか、アイスですか。|アイスでお願いします。|Chọn đồ uống lạnh.
For here or to go?|I'll have it here.|在这儿喝还是带走？|我在这儿喝。|店内でお召し上がりですか。|はい、店内で。|Nói bạn dùng tại quán.
How would you like to pay?|Can I pay by card?|您怎么付款？|可以刷卡吗？|お支払いはどうなさいますか。|カードで払えますか。|Hỏi có thể trả bằng thẻ không.
@meet|Thay đổi lịch họp
Can we meet on Monday morning?|I'm afraid I have another meeting.|星期一上午能见面吗？|不好意思，我还有个会。|月曜日の午前中に会えますか。|すみません、別の会議があります。|Từ chối lịch sự vì có cuộc họp khác.
When would be better?|Could we meet on Tuesday instead?|那什么时候方便？|改到星期二可以吗？|いつがよろしいですか。|火曜日に変更できますか。|Đề nghị đổi sang thứ Ba.
What time works for you?|How about ten in the morning?|几点合适？|上午十点怎么样？|何時がいいですか。|午前十時はいかがですか。|Gợi ý 10 giờ sáng.
Shall we meet online?|Yes, I'll send you a link.|我们在网上开会吧？|好的，我把链接发给你。|オンラインにしましょうか。|はい、リンクを送ります。|Đồng ý và hứa gửi đường dẫn.
`.trim().slice(1).split('\n@').map(v=>{
 const [head,...lines]=v.split('\n'),[id,title]=head.split('|');
 return {id,title,rows:lines.map(line=>line.split('|'))};
});
export function scenes(level){
 const c=chapters[level],i=c.track==='hsk'?2:c.track==='jlpt'?4:0;
 return [...scripts.map(s=>({title:s.title,id:s.id,items:s.rows.map(x=>({ask:x[i],text:x[i+1],vi:x[6]}))})),
 {id:'lesson',title:c.title,items:c.items.map(q=>({...q,ask:q.vi,vi:'Diễn đạt ý trên bằng ngôn ngữ bạn đang học.'}))}];
}
export function dialogueTask(level,scene,step){
 if(typeof level!=='string'||!Object.hasOwn(chapters,level)||!Number.isInteger(step)||step<0||step>3)return null;
 const section=scenes(level).find(s=>s.id===scene),item=section?.items[step];
 if(!item)return null;
 const c=courses[chapters[level].track],band=c.levels.find(x=>x.id===level);
 return {locale:chapters[level].locale,target:chapters[level].track==='hsk'?band.name:c.title+' '+band.name,language:c.language||chapters[level].locale,goal:band.goal+' · '+item.vi,prompt:section.title+' · '+item.ask,stimulus:item.text};
}
// Compare wording with one example. Alternate formulations are valid.
export function compareExample(sample,value){
 const parts=s=>s.normalize('NFKC').toLowerCase().match(/[a-z]+(?:['’][a-z]+)*|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|\d+/gu)||[];
 const tokens=parts(sample),response=parts(value);
 let pos=0;
 return tokens.map(word=>{
   const match=response.indexOf(word,pos);
   if(match>=0)pos=match+1;
   return {word,found:match>=0};
 });
}
