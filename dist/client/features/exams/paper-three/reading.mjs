// Each row stores the correct response first; the form freezer sets stable positions.
export const grammar = `
Asha wrote the directions clearly so that visitors could follow _____ without a guide.|them|they|their|themselves|Them làm tân ngữ của follow và chỉ directions.
The technicians cannot begin the test _____ the power supply is stable.|until|among|across|during|Until đặt mốc chờ đến khi nguồn điện ổn định.
Before the meeting, please _____ the chairs into three short rows.|arrange|arrangement|arranged|arranging|Please đứng trước động từ nguyên mẫu trong câu yêu cầu.
All laptops delivered under this contract _____ a two-year warranty.|carry|carries|carrying|has carried|Laptops là chủ ngữ số nhiều; delivered mở đầu phần bổ nghĩa.
Anyone _____ needs more time may apply for an extension.|who|whom|whose|which|Who làm chủ ngữ của needs trong mệnh đề quan hệ.
The new signs are _____ than the blue ones we used last year.|more visible|most visible|visibility|visibly|Than báo hiệu cấu trúc so sánh hơn.
The tall cabinet was delivered _____ even though the outer box was wet.|undamaged|undamage|undamaging|unbrokenly|Undamaged là tính từ mô tả tình trạng tủ khi được giao.
A copy of the room plan can _____ from the event website.|be downloaded|downloaded|be downloading|have downloaded|Room plan nhận hành động tải xuống, nên cần can be + phân từ.
The photographs were taken _____ the museum was closed to the public.|while|during|despite|within|While nối hai mệnh đề; during không đứng trước một mệnh đề đầy đủ.
Key cards will be _____ at the reception desk after three.|available|availably|availability|avail|Sau be cần tính từ available.
All the staff have used this checkout system _____ the store opened.|since|during|throughout|within|Since đứng trước mốc bắt đầu và kết hợp với hiện tại hoàn thành.
The travel agent suggested _____ the overnight train instead of flying.|taking|take|to take|taken|Suggest + V-ing dùng để đề xuất một hành động.
Keep one signed copy for your records and send _____ to the tenant.|the other|the others|another ones|each others|Trong hai bản, the other chỉ bản còn lại duy nhất.
No one is permitted _____ the containers without a supervisor present.|to open|opened|opening|open|Be permitted + to-infinitive là được phép làm gì.
_____ its compact size, the new charger can power two devices at once.|Despite|Because|Although|Even though|Despite đứng trước cụm danh từ its compact size.
The invoice will be checked for _____ before a payment is approved.|accuracy|accurate|accurately|inaccurate|After for cần danh từ accuracy.
We expect visitor numbers to rise _____ the holiday weekend.|during|between|among|unto|During dùng trước một khoảng thời gian xác định.
The carpenter measured the openings _____ so the panels would fit.|carefully|careful|carefulness|care|Trạng từ carefully bổ nghĩa cho measured.
Our opening hours will remain the same _____ further notice.|until|toward|among|behind|Until further notice nghĩa là cho đến khi có thông báo tiếp theo.
The new screens need to be tested _____ the office reopens on Monday.|before|during|throughout|such as|Before đứng trước mệnh đề the office reopens.
Both the designer _____ the client approved the final logo.|and|or|nor|either|Both đi cùng and.
The hall is _____ for wheelchair users via the ramp on King Street.|accessible|accessibly|accessibility|access|Accessible là tính từ đứng sau is.
If the manager _____ the revised estimate today, we can start on Tuesday.|approves|approve|approving|will approved|If mở đầu điều kiện thực; manager chia động từ số ít.
The courier handed the envelope _____ to the project director.|directly|directness|direction|directed|Directly bổ nghĩa cách chuyển phong bì.
Devi could not attend the briefing, so her colleague took notes on her _____.|behalf|belonging|agreement|presence|On someone's behalf nghĩa là thay mặt ai.
The manager wants a short description of the accident, _____ the exact time and location.|including|included|includes|include|Including mở phần bổ sung các chi tiết cần ghi.
Our maintenance team _____ the lift by the time the morning shift arrived.|had repaired|will repair|has been repaired|repairs|By the time + quá khứ đơn nhấn mạnh hành động hoàn tất trước đó.
Please remind each candidate _____ two examples of previous work.|to bring|bringing|bring|brought|Cấu trúc remind someone to do something.
The project was paused because the original estimate was not _____ for materials.|sufficient|sufficiently|suffice|sufficiency|Sufficient là tính từ mô tả mức dự toán có đủ hay không.
Once all the forms are received, the committee will decide _____ to offer a second interview.|whom|whose|where|what|Whom làm tân ngữ chỉ người của offer.
`.trim();

export const completions = `
@The water refill station|Message from Facilities: The refill station on level two will be [1] _____ through Wednesday. A replacement valve arrived this morning, and a technician is [2] _____ to install it tomorrow. [3] _____. Please use the station beside the lifts on level one [4] _____ the repair is complete.
Choose the best word for blank [1].|unavailable|unavailability|unavailably|unavail|Trạng thái không sử dụng được cần tính từ unavailable.
Complete the repair update in blank [2].|scheduled|schedules|schedule|scheduling|Is scheduled to diễn tả việc đã xếp lịch.
Which sentence best fits blank [3]?|We need to test the station before reopening it.|The office gym offers weekend classes.|All staff photos were taken in May.|Our new meeting rooms seat eight people.|Kiểm tra trạm trước khi mở lại giải thích việc tiếp tục dùng trạm khác.
Choose the best link for blank [4].|until|although|because|instead|Until diễn tả thời hạn dùng trạm thay thế.
@A revised seating chart|Hi Jules, I have [1] _____ the seating chart we discussed. You will see that I moved the press tables closer to the entrance. This gives camera crews [2] _____ room to leave without passing in front of the stage. [3] _____. Could you confirm the plan [4] _____ Wednesday morning?
Choose the best word for blank [1].|attached|attaches|attaching|attach|Sau have là phân từ attached.
Complete the sentence about space, blank [2].|enough|many|several|fewer|Room nghĩa là không gian, danh từ không đếm được.
Which sentence fits blank [3]?|The number of tables has not changed.|The press release is about a different event.|The stage lights were bought on sale.|I will take the first bus tomorrow.|Câu làm rõ đây là thay đổi vị trí chứ không đổi số bàn.
Choose the deadline marker for blank [4].|by|during|between|around the|Confirm by Wednesday nêu hạn chót rõ ràng.
@Trail opening update|The south trail was damaged in March. Repair crews [1] _____ installing the railings last Friday. [2] _____, the surface needs one more safety check, so the trail remains closed. [3] _____. Maps of the detour are [4] _____ at both car parks.
Select the verb for blank [1].|finished|finish|finishing|will finish|Last Friday đòi hỏi động từ ở quá khứ.
Choose a transition for blank [2].|However|Therefore|For example|Similarly|However tạo tương phản giữa lắp xong tay vịn và việc chưa mở đường.
Which sentence fits blank [3]?|Visitors should follow the marked detour in the meantime.|The park office takes bookings for weddings.|The railings were painted blue two years ago.|Staff can now order new uniforms.|Nối tình trạng đóng đường với bản đồ đường vòng ở câu sau.
Select a description for the maps, blank [4].|available|availability|avail|availing|Available nghĩa là có sẵn ở hai bãi đỗ.
@Billing options|Dear customer, we are changing how monthly statements are [1] _____. Starting next month, the usual printed statement will be replaced with an email by default. [2] _____. To keep receiving paper statements, please update your preference before the fifteenth. This choice will not [3] _____ the amount you owe or the date on which payment is [4] _____.
Complete blank [1].|delivered|delivery|deliver|delivering|Statements nhận hành động gửi nên dùng bị động are delivered.
Which sentence belongs in blank [2]?|You can still choose paper at no extra charge.|Our offices will be renovated in September.|The latest logo is printed in blue.|You may cancel a delivery van by calling.|Câu sau chỉ thao tác để giữ lựa chọn giấy.
Complete blank [3].|affect|effectively|affected|affecting|Will not đi với động từ nguyên mẫu affect.
Complete blank [4].|due|duly|dues|duty|Payment is due nghĩa là khoản thanh toán đến hạn.
`.trim();

export const passages = `
@Garden supplies|Delivery note — Meadow Supply. Order: 18 bags of potting soil and 9 cedar planters. Nine planters and 12 bags of soil were delivered Thursday. The remaining bags will arrive Monday. This delivery does not require a signature. Empty reusable crates should be left behind the shed by noon Monday.
How many bags of soil remain to be delivered?|Six|Nine|Twelve|Eighteen|Đã giao 12/18 bao, còn sáu.
What should the recipient leave behind the shed?|Empty crates|Cedar planters|A signed note|The delivered soil|Thùng tái sử dụng để sau nhà kho.
When are the remaining bags due?|Monday|Thursday|Friday|Sunday|Phiếu giao hàng nêu thứ Hai.
@Swimming lessons|Riverside Pool: Beginner class members should use the changing room on the east side; the main changing room is being painted. Students whose class was canceled last week will receive a replacement lesson next Saturday at the same time. Ask at reception if you did not receive a confirmation message.
Why should beginners use the east changing room?|The main room is being painted.|The pool has extended its classes.|The east room is newer.|The usual room is reserved for visitors.|Lý do là phòng chính đang sơn.
Who will receive a replacement lesson?|Students whose lesson was canceled|Anyone who pays before Saturday|New beginner students only|Swimmers who missed reception|Chỉ học viên có tiết tuần trước bị hủy.
What should a student do if no confirmation arrives?|Ask at reception.|Register for a different level.|Wait outside the main room.|Call the painting company.|Thông báo chỉ hỏi tại lễ tân.
@Community oven|Notice to community kitchen users: Our shared oven is free for members, but anyone using it for the first time must attend a twenty-minute orientation. Orientations take place at 5:40 every Thursday. Bring an oven-safe tray so you can practice using the controls with your own equipment. The orientation does not reserve a cooking time.
Who must attend the orientation?|First-time oven users|Members who bring food to sell|Anyone booking on a Thursday|Staff who clean the kitchen|Hướng dẫn bắt buộc với lần đầu dùng lò.
What should people bring?|An oven-safe tray|A receipt|An oven manual|A pair of batteries|Mang khay chịu nhiệt để tập với thiết bị của mình.
What does the orientation not include?|A cooking reservation|An introduction to the controls|The opportunity to bring a tray|A short practice session|Dự hướng dẫn chưa có nghĩa là đặt giờ nấu.
@Invoice adjustment|Bill to Arbor Architects. The original fee was 840 dollars. We have deducted 90 dollars because you supplied all the reference photographs. The balance of 750 dollars is due May 3. Please include invoice AR41 in your bank transfer description. A separate invoice will cover the extra site visit requested yesterday.
Why was the fee reduced?|The client provided the photographs.|The project finished early.|The client attended a site visit.|The bank waived a fee.|Khách đã cung cấp ảnh tham khảo nên được giảm.
What should be included with the transfer?|An invoice identifier|A site photograph|A project schedule|A signed delivery slip|Phải ghi mã AR41 vào mô tả giao dịch.
Which service is not on this bill?|The extra site visit|The original design fee|Use of the reference photographs|The adjusted balance|Chuyến khảo sát bổ sung sẽ có hóa đơn riêng.
@Staff message|From Niko, Office Services: A lorry will block the regular bicycle entrance for a few hours on Tuesday morning while we unload the new furniture. Use the gate by the guard's desk until noon. This applies to cyclists only. People arriving on foot should continue to use the normal doors.
What is being delivered?|Furniture|Bicycles|Office stationery|Security equipment|Lorry giao nội thất mới.
Which group must change its route?|Cyclists|Pedestrians|Furniture buyers|Afternoon visitors|Thông báo nói applies to cyclists only.
When does the alternate arrangement end?|At noon on Tuesday|Before Tuesday morning|At the end of the workweek|After a security inspection|Dùng cổng tạm đến trưa.
@Volunteer schedule|A beach cleanup normally starts at 8 on the first Sunday of each month. In June only, it will start at 9 because most of the beach is under water at the usual hour. Meet by the recycling depot rather than the lifeguard station. Gloves and sacks are provided; please bring drinking water.
Why will June's cleanup start later?|Water covers much of the beach early.|A volunteer bus is delayed.|The depot is opening late.|Cleaning supplies have not arrived.|Nước ngập phần lớn bãi biển vào giờ cũ.
Where will volunteers assemble in June?|By the recycling depot|At the lifeguard station|Outside a bus depot|In a nearby café|Địa điểm mới là cạnh điểm tập kết tái chế.
What should volunteers supply themselves?|Drinking water|Rubber gloves|Cleaning sacks|Recycling bins|Găng và bao có sẵn; tự mang nước.
@Customer review|I bought the folding desk for a student apartment. It arrived on time, and it fits exactly between the wardrobe and the window. I stopped assembling it when I noticed that one hinge was loose. Customer service sent a new hinge that arrived the next day, so I kept the desk rather than returning it.
Why did the customer choose this desk?|It fits in a small space.|It includes an extra shelf.|The company offers free installation.|It has a waterproof top.|Bàn gập vừa với khoảng trống nhỏ.
What caused assembly to stop?|A loose hinge|A damaged top|A missing manual|An incorrect address|Một bản lề lỏng.
Why did the customer keep the desk?|A replacement part arrived quickly.|A repair service paid the customer.|The store refused the return.|The defect disappeared on its own.|Nhận phụ tùng ngay hôm sau.
@Festival desk|Lost property from the film festival can be collected in the library foyer until 6 p.m. on Sunday. Small items should be described to a volunteer rather than picked up from the display table. After Sunday, unclaimed belongings will be moved to the town hall.
When is the final day to collect items at the festival desk?|Sunday|Friday|Saturday|Monday|Bàn ở thư viện hoạt động đến hết 6 giờ Chủ nhật.
What must visitors do to claim small items?|Describe the item to a volunteer.|Look through the display table.|Pay a handling charge.|Bring a printed festival ticket.|Cần mô tả món đồ cho tình nguyện viên.
@Printer shutdown|The third-floor printer will be disconnected while new network cables are installed on Friday. Jobs still in the queue at 8 a.m. will be deleted. Use the printer on the second floor for urgent documents; it takes the same access cards.
Why will the printer be disconnected?|To install network cables|To clear a paper jam|To replace a damaged tray|To check access cards|Dây mạng mới là lý do.
What happens to unprinted jobs at 8 a.m.?|They will be deleted.|They will be printed downstairs.|They will be sent by email.|They will stay in the queue overnight.|Hàng đợi còn lại sẽ bị xóa.
@Hotel offer|Guests staying at least three nights in October receive one free breakfast per room on the morning after arrival. The offer does not include room service. To claim it, present the voucher received at check-in before ordering in the restaurant.
Who qualifies for one free breakfast?|Guests staying at least three nights in October|Anyone ordering room service in October|Guests who arrive before breakfast|Anyone who pays in advance|Điều kiện là tối thiểu ba đêm trong tháng Mười.
Where must the voucher be presented?|In the restaurant|At a room service desk|On the booking website|At the front door before check-in|Xuất trình phiếu tại nhà hàng trước khi gọi món.
@Signing for deliveries|Workshop notice: Parcels under five kilograms can be accepted at the upstairs counter. Anything heavier must go to the loading door on Mercer Lane. If a driver cannot find the loading door, call the warehouse supervisor rather than leaving the parcel outside.
Where should a six-kilogram parcel be delivered?|At the Mercer Lane loading door|At the upstairs counter|At the front entrance|By the gate outside|Trên năm ki-lô-gam phải vào cửa bốc dỡ.
What should a driver do if the door is difficult to locate?|Phone the warehouse supervisor.|Leave the parcel outdoors.|Take the parcel back immediately.|Ask at the upstairs counter.|Thông báo yêu cầu gọi giám sát kho.
`.trim();

export const bundles = `
@Map printing|[Email from Noor, Monday] Could you print 200 copies of the new visitor map for June 5? Use the blue version and deliver them to the visitor entrance, not to my office. I can send the final file by 4 p.m. today. ## [Reply from Lake Print] If we receive the file before 4 p.m. Monday, we can deliver on the morning of June 5. The blue paper costs 24 dollars more than white paper. If you need a waterproof map, we can add a coating, but delivery would then be on June 7.
How many maps does Noor request?|200|24|100|400|Số lượng trong email là 200 bản.
Where are the maps to be delivered?|To the visitor entrance|To Noor's office|To a gallery exit|To the printing shop|Email phân biệt visitor entrance với văn phòng cá nhân.
How much extra is blue paper?|24 dollars|4 dollars|7 dollars|No extra charge|Nhà in báo chênh lệch 24 đô.
What would delay delivery until June 7?|Adding a waterproof coating|Printing the blue version|Delivering in the morning|Sending the file before four|Lớp chống nước khiến ngày giao lùi sang 7/6.
What must Noor do to keep the June 5 delivery option?|Send the file before four on Monday and omit the coating.|Send it after four with a waterproof finish.|Accept white paper and change the delivery entrance.|Collect it from the print shop on June 7.|Kết hợp điều kiện về giờ gửi với lựa chọn không phủ chống nước.
@Roof garden booking|[Garden tour schedule] May 16: 10:00 — herbs, no stairs; 11:30 — shade plants, one flight of stairs; 14:00 — rainwater tanks, lift available. Bring a sun hat. Prices: adults 8 dollars, children 4 dollars. ## [Message from Elena] I booked the 11:30 tour originally. My father is coming with me and cannot use stairs. He would rather see the water tanks than the herbs. Could you move both adult tickets to the later suitable tour without charging us twice?
Which tour did Elena originally reserve?|Shade plants|Herbs|Rainwater tanks|A general welcome tour|11:30 tương ứng với cây ưa bóng.
Which tour best meets her revised needs?|The 14:00 rainwater tanks tour|The 10:00 herbs tour|The 11:30 shade plants tour|None of the tours|Tour bể nước có thang máy và đúng chủ đề ưa thích.
What is the combined listed price for two adults?|16 dollars|8 dollars|12 dollars|4 dollars|Hai vé người lớn, mỗi vé 8 đô.
What are guests advised to bring?|A sun hat|A raincoat|A printed map|A pair of garden gloves|Lịch tour yêu cầu mũ che nắng.
What payment concern does Elena raise?|She does not want to pay twice.|She needs a child's ticket refunded.|She is unable to pay with a card.|She was quoted the child price.|Cô muốn đổi hai vé mà không bị thu tiền lần nữa.
@Bike parts|[Supplier notice] Chain model Alder is available in boxes of 10 for 70 dollars. Model Bay is 80 dollars per box and not available for same-day pickup. Orders of at least three boxes include delivery at no charge. ## [Purchase request] Please order two boxes of Alder for our Saturday repairs. We need immediate pickup if delivery is not free. ## [Inventory note] A repair team used all but two Alder chains from the previous delivery. Saturday's bookings will need eighteen chains in total.
How many Alder chains come in one box?|Ten|Two|Eighteen|Seventy|Nhà cung cấp đóng hộp 10 sợi.
How much will two boxes of Alder cost before delivery?|140 dollars|70 dollars|150 dollars|160 dollars|2 hộp × 70 đô.
Why should the buyer collect this order?|Two boxes do not qualify for free delivery.|Same-day pickup is unavailable on Alder.|The store is not delivering this week.|The team needs to return empty boxes.|Miễn giao từ ba hộp nên theo yêu cầu sẽ nhận trực tiếp.
How many chains will remain after Saturday if the purchase is made?|Four|Two|Six|Twenty|2 sợi cũ + 20 sợi mới − 18 sợi sử dụng = 4.
Which model is not available for same-day pickup?|Bay|Alder|Both models|Neither model|Thông báo chỉ ghi Bay không có nhận trong ngày.
@Shared studio|[Amended timetable] Tuesday room bookings: Glass Room, 9–11 photo editing and 13–16 screen printing. Cedar Room, 11–13 frame repair and 14–16 portrait lighting. ## [Message from Priya] The portrait session needs a room without natural light. The Cedar Room blinds are broken. We could move the session to the morning if a room with working blinds is free from 10 to 11. ## [Facilities update] The Glass Room's blinds work. The photo editing team moved to an online meeting, so they will not need the room in the morning.
What is booked in the Cedar Room from 11 to 13?|Frame repair|Portrait lighting|Photo editing|Screen printing|Khung 11–13 ở phòng Cedar là sửa khung.
Why cannot the portrait session use the Cedar Room as planned?|The room cannot be darkened properly.|The room is reserved for an earlier workshop.|The power is off all day.|The timetable lists the wrong date.|Rèm hỏng, trong khi cần tránh ánh sáng tự nhiên.
What makes the Glass Room available at 10?|Photo editing will take place online.|The printing booking was shortened.|The room has been divided into two.|A portrait photographer canceled.|Nhóm chỉnh ảnh chuyển họp online.
Which session remains scheduled in the Glass Room in the afternoon?|Screen printing|Frame repair|Portrait lighting|A safety briefing|Lịch ghi 13–16 in lụa, không có thông báo đổi.
What should the studio coordinator propose?|Offer the Glass Room from 10 to 11.|Move portrait lighting to the Glass Room after 13.|Ask the photo editing team to return in person.|Leave the portrait session in the Cedar Room.|Đáp ứng giờ và rèm hoạt động, không vướng hoạt động khác.
@Furniture collection|[Workshop email] The storage benches are complete. Pickup appointments are offered at 9 and 11 on Saturday, or 15 on Monday. A large van is required for three or more benches; two or fewer will fit inside an estate car. ## [Club chat] Dara: We booked four benches at 11 on Saturday. Lin: Our van has been repaired and will only be ready at noon. Could we try the Monday appointment? My estate car could collect one or two this weekend, but we need all four at once on this project. ## [Workshop reply] The Monday slot is still open. Please confirm by noon Friday. We cannot leave benches outside because the forecast calls for rain.
How many benches does the club need to collect?|Four|One|Two|Three|Dara cho biết đã đặt bốn ghế.
Which pickup time is currently booked?|Saturday at 11|Saturday at 9|Monday at 15|Friday at noon|Lịch hiện tại là 11 giờ thứ Bảy.
Why is collecting all the benches on Saturday impractical?|The van will not be ready for the booked slot.|The workshop will be closed on Saturday.|The benches will not be finished until Monday.|The estate car has been sold.|Xe tải sẵn sàng lúc trưa, sau giờ hẹn.
What is the deadline to accept the Monday appointment?|Noon Friday|Noon Saturday|Monday at 15|Saturday at 9|Xưởng yêu cầu xác nhận trước trưa thứ Sáu.
Why will the shop not allow outside collection?|Rain is expected.|The benches need to be painted.|The loading area is closed.|The club has not paid.|Dự báo mưa khiến không thể để ghế ngoài trời.
`.trim();
