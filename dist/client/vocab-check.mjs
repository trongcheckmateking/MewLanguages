// Shared by quick feedback and the completion button. These are surface checks.
const tokens=s=>s.normalize('NFKC').toLowerCase().replaceAll('’',"'").match(/[\p{L}\p{N}]+(?:'[\p{L}]+)*/gu)||[];
export function vocabChecks(word,text){
 const phrase=tokens(word),sentence=tokens(text).map(token=>{
   const root=token.replace(/'s$/,'');
   return phrase.includes(root)?root:token;
 });
 const found=phrase.length>0&&sentence.some((_,i)=>phrase.every((token,j)=>sentence[i+j]===token));
 const others=new Set(sentence.filter(x=>/^[a-z]/.test(x)&&!phrase.includes(x)));
 const contexts=phrase.length>1?1:2;
 const checks=[
  {label:'Có cụm từ “'+word+'” ở dạng gốc',pass:found},
  {label:contexts===1?'Có thêm ngữ cảnh ngoài cụm từ mục tiêu':'Có ít nhất 2 từ khác nhau ngoài từ mục tiêu',pass:others.size>=contexts&&sentence.length>=3},
  {label:'Có chữ hoa đầu câu và dấu kết câu',pass:/^[A-Z]/.test(text)&&/[.!?]$/.test(text)}
 ];
 const advice=usageAdvice(word,text);
 if(advice)checks.push({label:advice,pass:false});
 return checks;
}
// Limited, explicit patterns. Do not block a learner on an uncertain grammar judgment.
export function usageAdvice(word,text){
 const s=text.trim().toLowerCase().replace(/\s+/g,' ');
 if(/^i (is|are)\b/.test(s))return 'Kiểm tra chủ ngữ I. Với động từ be ở hiện tại, thử dùng “I am”.';
 if(/^(we|they|you) (is|has)\b/.test(s))return 'Với we, they hoặc you ở hiện tại, thử dùng are hoặc have.';
 if(/^(he|she|it) (are|have)\b/.test(s))return 'Sau he, she hoặc it ở hiện tại, thử dùng is hoặc has.';
 if(word.toLowerCase()==='deadline'&&/\b(eat|eats|ate|eating|drink|drinks|drank) (a |the |my |our )?deadline\b/.test(s))
   return 'Deadline là hạn chót. Thử “meet a deadline” khi kịp hạn hoặc “miss a deadline” khi trễ hạn.';
 return '';
}
export function sentenceHint(word,text){
 const [target,context]=vocabChecks(word,text);
 if(!target.pass)return 'Câu còn thiếu “'+word+'”. Hãy dùng đúng từ hoặc cụm này rồi thử lại.';
 if(!context.pass)return 'Hãy thêm ngữ cảnh cho “'+word+'”. Thử viết ai làm gì, ở đâu hoặc khi nào.';
 return '';
}
