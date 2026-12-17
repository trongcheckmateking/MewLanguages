// Original listening practice. A row gives the prompt, answer, two distractors and transcript.
// The position of the answer comes from the reference index, never from the transcript.
import { keyData, swapVoice } from './key-data.mjs';
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((line) => line.split('|'));
const short = rows(`
What was replaced in the old cottage?|The furniture|The windows|The roof|The roof still keeps the rain out and the windows date back to eighteen eighty. The old chairs and tables, however, had to go. We bought new ones last week.
Why is Mia calling her manager?|To request a transfer|To ask for a pay rise|To take a holiday|I enjoy my job and the pay is fine. My family has moved north, though. Could I carry on doing the same work at our Leeds office?
When will the guests arrive?|6:30 pm|6:15 pm|7 pm|Dinner is at seven. Please open the doors at a quarter past six. Our guests are due half an hour before dinner.
What has just opened?|A shopping centre|A cinema|A library|We already had a cinema and a library. Now we have dozens of shops under one roof, just across the bridge.
What will they do tonight?|See a play|Watch a film|Go dancing|The film is sold out. I managed to get two seats at the theatre instead. The actors are performing a comedy.
Which sport does Ben watch most often?|Football|Tennis|Golf|I play tennis and sometimes golf. On television I never miss a football match.
How long is the journey now?|35 minutes|25 minutes|45 minutes|It used to take forty five minutes. The new road has cut ten minutes off the trip.
When can Sam visit?|Thursday morning|Tuesday morning|Thursday afternoon|Tuesday is full. I can see you on Thursday, but only before lunch.
How long does the workshop last?|Three hours|Two hours|Four hours|We start at ten and finish at one. There will be a short break at eleven.
Which colour did Ruth choose?|Red|Blue|Black|Blue is usually my favourite, but this time I bought the red one. They had no black ones left.
What will Paul do after school?|Play football|Go swimming|Watch a match|The pool is closed, so I am joining the school football team for training today.
Which subject did Eva enjoy most?|Art|History|Music|History was useful. Music was fun. But nothing beat drawing and painting in the art room.
How long may you keep the book?|Two weeks|A month|One week|You have fourteen days to bring this book back. For magazines the limit is seven days.
Which date has been confirmed?|Thursday the 13th|Tuesday the 11th|Friday the 14th|I made a mistake in the invitation. We meet on Thursday, the thirteenth, a day earlier than planned.
What does Jo order?|Iced tea|Hot tea|Orange juice|The juice looks nice. Actually, can I get a tea with ice and a slice of lemon?
When does Lee usually study?|In the afternoons|Early in the morning|Late at night|I work until noon. After lunch I spend two hours with my books. My evenings are free.
How will the group travel?|By train|By coach|By car|Driving would be tiring. We have reserved seats on the express from platform eight.
What is the purpose of the trip?|To see family|To attend a conference|To find a job|I go there for work every year. This time I am taking a week off to see my parents and cousins.
Which course did Anna join?|Photography|Painting|Cooking|I wanted to paint, but my new camera was a mystery to me. Now I am learning how to use it.
What marks the start of the path?|A large rock|A tall tree|A wooden sign|The sign blew down. Look for a huge stone on the right. The path begins there.
When will the parcel arrive?|Wednesday afternoon|Wednesday morning|Friday afternoon|The driver normally comes before lunch on Fridays. This week expect him after two on Wednesday.
In what year did the shop open?|2000|1990|2010|We celebrated our tenth anniversary in twenty ten. We first opened the doors in the year two thousand.
What does his sister do now?|She is a teacher|She is a nurse|She is a lawyer|My sister left the hospital last year. She now teaches science at a secondary school.
What does he suggest?|Meet without him|Cancel the meeting|Wait for him|My flight is delayed. Please start the meeting as planned. Send me your notes afterwards.
When is the appointment?|10:15|10:50|10:30|Come at a quarter past ten. By half past ten the doctor will be seeing another patient.
What does the host do first?|Offers a drink|Shows the garden|Serves dinner|Welcome in. Would you like something to drink before I show you around the garden?
What is missing from the kitchen?|Eggs|Milk|Flour|We have enough milk and flour for pancakes. Could you pick up half a dozen eggs on your way home?
What time do the doors open?|10 am|9 am|11 am|Staff arrive at nine. Visitors may enter from ten and the first talk starts at eleven.
Why was Dan late for dinner?|He worked late|His bus broke down|He got lost|The bus was on time. I had to stay at the office to finish a report before leaving.
What kind of film did they see?|An action film|A comedy|A romance|We expected a funny story. It turned out to be two hours of car chases and daring escapes.
Where can you collect a permit?|The town hall|The bank|The post office|The post office only handles payments. Take your receipt to the town hall to collect the permit.
How does Sara get to class?|By bus|By bike|By taxi|I sold my bike. Now I take the number twelve bus each morning.
When is the market busiest?|In the morning|At lunchtime|In the evening|Most people arrive before eleven. By lunchtime the place is almost empty.
Why is he going to the library?|He needs quiet time|He needs a laptop|He wants a new book|I have my books and laptop. With the neighbours building an extension, I just need somewhere peaceful to think.
What has changed for Kim?|She must drive to work|She can walk to work|She works from home|Our office moved out of town. There is no bus, so I have to take my car every day.
What are they collecting?|Clothes|Toys|Books|We have plenty of books and toys. What we need now is warm coats and jumpers.
Where is the new cafe?|On campus|Near the station|At the beach|The station branch closed. The new cafe is between the university library and the student centre on campus.
What was the hardest part?|Convincing her family|Saving money|Finding a flat|Rent was low and I found a room quickly. Getting my parents to agree to the move took months.
How old is the monument?|1,500 years|500 years|1,050 years|The houses are five hundred years old. The monument is three times as old as the houses.
Which floor is the studio on?|The first|The ground floor|The third|Go up one flight from reception on the ground floor. The studio is on the first floor.
How much will the repair cost?|£250|£200|£350|Parts cost two hundred pounds. With labour, the total comes to two hundred and fifty.
Where will the ceremony be held?|At the town hall|In the park|At the school|Rain is expected so the ceremony has moved from the park to the town hall.
What should guests bring?|Food|Drinks|Chairs|We have seats and plenty to drink. Please bring a dish to share with everyone.
How many runners took part?|10,000|1,000|12,000|Twelve thousand people entered. Two thousand withdrew, leaving ten thousand at the start.
Where did they have lunch?|In a park|In a cafe|At home|We made sandwiches at home and ate them on a bench in the park.
Which colour is still available?|Black|White|Green|The white and green shoes sold out. We still have black in your size.
What does Alex plan to do?|Run a business|Teach English|Study medicine|My parents hoped I would be a doctor. I am going to open my own company instead.
Which day is the shop closed?|Saturday|Friday|Sunday|We open every day, even Sunday, except Saturday.
What equipment did they buy?|Computers|Printers|Cameras|The printers still work. We spent the grant replacing all the old computers.
What can you see from the room?|Mountains|The sea|A busy road|The sea is around the corner. From our window we could see snow on the mountain peaks.
Which part of the book disappointed her?|The ending|The beginning|The title|The first chapter was brilliant. I just wish the writer had found a better way to finish the story.
Why did Amy call?|To say thank you|To apologise|To ask for help|I have finished moving now. I just wanted to tell you how grateful I am for all your help.
How many copies have sold?|Over 300,000|Exactly 30,000|Under 100,000|We printed a hundred thousand at first. Total sales have now passed three hundred thousand copies.
Where did he find the lamp?|At a market|Online|In a shop|I saw it online first. In the end I bought one at a stall in the weekend market.
What did she leave behind?|Her glasses|Her phone|Her coat|I have my coat and phone. I can hardly read the menu, though. My glasses are still at home.
Which team won a prize?|The women's team|The men's team|The junior team|The boys came close. The only trophy went to our women's team.
How long is the break?|15 minutes|50 minutes|10 minutes|We have a quarter of an hour before the next session. Please be back promptly.
What do they decide to do?|Go for a walk|Take a nap|Watch TV|I am too restless to sit indoors. Let's take a stroll along the river.
Which scarf belongs to her?|Long and red|Short and red|Long and blue|That short red scarf belongs to Sue. Mine is the same colour but much longer.
Which room needs painting?|The bathroom|The bedroom|The kitchen|The kitchen and bedroom are finished. Only the room with the shower still needs paint.
Where did Pat spend the weekend?|At home|At the beach|At a hotel|The weather ruined our beach plans. We stayed in and watched films all weekend.
Where are the keys?|In the kitchen|In the car|In the hall|I took the keys out of the car. You'll find them beside the kettle in the kitchen.
What was the weather like?|Cold and damp|Warm and dry|Hot and wet|We needed coats every day. It was chilly, and nothing ever seemed to dry.
How many tickets are left?|Three|Five|Two|Five seats were available this morning. A couple just bought two tickets.
How will they reach the museum?|On foot|By tram|By boat|The museum is only a block away. Let's walk there and save the tram fare.
What time does the train leave?|9:15|9:05|9:50|The train will be ten minutes late. Instead of nine oh five it will leave at a quarter past nine.
How was the speech?|Short|Very long|Hard to hear|The microphone worked perfectly. I expected an hour, but the speaker finished in five minutes.
What will he drink?|Tea|Coffee|Water|I usually have coffee. Today I would love a cup of tea with milk.
Where should they wait?|Outside the shop|Inside the shop|Behind the bank|The shop will still be locked. Meet me on the pavement just outside it.
How long was the flight?|Seven hours|Six hours|Nine hours|We expected six hours in the air. A change of route added another hour.
Why is Sue travelling?|To speak at a conference|To interview someone|To visit relatives|I have been invited to give the opening talk at a medical conference on Friday.
What did James sign up for?|A history class|A language class|A drama class|I considered drama but I was more interested in the past. I chose the course on ancient history.
Which way should visitors go?|South|North|West|The northern gate is shut. Follow the signs pointing south until you reach the lake.
What did the editor change?|The words|The pictures|The layout|The design and photographs stayed the same. She replaced a few words to make the message clearer.
Where did the fire start?|In the countryside|In the town centre|At the station|By noon the smoke had reached town. The flames started much earlier in fields beyond the village.
How much did they raise?|£3,250|£3,500|£2,350|Our target was three thousand five hundred pounds. We finished two hundred and fifty pounds short.
Which room should students use?|301|310|103|Room three ten is being cleaned. Please report to room three oh one instead.
How old is the winner?|21|20|22|She was twenty when she entered and turned twenty one the day before the final.
Why did he miss the trip?|He was ill|He lost his ticket|He was working|I had a ticket and a day off. Then I woke up with a fever and stayed in bed.
When does the class begin?|9:30|9:00|10:30|The building opens at nine. Your lesson starts thirty minutes later.
What do they agree to do?|Make plans later|Book a flight now|Cancel the trip|We both want to go. Let's wait until we know our work schedules before deciding on the details.
Where did they spend their holiday?|In the mountains|On an island|In a city|We avoided the crowded beaches. We rented a cabin high in the mountains for a week.
Where will the guide meet them?|At the main hotel door|In the dining room|By the pool|After breakfast please gather by the hotel's main entrance. Your guide will be waiting outside the front doors.
What did they travel on?|A river boat|A seaside train|A tour bus|We saw the city from the water. The little boat took us along the river and under six bridges.
Why did the town welcome both musicians?|They were in the town's favourite band|They grew up there|They taught at the local school|Neither musician grew up here, but they both played in a band that everyone in town loved.
Which code should you enter?|201030|210030|201300|Use the six digits in pairs. Twenty, ten, thirty. Press the green button to confirm.
What needs charging?|The phone|The camera|The laptop|My camera and laptop are ready. My phone battery is down to two percent.
When will the taxi arrive?|7:45|7:15|8:15|I asked for a car at eight. The driver can get here a quarter of an hour earlier.
What is their holiday plan?|Camping|Sailing|Skiing|We have borrowed a tent and sleeping bags. We are spending three nights under the stars.
What is the child fare?|£1.50|£3|£2.50|The adult fare is three pounds. Children pay half that amount.
What does she need to know?|Where to buy a desk|How to move a desk|When the desk will arrive|I need a new desk for my office. Can you recommend a good shop nearby?
Which entrance is open?|The east entrance|The west entrance|The north entrance|Repairs continue on the west and north sides. Please enter the building from the east.
Why was the event cancelled?|Bad weather|Low ticket sales|Staff illness|Every ticket sold. Unfortunately the storm made it impossible to hold the event safely.
Which platform do they need?|Platform 2|Platform 3|Platform 5|The service to York has changed platforms. Please go to platform two, opposite platform three.
When is the first tour?|Sunday at 9 am|Saturday at 9 am|Sunday at 10 am|There are no tours on Saturday. On Sunday the first group leaves at nine in the morning.
How long is the wait?|20 minutes|12 minutes|30 minutes|Your table will be ready in about twenty minutes. You are welcome to wait by the bar.
Why is the shop closing early?|There are too few staff|It is too hot|There are no customers|Customers are still waiting, but only one assistant turned up today. We simply don't have enough people.
How does he keep fit?|Cycling|Swimming|Running|I stopped running after a knee injury. Now I ride my bike along the canal each day.
Where is the pharmacy?|Opposite the hotel|Inside the hotel|Behind the hotel|Leave the hotel by the front door and cross the street. The pharmacy is straight ahead.
What did she like about the course?|It was practical|It was short|It was cheap|It took a year and cost a lot. What I loved was learning skills I could use at work straight away.
Where are the lockers?|Opposite the gift shop|Behind the cafe|Inside the gift shop|Stand with your back to the gift shop. The lockers are straight across the hall.
Who is coming to visit?|Her sister and the children|Her parents|Her cousins|My parents are away. My sister is bringing her two little ones over for lunch.
Who gave him the watch?|His best friend|His brother|His teacher|My brother helped choose the watch, but the person who paid for it was my closest friend.
Why did she become a nurse?|To help people|To earn more money|To travel abroad|The pay is modest. The real reward for me is making a difference when someone needs help.
What does Ray want to become?|A writer|A musician|A teacher|I play piano for fun. My ambition is to earn my living by writing novels.
What do the walkers need most?|Water|Sandwiches|Maps|There are signs and a cafe on the way. There is nowhere to fill your bottle, so bring plenty of water.
What does he suggest doing?|Going for a drive|Taking a walk|Staying in|It is too wet to walk. Let's take the car out and explore the coast.
How are the twins alike?|Their personalities|Their appearance|Their jobs|They look quite different and work in different fields. They are both equally patient and cheerful.
What must he wear?|A business suit|Jeans|A sports uniform|Friday is usually casual. For the client meeting this Friday, please wear a suit and tie.
Why do these animals stay together?|For protection|To stay warm|To find water|The main danger is attack. In a group, there is always one animal watching out for predators.
How much is a single ticket?|£1.50|£2|£3.50|A return is two pounds. A single costs one pound fifty.
When does the talk begin?|2 pm|1 pm|3 pm|We have lunch at one. The talk begins an hour later and lasts until three.
When will Tom be back?|2 pm|12 noon|4 pm|Tom left at noon and said he would be away for two hours. Try him again at two.
Where are they going next?|A park|A station|A cinema|The film has finished. We have an hour before the train, so let's go to the park.
Which dish has sold out?|Fish|Pasta|Chicken|We have chicken and pasta left. The table by the window just ordered the last fish.
Which flavour would she like?|Chocolate|Vanilla|Strawberry|I had strawberry yesterday. This time I will have chocolate, please.
Why does she admire her uncle?|He taught her a lot|He bought her presents|He was famous|He never gave expensive gifts. He showed me how to fix things and taught me most of what I know.
What is Mark going to do?|Go for a walk|See a film|Make lunch|After sitting all morning I need fresh air. I am going out for a short walk.
Which evening is free?|Tuesday|Monday|Wednesday|I have classes on Monday and Wednesday. The evening in between is free.
What is the problem with the job?|Irregular hours|Low wages|Long journeys|The wages are good and I live next door. I never know from one week to the next when my shifts will be.
What has replaced the old factory?|A new shopping centre|A stadium|An office block|They considered building offices. Instead they put up a brand new shopping mall on the factory site.
When is the lunch break?|1 pm|12 noon|2 pm|Keep working through noon today. We will stop for lunch at one and return at two.
Which drink is free?|Tea|Coffee|Juice|Coffee and juice cost extra. Help yourself to tea at no charge.
What colour are the walls now?|White|Yellow|Grey|We painted over the yellow walls. They are now as white as the ceiling.
What is the price with a student card?|£2.50|£5|£4.50|Admission costs five pounds. Show a student card to get in for half price.
How did they get home?|On foot|By bus|By car|We missed the last bus and had no car, so we walked all the way home.
What does the new shop sell?|Clothes|Furniture|Flowers|The flower shop moved out. The new place sells jackets, trousers and shirts.
How does the witness describe the man?|Thin|Heavy|Muscular|He was quite tall and so slim that his jacket seemed too big for him.
How many seats does the caller need?|One|Two|Four|My friends have already booked. I just need a single seat for myself.
How long will the repairs take?|Two weeks|Three days|Two months|The parts arrive on Monday. Expect the whole job to take a fortnight.
Which interests do they share?|Theatre and sport|Music and reading|Painting and travel|I read, and he paints. We both love going to plays and playing sport together.
Where will she take the children?|To the park|To the library|To the cinema|It is too nice to stay indoors. The children can play on the swings in the park.
Which sport will he try?|Golf|Tennis|Rugby|My friend has lent me some golf clubs. On Sunday I will try playing my first nine holes.
Where is the evening course held?|At a college|At a hotel|At a hospital|The hotel hosts the annual dinner, but all the evening lessons take place at the local college.
How many people can join?|20|12|25|We had twenty five applications, but the room holds only twenty people. Five have to wait.
Where is the printer?|In the corner|Under the desk|By the door|Walk past the door and the long desk. The printer is in the far corner of the room.
Where will the coach pick them up?|At the main entrance|At the side gate|In the car park|Coaches cannot enter the car park. Gather outside the main entrance at eight.
What did she buy for the party?|A dress|A skirt|A jacket|I tried on a jacket and skirt but put them back. I bought a green dress instead.
What is the caller ready to do?|Order a meal|Complain about the bill|Book a table|I've looked through your takeaway menu. Could I have two vegetable pizzas and a salad, please?
Which day is the deadline?|Friday|Thursday|Saturday|Please send your work by the end of Friday. Anything received on Saturday will be late.
Where was the artist born?|France|Spain|Italy|Her parents were Spanish and she now lives in Italy. She was born in the south of France.
What needs fixing?|A window|A lock|A door|The door shuts and the lock works. Cold air is coming through a broken window.
Which activity does the child prefer?|Drawing|Dancing|Reading|He likes stories, but he would rather spend the afternoon drawing animals with coloured pencils.
What does the band need?|A performance space|New instruments|More musicians|Everyone has an instrument and the band is complete. We just need somewhere to perform in public.
How does she save money?|Cooks her own meals|Shares a taxi|Buys lunch at work|I no longer buy lunch in the canteen. I cook at home and bring the food to work.
Why is he staying?|He enjoys working here|He needs a flat|He expects a pay rise|I have been offered more money elsewhere. I am staying because I really like the work I do here.
What will the teacher arrange?|A private lesson|A larger group|An online exam|You cannot attend the group on Friday. I will arrange a lesson just for you on Monday.
Where did they leave the map?|On a large rock|On a bench|Under a tree|We sat on a very big rock to eat. I remember putting the map down on the stone beside me.
How long is the walk to town?|15 minutes|50 minutes|5 minutes|The bus takes five minutes. If you go on foot, allow a quarter of an hour.
How will they get to the airport?|By bus|By taxi|By train|The train line is closed and a taxi costs too much. We have tickets for the airport bus.
What does Nina do at lunchtime?|Goes for a walk|Reads a book|Goes shopping|I eat at my desk and then spend the rest of my break walking around the lake.
Which lesson has moved to Friday?|History|Science|Maths|Science and maths are on Thursday as usual. Your history lesson has been moved to Friday.
What was hard to remember?|The words|The melody|The steps|I knew the tune and the dance steps. Halfway through the song I forgot the words.
When will the bus arrive?|9:15|9:30|8:45|The bus normally arrives at nine. Today it is running fifteen minutes behind schedule.
What do the friends have in common?|Similar personalities|The same birthday|The same profession|Our jobs and ages are different. We get on because we are both calm and very curious.
What is the employee asking for?|A transfer|A longer holiday|A promotion|I would like to stay at my current grade. Could I move to the branch closer to my home?
How long did the interview last?|40 minutes|14 minutes|60 minutes|We started at ten and finished at twenty to eleven. It felt like a full hour.
What is the monthly rent?|£350|£305|£400|The total is four hundred pounds including fifty for bills. The rent alone is three hundred and fifty.
What did he pay for the bag?|$50|$15|$100|The label said a hundred dollars. I bought it in a half price sale.
Why did the passenger arrive late?|He missed a train|He lost his bag|He took a wrong turn|I got to the platform just as my train was leaving. The next one was an hour later.
What is her morning routine?|Going for a run|Doing yoga|Swimming|I used to swim after work. Now I get up early and run three miles before breakfast.
What time is the show?|7 pm|6 pm|8 pm|Doors open at six in the evening. The performance starts an hour later.
Why did the organiser write?|To request more money|To change the venue|To offer a refund|The hall costs more than expected. Could the committee increase our budget a little?
What was the highlight of the evening?|A surprise act|The food|The awards|The meal was good. The best moment was when an unannounced singer walked on stage and performed.
Where is the spare key?|In a drawer|On a shelf|In a bag|Look inside the top drawer of my desk. The spare key is under some papers.
What do the friends plan to do?|Have coffee|Have dinner|Go swimming|I cannot stay for dinner. I have time for a quick coffee at the cafe by the pool.
Why did the two students become friends?|They shared hobbies|They lived together|They were related|We lived miles apart. We became friends when we discovered that we both loved chess and photography.
What does he dislike about the new job?|The journey to work|The salary|The manager|I like my manager and the salary is fine. Spending two hours getting to the office is the only downside.
Where is the bookshop?|To the left of the square|To the right of the square|In the middle of the square|As you face the fountain, look along the left side of the square. The bookshop is beside the bakery.
What does the organiser recommend?|Use public transport|Drive alone|Hire a car|Parking is limited near the stadium. Please come by bus or train if you can.
How much is the cake?|£2.50|£2.15|£3.50|A slice of cake is two pounds fifty. With a drink it comes to three pounds fifty.
What will they do on arrival?|Tour the city|Go straight to bed|Visit a factory|Before we check into the hotel, our guide will take us around the main sights of the city.
Where is the driver waiting?|Outside the station|In the ticket office|On the platform|Walk through the station doors and look for a red car outside. I am waiting at the kerb.
When does the shop close?|5:30|5:15|6:30|The shop used to close at six thirty. We now shut an hour earlier.
Where can he change money?|At the bank|At the library|At the museum|The museum takes local currency only. The bank next door can exchange your dollars.
Which door should they use?|The front door|The back door|The side door|The side and rear entrances are locked after six. Please come through the front door.
How much time is left?|10 minutes|20 minutes|30 minutes|The test lasts half an hour. Twenty minutes have gone, so check your final answers now.
When does the train depart?|6:40|6:14|7:40|The next train to Bristol leaves at twenty to seven. Boarding starts at six thirty.
Where is her new home?|Next to the park|Opposite the station|Above the shop|We moved out of the flat above the shop. Our new house shares a fence with the park.
Where should the driver turn?|At the traffic lights|At the bridge|At the roundabout|Go straight over the bridge. Take a left at the traffic lights before the roundabout.
How much is the annual fee?|£135|£150|£115|The fee was a hundred and fifty pounds. This year it has fallen by fifteen pounds.
Where did he buy the shoes?|A department store|A market stall|A sports club|The market had nothing in my size. I found these on the second floor of a large department store.
Who is coming to the house?|An electrician|A painter|A plumber|The taps are fine now, but the lights keep going out. I have called an electrician.
What does she value most in her work?|Helping others|Travelling|Working alone|I spend most of my time indoors with a team. What matters most is being able to help other people.
What did the woman lose?|A bag|An umbrella|A jacket|I still have my umbrella and jacket. The blue bag I put under my seat has gone.
Who should the student contact?|Ms Brown|Mr Green|Ms White|Mister Green is away. Miss White handles payments only. Please speak to Miss Brown about the timetable.
Why did he return the shirt?|The size|The price|The colour|I loved the colour and it was a bargain. Unfortunately it was far too small for me.
What was wrong with the restaurant?|Slow service|Cold food|Loud music|The music was soft and the meal was hot. We waited almost an hour for anyone to take our order.
What kind of home does she live in?|A town house|A flat|A cottage|I left my country cottage last spring. Now I live in a narrow town house with three floors.
Which building is the tour about?|The town hall|The theatre|The museum|Our walk begins at the museum, but today we will explore the history of the town hall.
Where will the concert take place?|Inside the town hall|In the square|On the river bank|The outdoor stage is wet. Tonight's musicians will perform inside the town hall instead.
How long is the tour?|Three hours|Two hours|Five hours|We set off at two in the afternoon and get back at five, including a short tea break.
What is she planning to do?|Move abroad|Change schools locally|Stay with a neighbour|I have found a job overseas. Next month I am moving to another country.
How many students finished?|Eight|Eighteen|Ten|Ten students started the course. Two left early and all the others finished.
Why cannot he attend?|He has another appointment|He is sick|He is out of town|I am in town and feeling fine. Unfortunately I have already promised to meet a client at that time.
Which room is booked?|The meeting room|The dining room|The computer room|The computer room is busy. I booked the meeting room for our discussion instead.
How much is the deposit?|£10|£12|£20|The full price is twenty pounds. Pay ten pounds now to reserve your place and the rest on arrival.
Where are the friends meeting?|The railway station|The bus stop|The hotel|Take a bus from your hotel and get off at the railway station. I will meet you by the ticket machines there.
When does the office close?|5:30 pm|5 pm|6:30 pm|On weekdays you can visit us until half past five in the afternoon. On Saturdays we close at noon.
Which floor is the gallery on?|The second|The first|The third|Take the lift past the first floor and get off on the second. The gallery is on your right.
How long will delivery take?|Three days|Five days|One week|Standard delivery takes a week. You chose express delivery, so expect your order in three days.
What will they do first?|Get something to eat|Go shopping|Take photos|I am starving. Let's grab a sandwich before we explore the shops and take pictures.
What time is dinner?|7:30 pm|7 pm|8:30 pm|Please arrive at seven this evening for drinks. Dinner will be served half an hour later.
How much did she save?|$20|$40|$60|The original price was sixty dollars. I only paid forty dollars in the sale.
What does the gardener need?|Soil|Seeds|Water|I have a packet of seeds and a full watering can. I just need some fresh soil for the pots.
What must the student do next?|Write a report|Collect data|Give a talk|You have collected enough information. Now write up your findings in a report before you present them.
What did the children enjoy most?|The games|The snacks|The songs|The children liked the food and music. They were most excited about the games we played afterwards.
Why did she leave early?|It was cold there|It was noisy|It was crowded|The room was peaceful and almost empty. With no heating I felt so cold that I went home.
What is the guest's profession?|Historian|Architect|Journalist|Our guest writes about old buildings, but he does not design them. He is a historian who studies everyday life in the past.
What must students do to qualify?|Submit all work on time|Win a competition|Pay an extra fee|There is no extra charge or competition. To receive the certificate, hand in every assignment by its deadline.
`);
// Four accounts, followed by two unused choices. Labels precede the supporting detail.
const matches = rows(`
Avoid harsh chemicals~Vinegar cleans my windows just as well as the strong stuff in plastic bottles.|Donate old belongings~My neighbours take the clothes my children have grown out of.|Choose eco-friendly products~I look for the green label before paying for anything.|Reuse containers~Empty jars make perfect pots for my herbs.|Travel by bike|Collect rainwater
Shop online~Everything I need arrives after a few clicks on my computer.|Drive less~I leave my car in the garage and cycle most days.|Save electricity~I switch off lights and unplug appliances every night.|Save water~My showers now last just three minutes.|Use less paper|Repair furniture
Home delivery~Heavy parcels come right to my front door.|Lower prices~The same shoes cost much less on the website.|Save time~I finish my weekly shopping in ten minutes.|More choice~All the sizes and colours are available on the site.|Pay in cash|Try before buying
To relax~Soft piano pieces help me unwind after work.|On waking up~I turn on the radio before I even get out of bed.|To sing along~I know all the words and join in at the top of my voice.|To study~Instrumental music helps me focus on my homework.|To exercise|On the bus
Horse riding~My favourite part of the week is putting on the saddle.|Running~All I need is a pair of trainers and a long road to jog along.|Climbing~I love reaching the summit using ropes.|Mountain biking~I ride my bike down steep forest trails.|Swimming|Skating
In a gym~I train indoors on a machine near the weights.|On the beach~The sand is hard to run on but I love the waves.|In the street~I follow the pavements between the houses.|On a track~I run laps around the stadium.|In a park|At home
Dislikes exercise~I would rather do almost anything else than work out.|Helps with work~After a run I can concentrate much better at my desk.|Gets tired easily~Just a few minutes of jogging leaves me exhausted.|Enjoys company~Training is fun when my friends join me.|Needs new equipment|Competes regularly
Films~I stream a different movie every evening.|Friends~I use the internet to keep in touch with my old classmates.|Homework~I look up facts for my school projects.|Travel updates~I check the bus times before leaving home.|Shopping|News
To socialise~It is a great way to meet new people.|With children~I go along because my kids enjoy it.|For work~My employer asks me to attend every month.|Alone~I prefer to go by myself and enjoy the peace.|To compete|With parents
By bus~The number six stops right outside my school.|By car~My dad drives me there before work.|Walks alone~I go on foot and enjoy the time on my own.|Walks with a friend~My neighbour and I walk there together.|By train|By bicycle
In different places~I use the garden, the kitchen, or a cafe, depending on my mood.|In silence~I need a room without a sound.|With music~My headphones and a playlist help me concentrate.|Late at night~I start when everyone else has gone to bed.|At dawn|In a group
At a cafe~I order a coffee and sit at my favourite table.|In a park~I sit on a bench among the trees.|On public transport~The train journey gives me half an hour to read.|At home~My favourite armchair in my living room is perfect.|At school|In a shop
A quick visit~We had only ten minutes to see the whole place.|Got lost~I could not find my way back to the entrance.|Liked the technology~The interactive screens were the highlight for me.|Wants another visit~I am already planning to go back next weekend.|Too expensive|Poor service
`);
const debates = rows(`
The singer has an unusual voice|The lyrics are personal|Tickets cost too much|The live band sounds excellent
The centre needs repairs|The staff are friendly|The opening hours are too short|The fees should be lower
Roof gardens need more support|Fresh food should be affordable|Schools could grow vegetables|Local farms save space
Technology saves time|Companies need better training|Privacy matters most|Regular updates are essential
Modern art is exciting|Museums should be free|Artists need more public support|Schools should teach design
Young people should vote|Debates can change opinions|News reports can be biased|Local issues matter
The square needs trees|Traffic is a problem|The benches look uncomfortable|Residents should be consulted
Lectures are useful|Fees are high|Student clubs help newcomers|Exams cause stress
Beauty is difficult to define|Design belongs in schools|Nature inspires artists|Fashion changes too quickly
The office is quieter|Remote work saves money|Meetings are shorter|Training is still necessary
The actor was convincing|The role was difficult|The ending was surprising|The director made a good choice
The internet connects families|Online shopping is convenient|False news spreads quickly|Children need guidance
Home lessons are flexible|The timetable needs structure|Parents need support|Children miss their classmates
Screens can distract children|Games can teach useful skills|Parents should set limits|Schools need more computers
Cleaning beaches makes a difference|Volunteers need gloves|Local shops should help|The project needs publicity
Traditions attract visitors|The food is distinctive|Tourism changes local habits|Festivals are becoming expensive
Business customs vary|Learning the language helps|Local advice is valuable|Meetings take too long
`);
// Each episode pairs two distinct findings. The alternative choices are unconfirmed proposals.
const reports = rows(`
the midterm break|a shorter holiday|more revision time|longer weekends|cheaper travel|extra lessons|lower fees
a scientist's early life|a school experiment|a love of chemistry|a museum visit|a new friendship|a family holiday|a change of school
a scientist's career|a failed experiment|a new discovery|a prize|a promotion|a conference|a decision to retire
community sport|free coaching|more teenage players|new equipment|lower costs|a new stadium|shorter sessions
local football|a change of coach|better teamwork|longer training|more supporters|a new pitch|higher ticket sales
the sports centre|an evening class|more adult members|new showers|fewer injuries|a new pool|more competitions
a television drama|a new leading actor|higher viewing figures|a famous location|cheaper production|a shorter script|better reviews
a television series|a slower pace|a clearer story|a bigger cast|more publicity|a new director|a longer season
a popular series|a shocking ending|a public debate|a new soundtrack|an award|a guest actor|a film deal
sports advertising|local sponsorship|cheaper tickets|a television advert|increased sales|free samples|better facilities
online advertising|a short video|more website visits|a radio interview|larger orders|a poster campaign|more staff
festival sponsorship|a deal with a bank|a free concert|a new logo|a bigger audience|a celebrity visit|more volunteers
a novelist|a childhood diary|a first novel|a newspaper article|a writing prize|a trip abroad|a film script
regional development|a new railway|more tourism|a larger airport|cleaner air|a shopping centre|lower rents
a coastal region|a training scheme|more local jobs|a busy port|higher prices|a new motorway|more visitors
life after university|a short internship|a permanent job|a family loan|a new business|a year abroad|a second degree
security cameras|better lighting|clearer images|more cameras|less traffic|night patrols|fewer accidents
a new novel|a letter from a reader|a different ending|a family story|a sequel|a newspaper review|a new title
adult education|a mentoring programme|greater confidence|an online exam|a promotion|a reading list|higher pay
books at work|a reading group|better communication|a larger library|more free time|an author visit|a publishing deal
railway history|a steam engine|faster travel|a new bridge|lower fares|an electric train|longer holidays
the environment|a bottle deposit|less plastic waste|a traffic ban|quieter streets|a tree planting scheme|cleaner water
a musician|a school performance|a recording contract|a radio show|a tour abroad|a music lesson|a scholarship
the revised guide|a new map|fewer lost visitors|a shorter introduction|more sales|colour photographs|better reviews
happiness research|daily contact with friends|better mood|more exercise|better sleep|higher income|better grades
building design|larger windows|more daylight|a roof garden|cleaner air|a new entrance|easier access
a book review|short chapters|a faster pace|a famous setting|stronger characters|a new cover|higher sales
a literary review|a second narrator|a fresh perspective|a surprise ending|a film deal|a longer introduction|a clearer timeline
a crime novel|an early clue|a predictable ending|a new detective|a longer story|a dramatic arrest|a popular sequel
writer's block|a daily walk|a new idea|a holiday|extra income|a writing course|a publishing contract
professional behaviour|clearer emails|fewer complaints|formal clothes|better attendance|new desks|higher salaries
project planning|weekly reviews|fewer delays|a longer deadline|lower costs|extra staff|more sales
a product launch|free samples|more orders|colourful packaging|less waste|an early release|more publicity
a marketing campaign|a customer survey|a change in design|a television advert|an award|a discount|higher profits
writing a screenplay|a real incident|a stronger plot|a dream|a larger budget|a newspaper review|a new director
the new script|a group rehearsal|more natural dialogue|a longer ending|a shorter film|a new setting|lower costs
making a drama|an actor's suggestion|a different final scene|a technical problem|a delay|a new producer|a larger cast
concentration|a quiet room|fewer mistakes|background music|faster reading|strong coffee|better memory
modern society|longer working hours|less family time|urban parks|cleaner air|new technology|more leisure
customer service|a telephone helpline|quicker replies|a new website|more sales|a price cut|more customers
team motivation|public praise|greater enthusiasm|higher wages|less overtime|a team trip|better attendance
travel|a local guide|a deeper understanding|an early flight|a longer stay|a cheaper hotel|extra savings
a new restaurant|a simple menu|faster service|expensive furniture|higher prices|live music|more bookings
working from home|a separate desk|better focus|a new computer|longer meetings|a flexible schedule|more holidays
household budgets|a spending diary|lower monthly costs|a new account|higher interest|a second job|extra income
saving money|a weekly limit|fewer impulse purchases|a credit card|more debt|a pay rise|a longer holiday
personal finance|an automatic transfer|regular savings|a new loan|a bigger house|a shopping list|lower food bills
healthy sleep|a fixed bedtime|more energy|a new mattress|fewer headaches|a late meal|better digestion
sleep research|less screen time|deeper sleep|daily exercise|better fitness|an early dinner|lower costs
a young researcher|a laboratory visit|a career in science|a travel grant|a book deal|a school competition|a cash prize
nutrition|a balanced breakfast|better concentration|more water|clearer skin|smaller plates|less waste
a cycling trip|a shaded route|a cooler ride|a new bicycle|a faster finish|a shorter path|an early arrival
an online video|a funny mistake|millions of views|a famous actor|a film contract|expensive editing|an award
business strategy|a smaller product range|lower production costs|a merger|more stores|a new factory|more jobs
the music industry|online streaming|a wider audience|a concert tour|higher ticket prices|a new studio|better sound
productivity|short breaks|more accurate work|longer hours|more stress|a new manager|higher pay
a biography|private letters|a more personal account|old photographs|a longer book|a film interview|an award
a podcast|listener questions|livelier interviews|a new microphone|clearer sound|a shorter format|more downloads
a Greek art exhibition|a collection of pottery|a glimpse of daily life|a marble statue|a new gallery|a lecture series|a research grant
`);
const letters = 'ABCDEF';
const item = (question, code, choices) => ({
  question,
  code,
  choices: choices.map((label, i) => [letters[i], label]),
});
function abc(question, code, [correct, ...others]) {
  others.splice(letters.indexOf(code), 0, correct);
  return item(question, code, others);
}
export function listening(group, i, male = false) {
  const [title, raw, extra] = keyData[group][i];
  const solo = (script, questions) => ({ lines: [[i % 2 ? 'rms' : 'slt', script]], questions });
  if (group === 'short') {
    const [q, a, b, c, script] = short[i];
    return { ...solo(script, [abc(q, raw, [a, b, c])]), clue: title };
  }
  if (group === 'pairs') {
    const choices = Array(6),
      spare = matches[i].slice(4);
    const lines = matches[i].slice(0, 4).map((row, j) => {
      const [label, phrase] = row.split('~');
      choices[letters.indexOf(raw[j])] = label;
      return [['slt', 'rms', 'awb', 'slt'][j], 'Speaker ' + (j + 1) + '. ' + phrase];
    });
    for (let j = 0; j < 6; j++) choices[j] ??= spare.shift();
    return {
      title,
      clue: extra,
      lines,
      questions: [...raw].map((c, j) => item('Speaker ' + (j + 1), c, choices)),
    };
  }
  if (group === 'speakers') {
    const key = male ? swapVoice(raw) : raw,
      lines = [];
    const choices = [
      ['1', 'Man'],
      ['2', 'Woman'],
      ['0', 'Both'],
    ];
    const questions = debates[i].map((question, j) => {
      const first = j % 2 === 0 ? !male : male,
        code = key[j];
      const agree = code === '0' || code === (first ? '2' : '1');
      const statement = question[0].toLowerCase() + question.slice(1);
      lines.push(
        [
          first ? 'slt' : 'rms',
          (agree ? 'I think ' : 'I disagree with the idea that ') + statement + '.',
        ],
        [
          first ? 'rms' : 'slt',
          code === '0'
            ? 'Yes, I feel the same way.'
            : agree
              ? 'I do not agree with you.'
              : 'Actually, I think ' + statement + '.',
        ],
      );
      return { question, code, choices };
    });
    return { title, lines, questions, clue: '1 = nam · 2 = nữ · 0 = cả hai' };
  }
  const [subject, a, b, c, d, e, f] = reports[i];
  const story = [
    `The first account of ${subject} mentioned ${c}. Our interviews tell a different story. It was ${a} that made the real difference. Some people expected ${d}, but the evidence points instead to ${b}.`,
    `If you have been following our series about ${subject}, you may remember the discussion about ${e}. That was only a suggestion. The turning point was actually ${a}. As a direct result, we saw ${b}, rather than the widely predicted outcome of ${f}.`,
    `What have we learned about ${subject}? We can rule out two popular explanations, ${c} and ${e}. According to the people involved, the crucial factor was ${a}. The clearest effect of that was ${b}. Other claims still need to be checked.`,
  ][i % 3];
  return {
    title,
    ...solo(story, [
      abc('What was the key factor?', raw[0], [a, c, e]),
      abc('What result does the speaker confirm?', raw[1], [b, d, f]),
    ]),
  };
}
export const listeningGroups = ['short', 'pairs', 'speakers', 'long'];
export const audioName = (group, i, male = false) =>
  group + '-' + (i + 1) + (male && group === 'speakers' ? '-m' : '') + '.mp3';
