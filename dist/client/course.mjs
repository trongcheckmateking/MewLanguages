import {skills} from './ui.js';
export const paths = {
  foundation:{range:'0 – 300',start:0,end:4,title:'Xây nền tảng',desc:'Bắt đầu với câu đơn, từ quen thuộc và các đoạn nghe ngắn.'},
  target:{range:'300 – 650',start:4,end:12,title:'Tăng tốc',desc:'Luyện ngữ pháp, nghe suy luận và đọc nhiều văn bản.'},
  complete:{range:'0 – 650',start:0,end:12,title:'Hành trình trọn vẹn',desc:'Đi từ những câu đầu tiên đến một đề thi đủ thời gian.'}
};
export const quota = minutes => ({15:3,30:5,45:8})[minutes] || 5;
export function course(stages,key) {
  const {start,end}=paths[key];
  return stages.slice(start,end);
}
export function recommendation(listening,reading) {
  return listening>=3 && reading>=4 ? 'target':'foundation';
}
export function practiceBank(catalog,words,clips) {
  const exams=new Map(),groups=[];
  function register(id,title,items) {
    const ids=[];
    items.forEach((g,i)=>{
      const group={...g,id:id+'-'+i,title};
      if(g.part===4){
        group.stimulus=words[g.questions[0].clip].example;
        group.audio=clips[group.stimulus];
      }
      groups.push(group);
      g.questions.forEach((_,j)=>ids.push(group.id+'_'+(j+1)));
    });
    exams.set(id,{id,title,ids});
  }
  register('placement','Kiểm tra đầu vào',catalog.placement);
  for (const stage of catalog.stages) register(stage.id,stage.title,stage.groups);
  return {exams,groups};
}

export function progressFor(stage,idx,words,state,history) {
  const indexes=stage.topics.flatMap(topic=>Array.from({length:25},(_,i)=>topic*25+i));
  const remaining=indexes.filter(i=>!state.words[words[i].word.toLowerCase()]);
  const lessons=Object.keys(skills).filter(key=>state.lessons[key+'-'+idx]).length;
  const exam=history.find(item=>item.mode===stage.id);
  const passed=history.some(item=>item.mode===stage.id && item.score>=8);
  return {stage,idx,remaining,lessons,exam,passed,done:50-remaining.length+lessons+Number(passed)};
}
