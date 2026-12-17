import { grouped } from './paper-listening.mjs';
// 29 questions on individual texts, followed by five sets of linked documents.
const singles = `
Locker notice|STAFF NOTICE — The lockers outside the cafeteria will be painted this Friday. Please empty them by Thursday evening. Any remaining items will be taken to security for collection. Temporary lockers are available in the gym at no cost.
Why must the lockers be emptied?|They will be painted|They are being sold|The cafeteria is moving|The gym is closing|Thông báo yêu cầu dọn tủ trước khi sơn.
Where can staff recover items left behind?|The security office|The gym|The cafeteria|The parking garage|Đồ còn lại sẽ được chuyển cho bộ phận an ninh.
Garden courses|Learn to grow food on a balcony with Fern Club. Our three Saturday sessions cover soil, light, and watering. The price of 45 dollars includes a small planter and seeds. Bring your own gloves. Students who attend every session can join our end-of-season plant exchange without paying its usual entry fee.
Who is the course intended for?|People gardening in small spaces|Professional chefs|Building inspectors|Restaurant suppliers|Balcony chỉ ban công, phù hợp trồng cây trong không gian nhỏ.
What is included in the price?|A planter|A pair of gloves|A club membership|A watering can|Học phí gồm chậu nhỏ và hạt giống.
How can students attend the exchange free of charge?|By completing all three sessions|By donating seeds|By bringing a friend|By enrolling early|Every session nghĩa là phải tham dự đủ ba buổi.
Message from payroll|To all staff — We are moving the travel claim deadline forward this month because of the holiday. Please upload your receipts by the 18th rather than the 22nd. You may submit a photograph if the original is easy to read. Claims received after the deadline will appear in next month's payment. Contact Ravi if your trip ends after the 18th.
Why is a deadline changing?|A holiday is approaching|The company is moving|The payroll system failed|A manager is leaving|Because of the holiday là nguyên nhân.
How much earlier are claims due?|Four days|Two days|Six days|One week|Từ ngày 22 chuyển lên ngày 18 là sớm hơn bốn ngày.
What will happen to a claim received on the 20th?|It will be paid next month|It will be deleted|It must be posted by mail|It will be paid in cash|Sau ngày 18, yêu cầu được chuyển sang kỳ thanh toán sau.
Hotel review|I chose the Ash Hotel for its location near the theater. Although my room overlooked a busy street, the new windows kept out the noise. The breakfast buffet was disappointing for someone with an early train. It opened at seven, just as I had to leave. Fortunately, a receptionist arranged a packed breakfast for me the night before.
What was the main reason for choosing the hotel?|Its location|Its new windows|Its low prices|Its breakfast reviews|Tác giả chọn khách sạn vì gần nhà hát.
What surprised the reviewer about the room?|It was quiet|It had no window|It was exceptionally large|It faced a garden|Đường đông nhưng cửa sổ cách âm tốt.
How did a staff member help the guest?|By arranging food to take away|By changing a train ticket|By booking a theater seat|By opening the buffet early|Packed breakfast là bữa sáng được gói mang đi.
Repair estimate|KITE AUDIO — Estimate for order 193. Replacing the left speaker will cost 60 dollars in parts and 25 dollars in labor. We have already collected a 15 dollar inspection fee, which will be deducted from the total if you proceed. Please reply by Friday to keep this quote. Service normally takes two working days after approval.
What is the purpose of the message?|To outline expected charges|To advertise a new model|To request a product review|To confirm a delivery date|Estimate là dự toán chi phí trước khi sửa.
What balance is due if the repair is approved?|70 dollars|85 dollars|60 dollars|100 dollars|60 cộng 25 rồi trừ 15 đã thu, còn 70.
What must the recipient do to keep the quoted price?|Respond by Friday|Visit the shop today|Buy two speakers|Call the manufacturer|Please reply by Friday nêu hạn phản hồi.
Staff chat|09:10 Paula — The elevator in building C is out of service. Could we move the safety workshop downstairs?~09:12 Jin — Room 8 is available until noon, but it has only 16 chairs.~09:14 Paula — Four people canceled yesterday, so we are down to 15. That works.~09:16 Jin — I will put a sign on the original door and send an updated invitation.
What prompted the discussion?|An elevator problem|A late instructor|An increase in attendance|A scheduling error|Thang máy ngừng hoạt động khiến Paula muốn đổi phòng.
What does Paula mean by “That works”?|Room 8 is suitable|The elevator is operating|The workshop has ended|The sign is ready|Phòng có 16 ghế và chỉ còn 15 người tham dự.
How many participants were expected before the cancellations?|Nineteen|Eleven|Sixteen|Twenty|Còn 15 người sau khi 4 người hủy nên trước đó có 19 người.
Volunteer day|The River Society invites residents to remove litter from the east bank on May 6. Meet at the footbridge at eight. Teams will receive gloves and bags there. If the river level is too high, the activity will move to the park above the station. Check our website at seven that morning for updates. No advance registration is necessary.
What will volunteers do?|Collect rubbish|Paint a bridge|Repair a station|Plant flowers|Remove litter là dọn rác.
What could cause a location change?|High water|A train delay|A shortage of bags|Low registration|Nếu mực nước quá cao thì chuyển đến công viên.
When should volunteers check for updates?|An hour before meeting|Two days before the event|At noon|After the cleanup|Xem thông tin lúc bảy giờ, tập trung lúc tám giờ.
Product announcement|Our new folding cart weighs half as much as the previous model and can carry the same load. Its wheels lock automatically on a slope. Some customers asked for a wider handle, so we have added one at no extra charge. The cart ships flat. Attaching the wheels takes about five minutes and requires no tools.
What has remained the same?|The carrying capacity|The weight of the cart|The width of the handle|The wheel locking mechanism|Same load chỉ tải trọng giữ nguyên.
Why was the handle modified?|Customers requested it|A supplier closed|A safety rule changed|Packaging costs rose|Khách hàng đề nghị tay cầm rộng hơn.
What should buyers do after delivery?|Attach the wheels|Purchase a toolkit|Install a new handle|Register for a course|Xe được giao dạng gấp và cần gắn bánh.
Author talk|The city bookshop has moved Friday's author talk to the college auditorium because reservations exceeded the capacity of its reading room. Tickets issued for the bookshop remain valid. Doors open at six, and the discussion begins at six thirty. The author will sign copies afterward. Books will be sold at the venue, but only card payments will be accepted.
Why has the event moved?|More space is needed|The speaker requested a college visit|The bookshop is closed for repairs|A delivery was delayed|Số người đăng ký vượt sức chứa phòng đọc.
What do original ticket holders need to do?|Use their existing tickets|Request a refund|Register again|Pay an extra fee|Remain valid nghĩa là vé cũ vẫn có hiệu lực.
What is required to buy a book at the event?|A payment card|A student ID|A signed copy|A cash deposit|Only card payments loại trừ thanh toán tiền mặt.
Packing guidelines|Before returning your coffee maker, empty the water tank and let the appliance cool completely. Pack the machine in its original box if possible. If you no longer have it, use a sturdy carton with at least five centimeters of padding on each side. Keep all removable filters. Our technicians have their own and cannot guarantee the return of accessories.
Who is the intended reader?|A customer sending back an appliance|A cafe manager ordering beans|A warehouse hiring assistant|A technician installing equipment|Before returning your coffee maker chỉ người gửi trả máy.
What can be used instead of the original box?|A padded carton|A thin envelope|A wooden tray|An uncovered basket|Thùng chắc chắn với lớp đệm mỗi bên được chấp nhận.
Why should filters be kept at home?|They may not be sent back|They are needed for a demonstration|They cost extra to ship|They must be washed first|Nhà sửa chữa không bảo đảm hoàn trả phụ kiện.
`;
const linked = `
Catering request|MENU — Orchard Lunch delivers to offices. Standard box, 12 dollars. Vegetarian box, 14 dollars. Orders of at least 20 boxes qualify for free delivery. Smaller orders incur a flat fee of 15 dollars. Changes are accepted until noon on the previous working day.~~EMAIL — Tuesday, 9 a.m. Dear Orchard Lunch, for our Thursday training session please add three vegetarian boxes to our original order of 17 standard boxes. The room has changed to Suite 410. Please keep the delivery time at 11:45. Regards, Lee.
What is the email mainly about?|Amending an order|Reporting a missing lunch|Applying for a position|Requesting a menu|Lee muốn bổ sung suất ăn và đổi phòng giao.
Which detail should remain unchanged?|The delivery time|The number of meals|The destination suite|The total price|Keep the delivery time nghĩa là giữ giờ giao.
How much is the delivery fee after the change?|Nothing|12 dollars|14 dollars|15 dollars|17 cộng 3 thành 20 hộp, vừa đủ miễn phí giao hàng.
How much will the three additional meals cost before fees?|42 dollars|36 dollars|45 dollars|51 dollars|Mỗi suất chay 14 đô, ba suất là 42.
Assuming a normal workweek, when is the last chance to change this order?|Wednesday at noon|Tuesday at noon|Thursday at 9 a.m.|Thursday at noon|Ngày làm việc trước thứ Năm là thứ Tư.
Course selection|COURSES — Lake School offers two evening courses. Studio Lighting meets Tuesdays from 6 to 8 for four weeks and costs 120 dollars. Outdoor Portraits meets Thursdays from 6 to 9 for two weeks and costs 95 dollars. All students must bring a camera. Tripods can be borrowed without charge.~~MESSAGE — Dear Mai, I teach on Tuesdays, so I registered for the shorter course. I can borrow my brother's camera. Could you please reserve a tripod for me when you go to the school office? Thank you, Nina.
Why did Nina rule out one course?|She teaches on that day|It requires a camera|She cannot travel outdoors|It is fully booked|Nina bận dạy thứ Ba.
Which course did Nina choose?|Outdoor Portraits|Studio Lighting|Basic Editing|Photography History|Khóa ngắn hơn diễn ra thứ Năm trong hai tuần.
How many hours of classes will Nina attend in total?|Six|Four|Eight|Twelve|Hai buổi từ sáu đến chín giờ là sáu tiếng.
What does Nina ask Mai to do?|Reserve a tripod|Lend a camera|Pay the tuition|Collect her certificate|Nina nhờ Mai giữ chân máy.
How much should Nina pay the school including the borrowed equipment?|95 dollars|120 dollars|105 dollars|215 dollars|Chân máy miễn phí nên chỉ phải trả học phí 95 đô.
Rail arrangements|TIMETABLE — Direct trains from Stone Bay to Northport. Train 10 departs 7:20 and arrives 8:35. Train 12 departs 8:10 and arrives 9:30. Train 14 departs 9:00 and arrives 10:20.~~INVITATION — The supplier meeting starts at 10:00 in the Northport design office, a twenty-minute walk from the station. Please arrive at the office fifteen minutes early for registration.~~CHAT — Luis, take the latest direct train that will still get you to registration on time. I will meet you on the platform when you arrive. Bring the revised price list. Eva
Where will the meeting take place?|In a design office|At Stone Bay station|On a train|At a hotel|Thư mời nêu địa điểm là văn phòng thiết kế Northport.
When should Luis reach the office?|9:45|10:00|9:30|10:15|Đăng ký trước cuộc họp 15 phút.
Which train should Luis take if he walks from the station?|Train 10|Train 12|Train 14|Any direct train|Tàu 12 đến lúc 9 giờ 30, đi bộ thêm 20 phút là trễ. Chỉ tàu 10 kịp giờ.
Where will Eva meet Luis?|On the platform|At the office entrance|Inside a taxi|In a cafe|Eva hẹn gặp ngay trên sân ga.
What is Luis asked to bring?|Updated prices|A train timetable|An event badge|Product samples|Revised price list là bảng giá đã cập nhật.
Exchange plan|RETURN POLICY — Unworn shoes may be exchanged within 30 days of purchase with an original receipt. Online orders may be exchanged in our stores. Sale items are eligible for an exchange but not a cash refund.~~RECEIPT — April 3. Online purchase. Harbor walking shoes, size 40, sale price 48 dollars.~~EMAIL — April 12. I bought these shoes for my sister. She has not worn them and would prefer size 39. I still have the original receipt. Can I bring them to the downtown branch tomorrow? Ben
Why is Ben writing?|To arrange a size exchange|To report damaged shoes|To request faster delivery|To locate a missing receipt|Ben muốn đổi sang cỡ nhỏ hơn.
Who were the shoes purchased for?|Ben's sister|Ben's mother|A colleague|A customer|For my sister cho biết người nhận.
What is true about the purchase?|It was discounted|It was made in a store|It was paid for twice|It was over a month ago|Sale price cho biết hàng giảm giá.
Which option is allowed by the policy?|Exchanging the shoes in a store|Obtaining a cash refund|Returning worn shoes|Exchanging without a receipt|Đơn trực tuyến được đổi tại cửa hàng và vẫn trong hạn 30 ngày.
What size does Ben now need?|39|40|38|41|Cỡ 40 là cỡ ban đầu, cỡ mới là 39.
Community event|VENUE GUIDE — Oak Room holds 30 people and costs 40 dollars per hour. Pine Hall holds 65 and costs 70 dollars per hour. Both include a projector. A portable microphone costs 10 dollars per booking.~~REQUEST — We expect 42 visitors for our history talk. Please reserve the least expensive suitable space from 2 to 4 p.m. We need a projector and one microphone.~~CONFIRMATION — Your reservation is confirmed. Please collect the key at reception fifteen minutes before your booking. We have applied a 20 dollar community discount to your final bill.
What type of event is planned?|A history talk|A film festival|A sports competition|A job interview|Yêu cầu đặt phòng ghi history talk.
Which room meets the attendance requirement?|Pine Hall only|Oak Room only|Both rooms|Neither room|42 người vượt sức chứa 30 của Oak Room nhưng vừa Pine Hall.
Which equipment carries an additional fee?|A microphone|A projector|A screen|A computer|Máy chiếu đã bao gồm, micro tính phí riêng.
When should the key be collected?|1:45 p.m.|2:15 p.m.|3:45 p.m.|1:30 p.m.|Nhận chìa khóa trước giờ đặt phòng 15 phút.
What is the final charge?|130 dollars|140 dollars|150 dollars|120 dollars|Hai giờ nhân 70, cộng 10 tiền micro rồi trừ 20 giảm giá.
`;
export const reading = grouped(singles.trim() + '\n' + linked.trim(), 7);
