// Original scripts. When published, this material is immutable for old attempts.
export const photographs = `
kitchen|A bowl is on a kitchen worktop.|A cupboard door is open.|Some plates are stacked in a sink.|A refrigerator is being moved.|Cái tô nằm trên mặt bàn bếp.
park|A bicycle is leaning against a bench.|Two people are riding bicycles.|A bench is being painted.|Some bicycles are hanging from a rack.|Xe đạp tựa vào ghế dài, không có người ngồi trên xe.
dock|Several parcels are on a hand truck.|A truck is passing under a bridge.|A worker is sealing a carton.|A ladder has been placed beside the door.|Các kiện hàng đang nằm trên xe đẩy tay.
office|A lamp is beside a computer monitor.|Some file drawers are open.|A monitor is mounted on a wall.|An office chair is being repaired.|Đèn bàn nằm cạnh màn hình máy tính.
terrace|An umbrella is shading a table.|A waiter is pouring a drink.|Several tables have been folded.|Some chairs are being carried inside.|Ô mở phía trên bàn và tạo bóng che.
workshop|Some tools are hanging on a board.|A shelf is being taken down.|A toolbox is open on the floor.|A pair of gloves is lying in a drawer.|Các dụng cụ được treo trên bảng.
`.trim();

export const responses = `
Which shelf holds the visitor badges?|The one above the coat hooks.|Guests are arriving in ten minutes.|A badge costs fifty cents.|Which shelf hỏi kệ nào, ngay phía trên móc áo.
How much paper should I order?|Two boxes ought to be enough.|The order was delivered yesterday.|I left it next to the printer.|Câu đáp nêu số lượng giấy cần đặt.
Did you finish uploading the product photos?|All except the ones we took this morning.|They were taken by the front entrance.|The new camera is in my bag.|All except xác nhận gần như đã hoàn thành.
Why are the blinds down in the studio?|The afternoon sun shines directly on the screen.|They were made by a local company.|I usually sit near the door.|Lý do là ánh nắng chiếu thẳng lên màn hình.
Who will introduce our guest speaker?|The event coordinator has offered to do it.|At the start of the second session.|She gave an excellent presentation.|Người điều phối sự kiện sẽ giới thiệu.
Would you mind leaving the gate unlocked until the van arrives?|Not at all. I'll tell security as well.|The driver had the wrong address.|The gates are made of steel.|Not at all đáp lại Would you mind và người nói sẽ báo bảo vệ.
How long can I keep this parking permit?|Until the end of the calendar month.|There are spaces behind the lab.|The permits are printed on yellow paper.|Until nêu thời hạn sử dụng.
Is the smaller package still available?|It sold out just before lunch.|The small meeting room is free.|Please weigh it before we send it.|Sold out nghĩa là đã hết.
What should we do with the empty crates?|Leave them outside for the supplier to collect.|The new order has twelve crates.|The truck usually arrives on Monday.|Câu đáp chỉ cách xử lý thùng rỗng.
Do you prefer to receive your statement by email or by post?|I'd rather have a paper copy.|I paid my bill on Tuesday.|The post office closes early.|Bản giấy là lựa chọn phù hợp với gửi qua bưu điện.
Wasn't the tax workshop scheduled for this afternoon?|It was, but the instructor moved it to tomorrow.|I have not paid the fee yet.|The workshop room has a large window.|It was xác nhận lịch ban đầu, sau đó nêu lịch đổi.
How far is the head office from here?|About fifteen minutes on foot.|It is on the fifteenth floor.|I start work at eight every day.|Câu đáp mô tả khoảng cách bằng thời gian đi bộ.
Can you put another chair by the window?|Sure. There is a spare one in the hallway.|The window has already been cleaned.|I opened the curtains this morning.|Có ghế dư và đồng ý mang đến.
When will the expense claim be processed?|As soon as your manager signs it.|It should have a receipt attached.|The hotel bill was expensive.|Câu trả lời nêu thời điểm phụ thuộc chữ ký.
Is Mia taking the early flight on Thursday?|You should check her updated itinerary.|Her suitcase is heavy.|The ticket desk opens at six.|Lịch trình cập nhật mới có câu trả lời đáng tin.
Where did you learn to repair those old radios?|At an evening course at the technical college.|It takes about an hour to fix one.|I usually repair two a week.|Where hỏi địa điểm học.
The drinks machine is out of cups.|I'll put a fresh stack next to it.|It only takes coins.|My coffee was hot this morning.|Bổ sung cốc giải quyết việc thiếu cốc.
Whose signature do we need on the agreement?|The building owner's, not the site manager's.|The contract starts in June.|I'll print two more copies.|Whose hỏi chữ ký của ai.
Are you ready to demonstrate the new scanner?|I need a minute to turn it on first.|The old one is in the storage room.|I paid for it in cash.|Cần bật máy trước, tức chưa sẵn sàng.
Why did the delivery truck return to the warehouse?|One of the boxes had the wrong label.|The loading dock is around the corner.|It is a brand new truck.|Nhãn sai giải thích việc xe quay lại.
How often will the roof be inspected?|Once each year, before the rainy season.|The roof was repaired last March.|It costs more than we planned.|How often hỏi tần suất.
Could we get a larger room for the rehearsal?|Let me see what is free after four.|I like the sound in this room.|The rehearsal lasted an hour.|Người đáp sẽ kiểm tra phòng trống.
Should we replace the worn handles or the whole cabinet?|The frame is sound, so let's just change the handles.|There are ten cabinets in the store.|We bought new handles last year.|Khung còn tốt nên chỉ cần thay tay nắm.
The label says this fabric must be washed by hand.|Then we shouldn't put it in the machine.|The fabric store is across the street.|My hands are cold.|Hướng dẫn giặt tay dẫn đến không dùng máy.
Why don't we review the first draft together before sending it?|Good idea. I can meet right after lunch.|The final version was printed last Friday.|All parcels must be sent by courier.|Đồng ý với đề xuất và đưa thời gian gặp.
`.trim();

export const conversations = `
@Logistics|The glass panels need to reach the exhibition space by noon.~The freight elevator is under inspection until eleven. Could we unload at the west ramp instead?~Yes. I'll send the driver a map and ask the crew to meet the truck there.
What is being transported?|Glass panels|Studio lights|Floor tiles|Office desks|Câu đầu nêu glass panels.
Why can't they use the elevator immediately?|It is being inspected.|It requires a new key.|It is too small.|A cleaner is using it.|Elevator đang được kiểm tra.
What will the first speaker send?|A map|A payment receipt|A set of photographs|A vehicle schedule|Người nói sẽ gửi bản đồ cho tài xế.
@Software|The new booking form is ready, but the confirmation email isn't reaching test users.~Did you check the sender address? We switched to the support mailbox this week.~You're right. I'll update the setting and test the form again with my work address.
What failed in the test?|An email did not arrive.|A page would not load.|A card was rejected.|A password could not be reset.|Email xác nhận không đến.
What changed this week?|The sender mailbox|The form design|The support hours|The user list|Họ đổi địa chỉ gửi sang hộp thư hỗ trợ.
How will they check the fix?|Submit a trial booking again.|Call a customer.|Restore the old form.|Turn off email notices.|Người nói sẽ dùng địa chỉ công việc để thử lại.
@Music|Is there room to store my cello while I attend the lecture?~The lockers are too small, but the orchestra office can keep large instruments until six.~That works. I'll pick it up before the evening rehearsal.
What does the visitor want to store?|A musical instrument|A suitcase|A display stand|A raincoat|Cello là một nhạc cụ.
Why are the lockers unsuitable?|They are too small.|They are already occupied.|They are across town.|They are closed for repairs.|Too small nêu lý do trực tiếp.
When will the visitor collect the item?|Before a rehearsal|During a lecture|The following morning|After a concert|Người nói lấy trước buổi tập tối.
@Payments|Our invoice shows a fee for Saturday setup. The team set up on Friday, before the weekend rate began.~I can see the date on the access record. I'll remove the extra charge and issue a new invoice.~Thank you. Please send a copy directly to our accounts department.
What is the first speaker questioning?|An extra fee|A cancellation date|A delivery address|A work schedule|Họ thắc mắc phí lắp đặt cuối tuần.
What verifies the installation date?|An access record|A photograph|A booking email|A payment receipt|Người đáp kiểm tra bản ghi ra vào.
Where should the revised document go?|The accounts department|A site entrance|A hotel desk|A distribution center|Cần gửi bản sao cho phòng kế toán.
@Beekeeping|The community garden wants to add two bee boxes next spring. Would your team advise us on where to put them?~Certainly. We'll check the flight paths and make sure the entrances face away from the children's path.~I'll arrange a site visit after the new fence is installed.
What does the garden plan to add?|Two bee boxes|A second playground|A plant shop|A glass greenhouse|Bee boxes là các hộp tổ ong.
What matters when choosing a location?|The direction the bees leave the boxes|The color of the fence|The width of the main gate|The height of the nearby buildings|Hướng cửa tổ phải tránh lối trẻ em.
What happens before the site visit?|A fence is installed.|A garden closes for winter.|A new trainer is hired.|A pathway is removed.|Sau khi hàng rào mới được lắp mới hẹn khảo sát.
@Bank|I need change for a market stall. Could I get smaller notes for these two large ones?~Of course. Do you want the same number of five-dollar and ten-dollar bills?~More five-dollar bills, please. Most of our items cost less than ten dollars.
Why is the customer at the counter?|To exchange large bills for smaller ones|To report a lost card|To deposit a cheque|To open a business account|Khách cần tiền mệnh giá nhỏ cho quầy chợ.
Which notes does the customer need more of?|Five-dollar bills|Ten-dollar bills|Twenty-dollar bills|Fifty-dollar bills|Khách nói More five-dollar bills.
Why does the customer prefer those notes?|Most items are inexpensive.|The bank limits transactions.|The market does not take cash.|The larger notes are damaged.|Đa số mặt hàng giá dưới mười đô nên dễ trả tiền thừa.
@Cleaning|The museum opens at ten, but the entrance floor is still wet.~We can put a temporary runner down, but it has to be taped firmly so visitors don't trip.~I'll ask the facilities assistant to check the edges before we unlock the doors.
What is the concern before opening?|A wet floor|Broken lights|A faulty alarm|A missing exhibit|Sàn ở lối vào vẫn ướt.
What is the proposed temporary measure?|Lay down a runner.|Move the opening date.|Open a rear door only.|Cover the walls.|Runner là tấm thảm dài dùng tạm.
Who will verify the safety measure?|The facilities assistant|The museum guide|The ticket manager|A security trainer|Người hỗ trợ cơ sở vật chất sẽ kiểm tra các mép.
@Café|The cold display case is working again, but the replacement thermometer hasn't arrived.~There is a spare thermometer in the main kitchen. Let's use it and record the temperature before we put the desserts back.~I'll bring it over now.
What has already been repaired?|The chilled display case|The coffee machine|The kitchen sink|The cash drawer|Tủ trưng bày làm mát đã hoạt động trở lại.
Where is a spare device available?|In the main kitchen|At the front register|In the delivery van|At the supplier's office|Nhiệt kế dự phòng nằm ở bếp chính.
What must they do before putting the food back?|Record the temperature.|Wash the display glass.|Order more desserts.|Wait for the store to close.|Phải đo và ghi lại nhiệt độ.
@Research|The survey data looks complete, but seven responses don't have a postcode.~Keep those responses for the general report, but leave them out of the map. Otherwise the map may show a false cluster.~I'll add a note explaining why the totals differ.
What is missing from some responses?|A postcode|A product rating|A page number|A contact name|Bảy câu trả lời không có mã bưu chính.
Where should the incomplete responses be used?|In the general report|In the regional map|In the survey invitation|In the staff directory|Vẫn giữ các phản hồi này cho báo cáo chung.
Why will a note be added?|To explain a difference in totals|To request additional funding|To identify individual contributors|To announce a second survey|Ghi chú giải thích vì sao tổng số giữa báo cáo và bản đồ khác nhau.
@Photo walk|I signed up for the cliffside photo walk. Is the meeting point still the lighthouse?~Yes, but the fog has closed the upper trail, so we'll walk along the lower road instead. The workshop topic hasn't changed.~I'll bring a shorter lens, then. The buildings are closer to that road.
What event has the visitor booked?|A photography walk|A lighthouse repair tour|A cycling race|A boat trip|Người nói đã đăng ký buổi đi bộ chụp hình.
What has changed?|The walking route|The starting point|The workshop topic|The meeting time|Sẽ đi đường dưới thay vì đường mòn trên.
Why will the visitor bring a shorter lens?|The subjects will be closer.|The lens is easier to repair.|A long lens is not allowed.|It will be too dark to see.|Các tòa nhà gần đường hơn nên dùng ống kính ngắn.
@Attire|The sponsor would like the volunteer team to wear matching shirts for the river cleanup.~Our supplier has plain green shirts in stock, but adding a printed logo will take another week.~Let's use plain shirts this time. The event is on Sunday, and we can order printed ones for autumn.
Who will wear the shirts?|Cleanup volunteers|A hotel kitchen team|Museum visitors|A youth orchestra|Đây là áo cho tình nguyện viên dọn sông.
Why will the group choose plain shirts?|The logo would delay the order.|Green shirts are unavailable.|The sponsor dislikes the design.|The shirts will be sold online.|In logo mất thêm một tuần, không kịp Chủ nhật.
When might the printed shirts be used?|In autumn|The following Sunday|Tomorrow evening|Next winter|Họ dự định đặt áo in logo cho mùa thu.
@Clinic|I'd like to move my appointment to a day when I can take the bus. The first bus on Saturday reaches this clinic at ten thirty.~Our only slot on Saturday is at ten, but there are several slots on Monday afternoon.~I can make one of those. Is two forty still open?
What does the caller want to change?|An appointment time|A payment method|A bus route|A mailing address|Move my appointment là đổi lịch hẹn.
Why does Saturday not work?|The bus gets there too late.|The clinic is closed.|The caller has a work meeting.|The appointment costs more.|Xe tới 10:30 trong khi chỉ còn lịch lúc 10 giờ.
Which slot does the caller ask about?|Monday at two forty|Saturday at ten thirty|Monday at four twenty|Saturday at noon|Người gọi hỏi lịch 2:40 chiều thứ Hai.
@Workshop|We're testing a small solar light for a footpath. It worked all night in the courtyard, but under the trees it went dark before midnight.~The roof gets more sun. Could we put the panel there and run a longer cable?~Try that with one unit before we order cable for the entire route.
Where did the light stop working early?|Under the trees|On the roof|In the courtyard|At the main gate|Đèn dưới tán cây tắt trước nửa đêm.
Why move the panel to the roof?|It receives more sunlight.|It is easier to paint.|It faces the testing office.|It avoids visitors' view.|Trên mái có nhiều nắng hơn nên pin có thể sạc đủ.
What will the team do before ordering more material?|Test the change on one light.|Shorten the footpath.|Buy a different type of battery.|Take down all the lights.|Chỉ thử với một thiết bị trước.
`.trim();

export const talks = `
@Weather notice|This is a message for anyone taking today's boat tour. With strong winds expected after three, the tour will leave at half past one instead of two. If you cannot arrive by one fifteen to check in, call the desk. We can transfer your booking to a later date without a fee.
What is the purpose of the message?|To announce an earlier departure|To report a damaged vessel|To promote a second tour|To change the meeting place|Tour khởi hành sớm hơn do gió mạnh.
When should guests be checked in?|By one fifteen|By half past one|At two|After three|Người nghe phải làm thủ tục trước hoặc vào 1:15.
What can guests request at no charge?|A different tour date|A seat upgrade|A meal on board|A taxi to the pier|Có thể đổi ngày đặt tour miễn phí.
@Store message|Thank you for calling Kiln and Clay. Our studio is closed to visitors while we install a new ventilation system. Customers collecting orders can use the window beside the driveway between four and six. Please have your order number ready; you do not need to bring the original receipt.
Why is the studio temporarily closed?|New equipment is being installed.|There are not enough staff.|A large class has reserved it.|The windows were damaged.|Đang lắp hệ thống thông gió.
Where can orders be collected?|At a window beside the driveway|At the main counter inside|From a shop across the street|At a desk in the parking lot|Dùng cửa sổ cạnh lối xe vào.
What must customers provide?|An order number|The original receipt|Proof of age|A library card|Chỉ cần chuẩn bị mã đơn hàng, không cần hóa đơn gốc.
@Announcement|This spring the community center is starting a tool library. Instead of buying equipment you use only occasionally, you can borrow it for a week at a time. Our first open day is April ninth. Bring identification and a letter showing your current address if you want to join that day.
What service is being introduced?|Equipment lending|Home insurance|Bicycle repairs|Recipe exchanges|Tool library là nơi cho mượn dụng cụ.
How long is a standard loan?|One week|One evening|Two weeks|One month|For a week at a time là mượn từng tuần.
What should new members bring?|Evidence of their address|A set of their own tools|An online password|A recommendation from a member|Phải mang giấy tờ cho thấy địa chỉ hiện tại.
@Training|Welcome to the sample preparation room. Start by placing the sample in a clean jar and attaching its reference number. Use the scale nearest the sink only for heavy jars. For a jar under fifty grams, use the smaller scale beside the window. Enter the final weight in the green column of the sheet.
What step should trainees take first?|Put the sample in a clean jar.|Enter a number in the sheet.|Switch both scales on.|Wash their hands at the sink.|Start by chỉ bước đầu là cho mẫu vào lọ sạch.
Where is the scale for light items?|Beside a window|Nearest the sink|In a cabinet|Under a workbench|Lọ dưới 50 gram cân ở cân nhỏ bên cửa sổ.
Where should the weight be entered?|In the green column|On the jar label|In an online calendar|On the underside of the scale|Final weight được nhập vào cột xanh.
@Promotion|At Fern Corner, Saturday's plant swap is open to everyone, even if you have no plants to exchange. Arrive early if you want a seat at the pruning demonstration, as we have only twelve stools. The usual shop discount does not apply to drinks from the café.
Who may attend the swap?|Anyone interested|Only café customers|Only members of a garden club|Only people bringing plants|Ngay cả người không mang cây cũng được tham dự.
Why is early arrival recommended?|Seating for a demonstration is limited.|The shop closes before noon.|Entry becomes more expensive.|Plants cannot be left unattended.|Chỉ có 12 ghế cho phần hướng dẫn tỉa cây.
What is excluded from the discount?|Café drinks|Houseplants|Garden tools|Workshop materials|Ưu đãi không áp dụng đồ uống.
@Museum|If you're visiting the canal museum today, the south entrance is closed while staff replace a broken ramp. Enter through the courtyard and keep your ticket, as the café will give you a discount when you show it. The afternoon canal walk will start at its usual meeting place.
Why is the south entrance unavailable?|A ramp is being replaced.|A walk has been canceled.|A café is moving.|Tickets are sold out.|Nhân viên đang thay dốc bị hỏng.
Where should visitors enter?|Through the courtyard|From the café|From the cycle lane|Under the railway bridge|Lối vào nằm qua sân.
What benefit does a ticket provide?|A café discount|A souvenir bottle|A free locker|A guided bus ride|Xuất trình vé để được giảm giá ở quán.
@Radio|Commuters should expect a longer journey on the green line tomorrow. A full service will run as far as Market Square, but shuttle buses will take passengers from there to the university. You can use your usual ticket on the bus. The first train departs at the normal time.
Which travelers will need a shuttle bus?|Those continuing from Market Square to the university|Those going to Market Square from the city center|Those taking the blue line|Those leaving before the first train|Chặng sau Market Square đến đại học chuyển sang xe buýt.
What fare change is announced?|No separate ticket is needed.|A shuttle fee will apply.|Only cash will be accepted.|Students will travel free.|Dùng vé hiện tại trên xe buýt.
What remains unchanged?|The first departure time|The travel time to the university|The vehicles for the entire route|The final station on the train service|Giờ chuyến đầu vẫn như thường.
@Construction update|The playground crew finished setting the posts this morning. Please don't move the yellow markers: they show where the new benches will go. We still expect the playground to open next Monday, provided that the surface dries by Sunday evening.
What did the crew finish this morning?|Setting the posts|Painting the benches|Removing the markers|Drying the surface|Họ vừa dựng các cột.
What do the markers indicate?|Future bench locations|Open gates|Water pipes to avoid|Parts with wet paint|Mốc vàng đánh dấu vị trí đặt ghế.
What must happen by Sunday evening?|The surface must be dry.|All benches must be painted.|The gate must be replaced.|The equipment must be delivered.|Mặt sân cần khô để kịp mở cửa thứ Hai.
@Guided event|At this year's night market, the cooking stations will be arranged by region. If you need a dish with no dairy, look for a blue star on the menu card. A grey circle means the cook would like you to ask about the ingredients directly. Samples are included in your entry ticket.
How will the cooking stations be organized?|By region|By price|By opening time|By the size of the stall|Các khu được xếp theo vùng.
What does a blue star identify?|A dish with no dairy|A dish that costs extra|A cook taking a break|An item to order in advance|Sao xanh chỉ món không chứa sữa.
How do visitors pay for samples?|They are included with admission.|They pay each cook separately.|They need a shopping voucher.|They buy a second ticket online.|Mẫu thử đã bao gồm trong vé vào cửa.
@Solar co-op|The energy co-op has finished installing panels on the community hall. Our next event is a short tour of the monitoring room at nine on Saturday. Children are welcome, but the room can hold only six people at a time. Extra tours will run every twenty minutes until noon if needed.
What was recently completed?|A solar panel installation|A school safety inspection|A renovation of a kitchen|A display of historic machinery|Co-op đã hoàn thành lắp pin mặt trời.
How many people fit in the room at once?|Six|Nine|Twelve|Twenty|Phòng chứa tối đa sáu người một lượt.
How will the organizers handle extra demand?|Offer repeat tours.|Move the tour outdoors.|Limit attendance to adults.|Delay the start until noon.|Có thể thêm các lượt tham quan cách nhau 20 phút.
`.trim();
