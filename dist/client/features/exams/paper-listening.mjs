// Reuse the existing photo set, with different observations and alternatives.
const photos = `
3|Sunlight is falling across a conference table.|The chairs have been stacked by a door.|Several laptops are open on a desk.|A picture is resting on the floor.|Ánh nắng qua rèm tạo các vệt sáng trên bàn.
6|A roof extends over a row of benches.|Bags have been left on every seat.|Some workers are removing the tracks.|A train is blocking the view of the trees.|Mái che kéo dài phía trên dãy ghế ở sân ga.
2|Shelves line both sides of an aisle.|A worker is standing on a ladder.|Some boxes are floating in water.|The cart is completely empty.|Hai dãy kệ cao nằm dọc hai bên lối đi.
5|The woman is wearing protective mitts.|The woman is stirring a pot.|A tray is being washed in a sink.|A loaf is being cut in half.|Người phụ nữ đeo găng tay cách nhiệt khi cầm khay.
1|The woman is holding a metal container by its handle.|The woman is polishing a computer screen.|A plant is being wrapped in paper.|The windows are covered with curtains.|Cô ấy đang cầm quai của bình tưới bằng kim loại.
4|A bicycle wheel has been raised off the floor.|A mechanic is painting a wall.|The tools are scattered on the ground.|A man is inflating a ball.|Giá đỡ nâng bánh sau của xe đạp lên khỏi mặt đất.
`;
const responses = `
Which entrance should the delivery team use?|The gate opposite the pharmacy.|An hour ago.|No, I already paid.|Which entrance cần vị trí lối vào.
Have the invitations gone out yet?|I am still checking the addresses.|It was an interesting talk.|At the main entrance.|Người nói vẫn đang kiểm địa chỉ nên chưa gửi.
Could you give me a lift after the seminar?|Certainly. I parked across the street.|It weighs three pounds.|On the second floor.|Give me a lift là cho đi nhờ xe.
How often do you change the air filters?|On the first Monday of each month.|I prefer the blue one.|The air was cool.|How often hỏi tần suất.
Who is covering the evening shift?|Let me look at the schedule.|A cover for the printer.|Until half past ten.|Kiểm tra lịch để tìm người trực.
Why has the studio been closed?|They are replacing the floor.|I saw a new film.|Right next to the bank.|Công việc thay sàn giải thích việc đóng cửa.
Would you prefer a window seat or an aisle seat?|Either one is fine.|A single ticket, please.|Yes, I closed it.|Either one cho biết chỗ nào cũng phù hợp.
When can we expect the revised estimate?|As soon as our supplier calls back.|The original price was fair.|There are six boxes.|As soon as nêu mốc thời gian phụ thuộc vào cuộc gọi.
Where did you put the spare batteries?|In the drawer below the register.|It runs on electricity.|A week from tomorrow.|Ngăn kéo dưới máy tính tiền là vị trí cần tìm.
Did anyone take notes during the interview?|Maya recorded the whole thing.|Two tickets each.|It was my favorite song.|Bản ghi của Maya là cách gián tiếp trả lời câu hỏi.
Why don't we put the new chairs outside?|It is supposed to rain this afternoon.|Yes, the order arrived.|There are four guests.|Dự báo mưa giải thích lý do không nên để ghế ngoài trời.
How much longer will the inspection take?|Another twenty minutes or so.|It costs forty dollars.|Twice a year.|How much longer hỏi thời gian còn lại.
Is the conference room free at noon?|I booked it for a client meeting.|No, I paid in cash.|The room has a nice view.|Free ở đây nghĩa là còn trống.
Whose umbrella is beside the front desk?|It belongs to the courier.|It stopped raining.|I prefer walking.|Whose hỏi đồ vật thuộc về ai.
Could I see a sample before placing an order?|I will bring one from the showroom.|The place is crowded.|I placed it on the shelf.|Đề nghị lấy một mẫu trực tiếp đáp ứng yêu cầu.
Do you know how to reset this scale?|Press the button on the left twice.|The stairs are steep.|I weighed it yesterday.|Câu hỏi cần chỉ dẫn thao tác.
Where will the new branch open?|The location has not been announced.|A ribbon cutting ceremony.|At the end of March.|Địa điểm chưa được công bố là câu trả lời cho Where.
Wasn't the training session moved to Friday?|Yes, and it starts at nine.|The train has departed.|It was three pages long.|Yes xác nhận buổi học đã đổi ngày.
How did you hear about our workshop?|A colleague forwarded your email.|The speaker was very loud.|At our factory.|How did you hear about hỏi nguồn thông tin.
Should we deliver the desk assembled?|It will not fit through my doorway that way.|He has a standing desk.|Seven days a week.|Bàn đã lắp sẽ không lọt cửa nên cần giao rời.
Who approved the travel expenses?|The head of accounting did.|It was a pleasant trip.|I will take the early flight.|Who cần người có thẩm quyền phê duyệt.
When does the warranty expire?|Check the date on your receipt.|The repair shop is nearby.|It is a new model.|Người đáp chỉ nơi xem ngày hết hạn.
Would you mind turning down the music?|Of course. Is that better?|I turned right at the lights.|A piano lesson.|Turn down ở đây là giảm âm lượng.
There are no clean cups in the kitchen.|I will start the dishwasher.|Yes, I enjoy cooking.|A coffee shop downtown.|Đề nghị rửa bát giải quyết việc thiếu cốc sạch.
Can we finish the report before lunch?|Only if someone helps with the charts.|I ordered soup.|The restaurant is open.|Only if nêu điều kiện để hoàn thành báo cáo.
`;
const conversations = `
Flowers|Are the flowers for the awards dinner ready? The hotel needs them in the ballroom before five.~The roses are here, but the white lilies did not arrive. I can replace them with white tulips at the same price.~That will work. Please send me a picture of one arrangement before you deliver the rest.
What event are the speakers discussing?|An awards dinner|A wedding ceremony|A garden tour|A retirement party|The awards dinner nêu rõ sự kiện.
What problem does the florist mention?|Some flowers are missing|The hotel is closed|The order costs more|The driver is sick|White lilies did not arrive nghĩa là hoa ly chưa đến.
What does the customer request?|A photograph|An extra table|A receipt|An earlier meeting|Khách muốn xem hình một mẫu trước khi giao.
Library|I need to renew this book. I have two chapters left, and it is due tomorrow.~Someone has reserved that copy, so I cannot extend the loan. But we do have a digital edition you can borrow immediately.~Great. Could you show me where to find it on the library website?
Where are the speakers?|At a library|At a hotel|At a bookstore|At a newspaper office|Renew và borrow là các thao tác mượn sách tại thư viện.
Why is an extension impossible?|Another reader reserved the book|A fee is unpaid|The book is damaged|The computer is offline|Có độc giả khác đã đặt trước cuốn sách.
What will the first speaker probably do next?|Access a digital copy|Buy a membership|Call an author|Print a form|Người nói muốn được chỉ cách tìm bản điện tử.
Repair|My laptop turns off after about ten minutes, even when the battery is fully charged.~The cooling fan sounds unusually loud. I would like to clean it before we consider replacing anything.~How long will that take? I have a client call at three.~You can pick it up by two thirty.
What does the customer report?|A computer shuts down|A screen is cracked|A charger is missing|An application will not install|Turns off là tự tắt.
What does the technician suggest doing first?|Cleaning a fan|Installing a battery|Ordering a screen|Replacing a cable|Kỹ thuật viên muốn làm sạch quạt trước.
When will the item be ready?|By two thirty|At noon|At three|After four|By two thirty là chậm nhất lúc hai giờ rưỡi.
Catering|We have just received twelve more registrations for the design conference. Can the kitchen prepare extra lunches?~Yes, as long as we get the final number by noon. Are any of the new guests vegetarian?~I will check their registration forms and call you in ten minutes.
Why does the first speaker call?|To increase a meal order|To cancel a conference|To reserve a kitchen|To request a refund|Có thêm 12 người nên cần thêm bữa trưa.
What deadline does the second speaker mention?|Noon|Nine in the morning|Three in the afternoon|Midnight|Bếp cần số lượng cuối cùng trước hoặc đúng trưa.
What will the first speaker check?|Dietary preferences|Hotel prices|Staff availability|The room size|Câu hỏi về người ăn chay dẫn đến việc kiểm tra phiếu.
Bakery|I noticed that the new bread sells out before the morning rush ends. Should we bake a larger batch?~We could, but the oven is full until ten. Why not start the first batch half an hour earlier?~Good idea. I will adjust tomorrow's staff schedule.
What is popular with customers?|A type of bread|A breakfast drink|A cooking class|A kitchen appliance|Bread sells out cho biết bánh bán hết.
What limits production?|Oven capacity|A flour shortage|A power failure|Delivery charges|Lò đã kín đến mười giờ.
What change is agreed upon?|An earlier start|A higher price|A smaller team|A later opening|Họ đồng ý bắt đầu mẻ đầu sớm hơn.
Gallery|I have a ticket for the guided tour, but I cannot stand for very long. Are there any seats in the galleries?~There are a few benches. We also lend folding stools at the information desk free of charge.~That sounds ideal. Does the tour meet there too?~It starts by the sculpture in the courtyard.
What concern does the visitor express?|Difficulty standing|A lost ticket|An expensive tour|A broken camera|Khách không thể đứng quá lâu.
What can the visitor borrow?|A portable seat|A camera|A guidebook|A pair of glasses|Folding stools là ghế xếp có thể mang theo.
Where does the tour begin?|In the courtyard|At the ticket window|In the cafe|At the information desk|Điểm hẹn cạnh tượng trong sân.
Printing|The event posters you sent look sharp, but our sponsor has just changed its logo. Can I send you a replacement file?~Certainly. We have printed only a sample so far. If you send it within the hour, we can still finish today.~I will ask our designer to email it directly to you.
What needs to be updated?|A company logo|A date|An address|A ticket price|Nhà tài trợ vừa thay logo.
Why can the change be made easily?|Only a sample has been printed|The event was postponed|The designer is on site|The posters are digital only|Nhà in mới in một bản mẫu.
Who will probably send a file?|A designer|An accountant|A driver|An event guest|Người nói sẽ nhờ nhà thiết kế gửi trực tiếp.
Apartment|I moved into apartment six yesterday, and my key opens the front door but not the bicycle room.~That door uses a separate electronic card. We issue those at the management office. Please bring your lease and a photo identification card.~Can I come after work?~On Thursdays we stay open until seven.
Who is the first speaker?|A new tenant|A delivery driver|A locksmith|A property owner|Người nói mới chuyển vào căn hộ.
What is needed to enter the bicycle room?|An electronic card|A metal key|A parking ticket|A written password|Cửa phòng xe dùng thẻ điện tử riêng.
Why does the second speaker mention Thursday?|The office has extended hours|A repair is scheduled|A lease expires|A bicycle sale begins|Thứ Năm văn phòng mở tới bảy giờ tối.
Podcast|I finished editing our interview with the architect, but the first minute has a lot of traffic noise.~We recorded the introduction separately in the studio. Could you use that version instead?~Yes, and I can post the episode tonight if you approve the final cut by four.
What are the speakers preparing?|An audio program|A building permit|A traffic survey|An exhibition|Editing an interview và episode là dấu hiệu về chương trình âm thanh.
What is wrong with the opening?|There is background noise|It is too long|A name is incorrect|The music is missing|Có tiếng xe cộ trong phút đầu.
What must happen before publication?|The edit needs approval|A fee must be paid|An architect must be hired|A studio must be built|Bản dựng cuối cần được duyệt trước bốn giờ.
Uniforms|These jackets fit our guides well, but the lettering on the back is hard to read from a distance.~We could embroider the company name in yellow instead of gray. That would stand out against the dark fabric.~Could we see a sample outside before we order fifty of them?
What are the speakers examining?|Staff jackets|Company vehicles|Street signs|Office furniture|Jackets là áo khoác cho hướng dẫn viên.
What change is proposed?|A brighter thread color|A different size|A lighter fabric|A lower price|Chuyển chữ thêu từ xám sang vàng.
Where does the first speaker want to test a sample?|Outdoors|In a warehouse|On a stage|In a showroom|Outside chỉ địa điểm thử mẫu.
Rail pass|I usually buy a monthly rail pass, but next month I will be working from home three days a week.~Then consider our ten trip ticket. It is valid for sixty days, and you can use it on any weekday.~Can I load it onto my existing card?~Yes, at the blue machines near the escalator.
Why is the passenger considering a change?|Less frequent commuting|A move to a new city|A delayed train|An expired bank card|Làm ở nhà ba ngày mỗi tuần nên ít đi tàu hơn.
How long is the suggested ticket valid?|Sixty days|Ten days|One week|A year|Ten trip là số lượt, sixty days là thời hạn.
What does the employee direct the passenger to use?|A ticket machine|A mobile application|A service telephone|A paper form|Có thể nạp vé tại máy màu xanh.
Venue|Our outdoor concert is on Sunday, and the forecast calls for heavy rain. Is the town hall available?~The main hall is booked for a craft fair, but the theater upstairs is free. It has two hundred seats.~We have sold only a hundred and sixty tickets, so that should be enough. Let us reserve it.
Why is another venue needed?|Bad weather is expected|More tickets were sold|A stage is damaged|The performers are late|Dự báo mưa lớn đe dọa buổi hòa nhạc ngoài trời.
What is scheduled in the main hall?|A craft fair|A film screening|A lecture|A rehearsal|Sảnh chính đã có hội chợ thủ công.
How many spare seats would the theater have?|Forty|Twenty|Sixty|One hundred|Hai trăm chỗ trừ 160 vé đã bán còn 40 chỗ.
Sauce|Several customers have asked whether our new pasta sauce contains nuts. The label is hard to read under these lights.~I checked the ingredient list this morning. It contains almonds. We should put a larger notice on the shelf.~I will make one now and ask the manager to check the wording.
What prompted the discussion?|Customer questions|A price increase|A late shipment|A staff meeting|Khách hỏi về thành phần của nước sốt.
What ingredient does the second speaker mention?|Almonds|Milk|Peanuts|Eggs|Almonds là hạnh nhân.
What will the first speaker prepare?|A shelf notice|A sales report|A product sample|A lighting plan|Thông báo lớn trên kệ giúp khách đọc thông tin.
`;
const talks = `
Water service|This message is for residents of Lakeview Towers. On Wednesday, plumbers will replace a valve in the basement. Water service on floors six through nine will be interrupted from ten in the morning until noon. If you work from home, you may use the meeting room on the first floor during this time. Please call reception today to reserve a desk.
Who is the message for?|Apartment residents|Hotel guests|Sales managers|Construction workers|Thông báo hướng tới residents, tức cư dân.
What will happen at ten on Wednesday?|A water supply will be cut off|A meeting will start|A building will close|A delivery will arrive|Water service will be interrupted nghĩa là tạm ngừng cấp nước.
Why should listeners call reception?|To request a workspace|To report a broken valve|To arrange a delivery|To change an address|Cần đặt bàn làm việc ở tầng một.
Shuttle|Welcome to Bay Airport. Passengers heading to the downtown hotels should follow the green signs to exit three. Our shuttle now stops at the west end of the terminal because the main road is under repair. Buses leave every twenty minutes. Please buy a ticket at the kiosk before boarding, as drivers can no longer accept payment.
Where is the announcement made?|At an airport|At a hotel|On a train|At a parking garage|Lời mở đầu chào hành khách tại Bay Airport.
Why has the boarding location changed?|Roadwork is taking place|A bus broke down|Traffic has decreased|A hotel has moved|The main road is under repair nghĩa là đường đang sửa.
What must passengers do before boarding?|Purchase a ticket|Call the driver|Show a room key|Print a map|Hành khách phải mua vé tại kiosk.
Studio|Hi Nora, this is James from Cedar Studio. I have finished editing the photos of your restaurant. The pictures of the dining room are ready, but I would like to take the kitchen photos again. The windows reflected some of my equipment. Could I come by tomorrow before you open? Please text me a time that works for your chef.
What does James most likely do?|Takes photographs|Installs windows|Designs kitchens|Prepares meals|James chỉnh sửa ảnh và muốn chụp lại.
What caused a problem?|A reflection in some windows|A missing camera|A crowded dining room|An incorrect address|Kính phản chiếu thiết bị chụp ảnh.
What does James ask Nora to do?|Suggest a suitable time|Send a menu|Choose an album|Pay an invoice|Please text me a time là yêu cầu nhắn giờ phù hợp.
Store briefing|Before we open, I want to thank everyone who stayed late to arrange the new summer display. Customers will see it as soon as they walk in. The price cards for the sunglasses are still missing, though. Daniel will print those after this meeting. Meanwhile, please check that every item on the front tables has a working security tag.
Who is listening to the talk?|Store employees|Bus drivers|Tourists|Office tenants|Trưng bày và bảng giá là hoạt động bán lẻ.
What did some people do last night?|Set up a display|Advertise a job|Order some tables|Test a printer|Stayed late to arrange là ở lại muộn để trưng bày.
What should listeners check?|Security tags|Cash receipts|Window locks|Staff schedules|Mỗi sản phẩm cần tem chống trộm hoạt động được.
Workshop|Would you like to prepare healthy lunches in less than twenty minutes? Join chef Olivia Park this Saturday at the Green Street Community Center. She will show you how to turn leftover vegetables into colorful salads. All ingredients are included in the registration fee. Bring a container so you can take your creations home. Only five places remain, so visit our website today.
What is being advertised?|A cooking class|A delivery service|A lunch special|A garden show|Đầu bếp hướng dẫn học viên thực hành.
What will participants learn to use?|Leftover vegetables|Fresh seafood|Dried fruit|Frozen meat|Món salad tận dụng rau còn dư.
What should participants bring?|A food container|A printed recipe|Some vegetables|A kitchen knife|Hộp đựng giúp mang món đã làm về nhà.
Meeting|Hi Jordan, I just heard from our clients in Boston. Their flight was canceled, but they still want to review the proposal this afternoon. I have sent everyone a link to a video meeting. Could you test the microphone in the conference room before two? I will share the slides from my laptop, so there is no need to print copies.
Why will the clients attend remotely?|Their flight was canceled|Their office is being painted|Their train was late|They want an earlier meeting|Chuyến bay bị hủy nên khách hàng họp trực tuyến.
What should Jordan do?|Test a microphone|Book a flight|Revise a proposal|Email an invitation|Cần kiểm tra micro trước hai giờ.
Why are printed copies unnecessary?|Slides will be shared electronically|The meeting has been postponed|Nobody will attend|The printer is broken|Người gọi sẽ chia sẻ trang trình chiếu từ máy tính.
Garden hours|Here is a reminder for visitors to the city gardens. Starting next Monday, the gates will stay open until eight in the evening, two hours later than usual. The extended hours will continue through August. The small cafe near the pond will still close at five. On Friday evenings, volunteers will lead free walks beginning at the rose garden.
What changes next Monday?|The gardens' closing time|The admission fee|The location of a cafe|The number of entrances|Cổng vườn sẽ mở đến tám giờ tối.
When do the gates normally close before the change?|Six in the evening|Five in the evening|Seven in the evening|Eight in the evening|Tám giờ trừ hai tiếng là sáu giờ.
Where do the Friday walks start?|At the rose garden|By the pond|At the cafe|By a library|Beginning at the rose garden chỉ điểm tập trung.
Office|The carpet on the third floor will be replaced over the weekend. By Friday afternoon, please move any personal items from underneath your desks into the labeled boxes in the hall. The contractors will move the furniture themselves. If you plan to work on Saturday, use the spare desks on the first floor. Your usual workspace will be ready on Monday.
What will the contractors install?|New carpet|New lighting|New computers|New windows|Thảm trên tầng ba được thay mới.
What should employees do by Friday afternoon?|Pack personal belongings|Move desks|Label the doors|Submit a work schedule|Nhân viên cần cất đồ cá nhân vào thùng.
Where can staff work on Saturday?|On the first floor|At a nearby hotel|On the third floor|At a client's office|Tầng một có bàn làm việc trống.
Survey|Our latest customer survey shows that people love the speed of our bicycle repairs. However, several customers said they had trouble finding out when their bikes were ready. Beginning tomorrow, our booking system will send a text message as soon as a mechanic marks a job complete. Please confirm each customer's mobile number when you accept a bicycle for repair.
What did customers praise?|The speed of repairs|The selection of bicycles|The low rental prices|The convenient location|Khách hàng hài lòng vì sửa xe nhanh.
What problem will the new system address?|Uncertainty about pickup times|A shortage of parts|Long waiting lists|Incorrect charges|Khách sẽ biết khi xe đã sửa xong.
What information should listeners verify?|A phone number|An order total|A home address|A bicycle model|Nhân viên cần xác nhận số điện thoại.
Conference|Before you leave, I have some good news. Our keynote speaker has agreed to make her presentation available online. You will receive a link by email on Wednesday. The recording will be accessible for one month. To help us choose topics for next year's conference, please complete the short survey on the back of your program and leave it at the exit.
What has been authorized?|Online access to a talk|A longer conference|A venue change|An extra fee|Diễn giả đồng ý cho chia sẻ bài trình bày.
How long will the recording be available?|One month|One week|Two days|One year|Accessible for one month là truy cập trong một tháng.
Why are listeners asked to complete a survey?|To suggest future topics|To request an email link|To register for a workshop|To rate a hotel|Ban tổ chức cần chọn chủ đề cho năm tới.
`;
const rows = (s) => s.trim().split('\n');
export function makeChoice(prompt, answers, explanation, seed, tag) {
  const [correct, ...choices] = answers;
  const answer =
    answers.length === 3
      ? [1, 0, 2, 0, 1, 2, 2, 1, 0, 1, 0, 2, 1, 0, 2, 0, 2, 1, 1, 2, 0, 2, 1, 0, 0][seed - 7]
      : Math.imul(seed ^ (seed >>> 3), 0x9e3779b1) >>> 30;
  choices.splice(answer, 0, correct);
  return { prompt, choices, answer, explanation, tag };
}
const spoken = (q) => q.choices.map((s, j) => 'ABCD'[j] + '. ' + s).join('\n');
const photoGroups = rows(photos).map((row, i) => {
  const [n, a, b, c, d, why] = row.split('|'),
    q = makeChoice(
      'Which statement best describes the photograph?',
      [a, b, c, d],
      why,
      i + 11,
      'Mô tả ảnh',
    );
  return {
    id: 'r2-1-' + i,
    part: 1,
    title: 'Ảnh ' + (i + 1),
    image: '/assets/exam-photos/p1-0' + n + '.webp',
    alt: 'Ảnh bài luyện số ' + (i + 1),
    stimulus: spoken(q),
    questions: [q],
  };
});
const replies = rows(responses).map((row, i) => {
  const [ask, a, b, c, why] = row.split('|'),
    q = makeChoice('Choose the best response.', [a, b, c], why, i + 7, 'Hỏi và đáp');
  return {
    id: 'r2-2-' + i,
    part: 2,
    title: 'Hỏi và đáp',
    stimulus: ask + '\n' + spoken(q),
    questions: [q],
  };
});
export function grouped(text, part) {
  return text
    .trim()
    .split(/\n(?=[^\n|]+\|[^\n|]+$)/m)
    .map((block, i) => {
      const [header, ...qs] = rows(block),
        [title, stimulus] = header.split('|');
      const tag = part === 3 ? 'Hội thoại' : part === 4 ? 'Bài nói ngắn' : 'Đọc hiểu';
      return {
        id: 'r2-' + part + '-' + i,
        part,
        title,
        stimulus: stimulus.replaceAll('~', '\n'),
        questions: qs.map((line, j) => {
          const [prompt, a, b, c, d, why] = line.split('|');
          return makeChoice(prompt, [a, b, c, d], why, part * 100 + i * 7 + j, tag);
        }),
      };
    });
}
export const listening = [
  ...photoGroups,
  ...replies,
  ...grouped(conversations, 3),
  ...grouped(talks, 4),
];
