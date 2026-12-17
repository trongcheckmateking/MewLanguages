import { speakingGoal } from '../../talk-goals.mjs';
import { chapters } from '../../phrases.mjs';
import { courses } from '../../course.mjs';
const scripts = `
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
@hotel|Nhận phòng khách sạn
How can I help you today?|I'd like to check in, please.|您需要什么帮助？|我想办理入住手续。|ご用件は何でしょうか。|チェックインをお願いします。|Nói bạn muốn nhận phòng.
How many nights will you stay?|I'm staying for two nights.|您住几晚？|我住两个晚上。|何泊なさいますか。|二泊します。|Cho biết bạn ở hai đêm.
Do you prefer a room facing the street or the garden?|I'd prefer a quiet room facing the garden.|您想住临街的房间还是朝花园的房间？|我想住朝花园的安静房间。|通り側と庭側のどちらがよろしいですか。|庭側の静かな部屋がいいです。|Chọn phòng yên tĩnh hướng ra vườn.
Is there anything else you would like to know?|What time is breakfast served?|您还有什么想问的吗？|早餐几点开始？|ほかにご質問はありますか。|朝食は何時からですか。|Hỏi giờ ăn sáng.
@exchange|Đổi hàng tại cửa hàng
What seems to be the problem?|These shoes are too small for me.|请问有什么问题？|这双鞋对我来说太小了。|どうなさいましたか。|この靴は私には小さすぎます。|Giải thích đôi giày quá nhỏ.
When did you buy them?|I bought them here yesterday.|您什么时候买的？|我昨天在这里买的。|いつお買い上げになりましたか。|昨日ここで買いました。|Nói bạn mua ở đây hôm qua.
Would you like a refund or an exchange?|Could I try a larger size instead?|您想退款还是换货？|我可以试试大一号的吗？|返品ですか、交換ですか。|もう一つ大きいサイズを試してもいいですか。|Đề nghị thử cỡ lớn hơn.
Do you still have your receipt?|Yes, I have it on my phone.|您还留着小票吗？|有，我手机里有电子小票。|レシートはお持ちですか。|はい、スマホに電子レシートがあります。|Giải thích bạn có hóa đơn điện tử.
@interview|Phỏng vấn thực tập
Why are you interested in this position?|I'd like to apply what I learned at university.|你为什么对这个岗位感兴趣？|我想运用在大学里学到的知识。|なぜこの仕事に興味を持ちましたか。|大学で学んだことを生かしたいからです。|Liên hệ công việc với kiến thức ở trường.
What was your role in a recent project?|I tested our website and documented the results.|最近的项目中你负责什么？|我负责测试网站并记录结果。|最近のプロジェクトでは何を担当しましたか。|ウェブサイトのテストと結果の記録を担当しました。|Nêu một nhiệm vụ và kết quả cụ thể.
How did you handle an unexpected problem?|I checked the logs and asked a teammate for a second opinion.|遇到意外问题时你是怎么处理的？|我查看了日志，还请同事帮我分析。|予想外の問題にどう対応しましたか。|ログを確認して、チームの仲間にも相談しました。|Kể hai bước bạn đã làm để giải quyết vấn đề.
What would you like to ask us?|How do interns receive feedback from their mentors?|你有什么问题想问我们吗？|实习生怎样才能得到导师的反馈？|何か質問はありますか。|インターンはどのように指導担当者から助言を受けられますか。|Hỏi cách thực tập sinh nhận phản hồi.
@proposal|Bảo vệ một đề xuất
What change would you recommend for our support team?|I suggest a trial of flexible working hours.|你建议客服团队做出什么改变？|我建议试行弹性工作时间。|サポートチームにどんな改善を提案しますか。|勤務時間を柔軟にする制度の試行を提案します。|Đề xuất thử giờ làm linh hoạt.
What benefit would that bring?|We could answer more requests during peak hours.|这样做有什么好处？|高峰时段我们就能处理更多请求。|どんな効果が期待できますか。|混雑時により多くの問い合わせに対応できます。|Giải thích lợi ích trong giờ cao điểm.
What risk should we consider?|Without a shared calendar, we might leave some shifts uncovered.|我们应该考虑什么风险？|如果没有共享日历，有些时段可能没人值班。|どんなリスクがありますか。|予定表を共有しないと、担当者がいない時間帯が生じるかもしれません。|Nêu một rủi ro và điều kiện gây ra rủi ro đó.
How would you measure success?|After a month, I'd compare response times with last month's figures.|你会怎么衡量效果？|一个月后，我会把响应时间和上个月的数据进行比较。|成果をどう測りますか。|一か月後に、応答時間を前月の数値と比較します。|Nêu một chỉ số và thời điểm đánh giá.
`
  .trim()
  .slice(1)
  .split('\n@')
  .map((v) => {
    const [head, ...lines] = v.split('\n'),
      [id, title] = head.split('|');
    return { id, title, rows: lines.map((line) => line.split('|')) };
  });
export const sceneIds = [...scripts.map((s) => s.id), 'lesson'];
export function scenes(level) {
  const c = chapters[level],
    i = c.track === 'hsk' ? 2 : c.track === 'jlpt' ? 4 : 0;
  return [
    ...scripts.map((s) => ({
      title: s.title,
      id: s.id,
      items: s.rows.map((x) => ({
        ask: x[i],
        text: x[i + 1],
        vi: x[6],
        ...speakingGoal(level, s.id),
      })),
    })),
    {
      id: 'lesson',
      title: c.title,
      items: c.items.map((q) => ({
        ...q,
        ask: q.vi,
        vi: 'Diễn đạt ý trên bằng ngôn ngữ bạn đang học.',
      })),
    },
  ];
}
export function dialogueTask(level, scene, step) {
  if (
    typeof level !== 'string' ||
    !Object.hasOwn(chapters, level) ||
    !Number.isInteger(step) ||
    step < 0 ||
    step > 3
  )
    return null;
  const section = scenes(level).find((s) => s.id === scene),
    item = section?.items[step];
  if (!item) return null;
  const c = courses[chapters[level].track],
    band = c.levels.find((x) => x.id === level);
  return {
    locale: chapters[level].locale,
    target: chapters[level].track === 'hsk' ? band.name : c.title + ' ' + band.name,
    language: c.language || chapters[level].locale,
    goal: [band.goal, item.vi, item.criterion, item.follow].filter(Boolean).join(' · '),
    prompt: section.title + ' · ' + item.ask,
    stimulus: item.text,
  };
}
// Compare wording with one example. Alternate formulations are valid.
export function compareExample(sample, value) {
  const parts = (s) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replaceAll('’', "'")
      .match(
        /[a-z]+(?:['’][a-z]+)*|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|\d+/gu,
      ) || [];
  const tokens = parts(sample),
    response = parts(value);
  let pos = 0;
  return tokens.map((word) => {
    const match = response.indexOf(word, pos);
    if (match >= 0) pos = match + 1;
    return { word, found: match >= 0 };
  });
}
