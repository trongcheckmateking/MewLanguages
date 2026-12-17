import { listening } from './paper-listening.mjs';
import { reading } from './paper-reading.mjs';
import { indexBank } from './exam-engine.mjs';
// Original reading material. Keep IDs and option order stable for saved answers.
const lines = `
The director asked Kim to _____ the draft before noon.|revise|revised|revision|revising|Ask someone to đi cùng động từ nguyên mẫu.
Tickets are available _____ the reception desk.|at|onto|among|within|At chỉ vị trí cung cấp vé.
Please store the samples in _____ original containers.|their|them|they|theirs|Trước cụm danh từ cần tính từ sở hữu.
The new printer uses _____ electricity than the old model.|less|few|fewer|least|Electricity không đếm được. Than báo hiệu so sánh hơn.
We have worked with this supplier _____ 2018.|since|for|during|over|Since dùng với thời điểm bắt đầu.
The banquet room was _____ decorated for the gala.|elegantly|elegance|elegant|elegancies|Trạng từ bổ nghĩa cho decorated.
No applicant will be considered _____ a complete portfolio.|without|unless|except that|as long as|Without đứng trước cụm danh từ chỉ điều kiện còn thiếu.
Maya suggested _____ a shuttle between the two offices.|running|run|to run|ran|Suggest có thể đi cùng danh động từ.
Each of the conference rooms _____ a projector.|has|have|having|are having|Each là chủ ngữ số ít.
The board will decide _____ to renew the lease next week.|whether|that|what|which|Whether to diễn đạt lựa chọn có làm hay không.
Customers _____ orders arrive late can request a refund.|whose|who|whom|which|Whose biểu thị quan hệ sở hữu với orders.
Your application will be reviewed as soon as it _____.|arrives|arrive|arriving|will arrive|Mệnh đề thời gian chỉ tương lai dùng hiện tại đơn.
The hotel offers a _____ shuttle service to the airport at no extra charge.|complimentary|complement|compliment|compliments|Complimentary nghĩa là miễn phí trong ngữ cảnh dịch vụ.
The chef ordered enough fruit _____ forty guests.|for|onto|between|until|Enough for chỉ đối tượng được đáp ứng.
A copy of the receipt must _____ with every claim.|be enclosed|enclose|enclosing|be enclosing|Bản sao được gửi kèm nên cần dạng bị động.
The gym will remain open _____ renovations are underway.|while|during|despite|throughout|While nối mệnh đề có chủ ngữ và động từ.
The new policy applies to all employees, _____ of rank.|regardless|instead|despite|otherwise|Regardless of nghĩa là bất kể.
Before _____ the lab, visitors must put on protective glasses.|entering|entry|entered|enters|Before là giới từ khi đứng ngay trước danh động từ.
The bus was delayed _____ heavy traffic near the bridge.|because of|although|because|even though|Because of đi cùng cụm danh từ heavy traffic.
Please let the coordinator _____ if you need a vegetarian meal.|know|to know|known|knows|Let someone đi cùng động từ nguyên mẫu không to.
Neither of the proposed dates _____ convenient for the chairperson.|is|being|to be|have been|Neither of dùng với động từ số ít trong văn phong trang trọng.
The staff completed the inventory two hours _____ of schedule.|ahead|early|prior|before|Ahead of schedule là sớm hơn kế hoạch.
By the time the store opened, the crew _____ the shelves.|had stocked|has stocked|will stock|stocks|Quá khứ hoàn thành cho hành động xảy ra trước một mốc quá khứ.
To ensure _____, double-check each address before shipping.|accuracy|accurate|accurately|inaccurate|Ensure cần danh từ chỉ sự chính xác ở vị trí tân ngữ.
The survey was designed to measure customer _____.|satisfaction|satisfy|satisfactorily|satisfied|Customer satisfaction là cụm danh từ chỉ mức hài lòng.
Applicants must submit both a résumé _____ a cover letter.|and|but|or|nor|Both đi theo cặp với and.
We look forward to _____ you at the opening ceremony.|welcoming|welcome|welcomed|be welcome|To trong look forward to là giới từ.
The replacement parts are expected _____ on Friday.|to arrive|arrive|arrived|to arriving|Be expected to diễn tả dự kiến.
Only after the audit _____ the board approve the budget.|did|has|was|had|Only after đặt đầu câu gây đảo ngữ. Approve ở dạng nguyên mẫu.
The contract will take _____ on the first day of May.|effect|affect|effective|effectively|Take effect nghĩa là bắt đầu có hiệu lực.
`
  .trim()
  .split('\n');
const passages = `
@Thư viện|The East Branch library will close for repairs on July 8. During the closure, all books may be (1) _____ to the West Branch. Due dates will be extended (2) _____ two weeks. (3) _____, our digital collection will remain accessible. We expect to reopen once the work is (4) _____.
returned|return|returns|returning|May be returned diễn tả sách có thể được trả.
by|at|as|of|Extend by chỉ khoảng thời gian được cộng thêm.
Meanwhile|Unless|Because|Despite|Meanwhile nối hai tình huống diễn ra cùng thời gian.
complete|completely|completion|completes|Sau is cần tính từ chỉ trạng thái hoàn tất.
@Hội thảo|Thank you for registering for our photography workshop. Please (1) _____ your own camera. We will meet (2) _____ 8 a.m. near the south gate. Anyone (3) _____ needs a parking permit should contact Lin. Space is limited, so early requests are strongly (4) _____.
bring|brought|bringing|brings|Câu yêu cầu dùng động từ nguyên mẫu.
at|in|on|beyond|At đi với giờ cụ thể.
who|whose|whom|which|Đại từ quan hệ làm chủ ngữ chỉ người.
encouraged|encourage|encourages|encouragingly|Requests được khuyến khích nên dùng bị động.
@Đơn hàng|We received your request for a larger table. Unfortunately, the oak model is (1) _____ out of stock. A new shipment is due (2) _____ Friday. If you prefer not to wait, we can (3) _____ a similar model in pine. Please let us know which option you (4) _____.
currently|current|currency|currents|Currently chỉ trạng thái hiện tại.
on|at|among|of|On đi với thứ trong tuần.
offer|offering|offers|offered|Sau can là động từ nguyên mẫu.
prefer|prefers|preference|preferring|You cần động từ chia phù hợp ở hiện tại đơn.
@Chuyển văn phòng|Our design team is moving to the third floor. The move will (1) _____ place on Saturday. Staff should label each box with (2) _____ name. To avoid delays, please pack all items (3) _____ leaving on Friday. The new space will be ready for use (4) _____ Monday morning.
take|make|get|do|Take place là diễn ra.
their|theirs|them|they|Their bổ nghĩa cho danh từ name.
before|until|as soon|by the time|Before leaving nghĩa là trước khi rời đi.
on|at|in|to|Dùng on cho buổi cụ thể có kèm thứ.
`
  .trim()
  .slice(1)
  .split('\n@');
function make(prompt, line, i) {
  const [a, b, c, d, explanation] = line.split('|'),
    choices = [b, c, d];
  const answer = (i * 7 + Math.floor(i / 5) + 2) % 4;
  choices.splice(answer, 0, a);
  return { prompt, choices, answer, explanation, tag: 'Ngữ pháp và từ vựng' };
}
const grammar = lines
  .map((row, i) => {
    const [prompt, ...rest] = row.split('|');
    return {
      id: 'r2-5-' + i,
      part: 5,
      title: 'Công việc và dịch vụ',
      stimulus: '',
      questions: [make(prompt, rest.join('|'), i)],
    };
  })
  .concat(
    passages.map((text, i) => {
      const [intro, ...qs] = text.split('\n'),
        [title, stimulus] = intro.split('|');
      return {
        id: 'r2-6-' + i,
        part: 6,
        title,
        stimulus,
        questions: qs.map((line, j) =>
          make('Chọn đáp án cho ô (' + (j + 1) + ').', line, i * 5 + j),
        ),
      };
    }),
  );
// Existing attempt records store their own IDs. Only future starts use the new sequence.
export const supplement = [...listening, ...grammar, ...reading];
export function paperTwo() {
  return [...indexBank(supplement).keys()];
}
