import { clubs } from './catalog.mjs';
import { writingKey } from '../../writing-keys.mjs';
// Original practice material, keyed by the stable item number in catalog.mjs.
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((line) => line.split('|'));
const personal = rows(`
Who do you live with? Tell me about your family.|There are four of us at home. My brother and I take turns cooking, but Mum is still the only one who can make a good fish soup.|My parents live in Hue and I study in the city. We have a video call over breakfast on Sundays, so I still feel close to them.
How would a friend describe you?|My friends say I'm quiet at first. Once we start talking about music, though, they have a hard time stopping me.|They'd probably say I'm reliable. Last week I got up at five to help a friend move, even though I hate early mornings.
What is your hometown like?|I grew up in a small town by a river. I miss the early morning market, especially the smell of fresh bread.|My neighbourhood is quite busy. There's a new building on almost every corner, but the park where I learnt to ride a bike is still there.
How do people usually get around in your country?|Most people I know ride motorbikes. They're easy to park and convenient for short trips, although riding in heavy rain is no fun.|It depends on the distance. I usually take a bus across town, but for a trip to another province I prefer a night train.
Tell me about someone you are close to.|My cousin and I grew up next door to each other. We both like drawing, so we often spend an afternoon sketching at a café.|I'm close to my grandfather. He's a patient listener and always asks me what I think before giving me advice.
What kind of weather do you enjoy?|I love cool, dry mornings because I can run without getting too hot. I usually go around the lake before breakfast.|I actually enjoy a rainy evening if I'm indoors. I make some tea, turn off my phone and read by the window.
Which memory always makes you smile?|I still remember my first day at university. I got lost, asked another student for directions and ended up meeting my best friend.|Last summer I taught my sister to ride a bike. When she finally got going, she was so surprised that she forgot to stop.
What do you do when you meet your friends?|We often cook together. Everyone brings one ingredient, and the challenge is to make a meal without buying anything else.|We usually play badminton on Saturday morning. Afterwards we get noodles nearby and catch up on the week's news.
How do you spend a free afternoon?|I like to walk without a plan. Last Sunday I found a tiny bookshop down an alley I'd passed a hundred times.|If I have a couple of hours, I practise the guitar. I pick one short song and work on it until I can play it from memory.
What did you do recently that was different?|I took a pottery class last weekend. My bowl came out rather crooked, but I've been using it for breakfast every day.|I recently went to a film on my own. I thought it would feel strange, but I loved choosing exactly what to watch.
What do you remember about your first school?|It was a yellow building with a large tree in the playground. At break time we used to sit under it and trade stickers.|My classroom was right beside the garden. Our teacher gave each of us a small pot and taught us how to grow beans.
Describe the room you are in now.|I'm in a small, quiet room. There's a desk in front of me and sunlight is coming through a tall window on my left.|The walls are pale blue and the floor is wooden. Apart from a few chairs and a clock, there's very little in here.
How did you get here today?|I took the number six bus and got off at the library. From there it was a five-minute walk along the river.|My brother gave me a lift. We left early in case the roads were busy and arrived with time for a quick coffee.
What have you chosen to wear today?|I'm wearing a cotton shirt and dark jeans. I've got quite a long day ahead, so I wanted something comfortable.|I put on a white blouse, black trousers and my favourite trainers. I also brought a jumper because the rooms here can get cold.
When do you tend to feel tired?|I get sleepy just after lunch, especially if I've spent the morning at my desk. A short walk usually wakes me up.|Long bus journeys wear me out. I find it hard to sleep sitting up, so I try to travel during the day.
Describe a typical meal at home in Vietnam.|In my family we usually share rice, a vegetable dish, fish and a bowl of soup. We put everything in the middle of the table.|For breakfast I often have a bowl of noodles with fresh herbs. There's a little stall near my house that opens before sunrise.
What is a normal weekday like for you?|I get up at seven and cycle to campus. I have classes until lunch and spend the afternoon working on projects in the library.|I work from home most days. I start by checking my calendar, take a long lunch break and finish just in time to cook dinner.
Which hobby would you recommend to a friend?|I'd suggest photography. You can start with your phone, and it makes an ordinary walk much more interesting.|I'd recommend growing herbs. Even on a small balcony you can grow enough mint for a drink, and it only takes a few minutes a day.
Where do you like to go when you need a break?|There's a bench overlooking the river near my flat. I like to sit there and watch the boats go by after class.|I go to the public library. It's cool and quiet, and looking through the travel books helps me forget about deadlines.
What do you and your mother talk about?|We often talk about food. Whenever I try to cook something new, I call her to ask what to do if it goes wrong.|We talk about little things, like how her plants are doing. Hearing about her day makes me feel at home even when I'm away.
Which sport attracts a lot of people where you live?|Football is very popular. When the national team plays, cafés put big screens outside and people watch together.|Badminton is popular in my neighbourhood. All you need is a pair of rackets and a little space, so people play in the park before work.
Describe a place where you can concentrate.|I study at a long table upstairs in the library. There's natural light and nobody takes phone calls there.|My desk faces a blank wall. It sounds dull, but with nothing to look at I can finish my reading much faster.
What would your ideal home look like?|I'd love a small house with a bright kitchen. A little garden out back would give me room to grow tomatoes.|I'd choose a flat above a bookshop, close to a train station. A balcony big enough for two chairs would be a bonus.
Why are you learning English?|I study computing and a lot of useful tutorials are in English. I want to follow them without pausing to translate every sentence.|I'd like to travel independently. Being able to ask for directions is useful, but I'd also love to hear people's stories in their own words.
What kind of work do you do or hope to do?|I'm a student at the moment. I'd like to build software that helps teachers spend less time marking and more time with their students.|I work part time in a café. The busiest hour is just before nine, when everyone wants coffee on the way to work.
What local dish should a visitor try?|I'd recommend crispy pancakes with herbs. The best part is wrapping a hot piece in a cool lettuce leaf and dipping it in sauce.|I'd take a visitor out for broken rice. The smoky grilled pork and pickled vegetables go really well together.
How do you deal with stress?|I write down everything that's worrying me. Then I pick one thing I can finish in ten minutes, which helps me get started.|I go for a swim after a difficult day. Counting lengths gives me something simple to focus on instead of my problems.
Why do people enjoy travelling?|Travel gives people a break from their routine. Even buying breakfast can feel like an adventure when you don't know the language.|I think people enjoy sharing memories. My friends and I still laugh about the time we caught the wrong train and found a beautiful beach.
What kinds of books do people around you enjoy?|My classmates enjoy detective stories. We often stop halfway through a book to compare our guesses about the ending.|Short biographies are popular in my family. My dad likes reading about athletes, while I prefer stories about musicians.
`);
// Scene • observation • discussion • experience
const single = rows(`
cafe meal|Two friends are having a meal together. There are plates and drinks on the table, and they seem to be enjoying each other's company.|What makes a shared meal enjoyable?|Nobody has to rush. I like ordering several dishes for the table so we can all try something different.|When did you last eat out with someone?|On Friday I met my roommate for noodles. We stayed so long talking about our summer plans that we missed the bus.
road car|I can see a car on a road surrounded by trees. It looks like a bright day for a drive outside the city.|Why might someone choose to drive?|A car lets you stop whenever you want. That's particularly useful when you're travelling with children.|Describe a journey you remember.|We drove to Da Lat in April. Halfway there we stopped at a fruit stall and had the sweetest strawberries I've ever tasted.
library book|A reader is looking at an open book in a library. The shelves behind the reader are full of books in different colours.|How can pictures help someone learn?|A drawing can show a whole process at once. I find it easier to recall a diagram than a long paragraph.|When has an illustration helped you?|I once used a picture guide to fix my bike. I couldn't name the parts, but I could match each one to the diagram.
home music|Someone is relaxing at home with music. There is an instrument nearby and the room looks comfortable and quiet.|Why is leisure time important?|Taking a break lets me return to my work with fresh eyes. I often spot mistakes after a short rest.|How did you relax yesterday?|I spent twenty minutes learning a song on my guitar. By dinner time I had finally worked out the last chord.
library story|An adult and a child are sharing a book. The child is quite close to the open pages and seems interested in the story.|How can adults encourage reading?|Letting children choose the story gives them a reason to keep reading. Funny voices can help too.|Which story did you enjoy as a child?|I loved a story about a cricket exploring the world. My father read a chapter every night and I always asked for one more.
hill map|A visitor has stopped to check a map in the hills. There are several peaks in the distance and the sky is clear.|What should visitors find out before a trip?|I'd check the weather and the last bus home. A beautiful walk is less enjoyable if you get stuck overnight.|How did you explore a new place?|I joined a walking tour in Hue. Our guide took us through a small courtyard that I'd never have noticed on my own.
park dig|A person is doing physical work outside with a spade. The ground looks freshly dug and there are trees in the background.|What are the benefits of working outdoors?|You get some exercise and can see the results of your effort. On hot days, though, regular breaks are essential.|What practical job have you done?|I helped my uncle clear a garden last month. My arms ached afterwards, but we planted six small trees that afternoon.
office talk|A speaker is standing beside a chart. Another person is listening, so this could be a short presentation at work.|What makes an explanation clear?|One example is often better than a crowded slide. I also pause after each main point so listeners can ask questions.|Tell me about a talk you gave.|I demonstrated a small app to my class. The internet failed, but fortunately I'd saved a short video of the app in action.
sea ball|People are playing with a ball on the sand. I can see blue water behind them and the weather looks sunny.|Why are beaches popular with families?|There are several things to do in one place. Adults can sit in the shade while children build sandcastles nearby.|When did you last visit the coast?|We went to Vung Tau in June. We woke before sunrise, walked along the shore and had seafood for breakfast.
city bus|A bus is passing tall buildings in a busy city. Its large windows make it easy to recognise as public transport.|How could buses attract more passengers?|Reliable arrival times would help. If I knew the next bus was only five minutes away, I'd leave my bike at home.|Have you ever missed a bus?|Yes, last Monday I waited on the wrong side of the road. I had to walk to class and arrived ten minutes late.
cafe laugh|Two people are facing each other at a café. Both are smiling, as if one of them has just told a funny story.|Why do people laugh together?|Laughter can make an awkward situation feel less serious. It also helps strangers discover a shared sense of humour.|What made you laugh recently?|My friend tried to take a group photo. Just as the timer went off, a dog jumped in front of the camera.
home cook|A person is preparing food in a kitchen. There is a saucepan on the worktop and vegetables are ready to use.|Why learn to cook at home?|You control the ingredients and can use leftovers creatively. I often turn yesterday's rice into breakfast.|What was the first dish you cooked?|My first dish was an omelette. I forgot to add salt, but my sister ate it and asked me to make another one.
home child|An adult and a young child are spending time together indoors. There are colourful blocks nearby for the child to play with.|What makes a good babysitter?|Patience matters because children often need instructions more than once. A good sitter also notices small signs of discomfort.|Have you looked after a child?|I watched my niece while my sister was working. We made a tower of blocks and counted them as we put them away.
road school|A pupil with a backpack is on the way to school. A path runs past trees and a school building in the distance.|How can school journeys be safer?|A clearly marked crossing near the gate would help. Drivers should also slow down before children start crossing.|How did you travel to primary school?|I walked with two neighbours. We took a longer route on Fridays because it went past a bakery selling warm bread.
hall dance|Two dancers are practising in a bright room. Their arms are raised and their bodies are turned towards each other.|Why do people join dance classes?|A class gives beginners a routine to follow. It's also easier to keep practising when other people expect you to turn up.|Have you tried learning a dance?|I learnt a short routine for a wedding. I kept missing a turn until my cousin marked the steps on the floor.
park play|Two children are playing with a ball outdoors. They have plenty of open space and there are trees behind them.|What can children learn from games?|They practise taking turns and solving disagreements. Even a simple game needs rules that everyone accepts.|Which game did you play after school?|We used to play hide and seek in the courtyard. My favourite hiding place was behind a row of bicycles.
home news|A person is following the news on a screen. I can see a picture of the world, so the programme may cover international events.|Why follow events abroad?|Events in another country can affect prices or travel at home. Reading different reports also helps me understand other viewpoints.|How did you check a recent news story?|I saw a storm warning online. Before sharing it, I checked the date and compared it with the local weather service.
hill hike|A walker with a backpack is climbing a hillside. A winding path leads towards the mountains in the distance.|What do hikers need to prepare?|Water, suitable shoes and a route plan are essential. I'd tell someone when I expected to return as well.|Describe a difficult walk.|I climbed a hill after heavy rain. The path was slippery, so we took smaller steps and helped each other across the muddy parts.
park family|An adult and a child are playing with a ball in a park. They are facing each other on an open patch of grass.|Why should parents play with children?|Play gives children a chance to lead. Parents can discover what their children enjoy simply by following their rules for a while.|What did you do with your parents as a child?|My father and I flew a kite on windy afternoons. We built our first one from newspaper and two thin sticks.
park dog|Someone is out with a dog in a green space. The dog is close to the person, and the area looks suitable for a walk.|What responsibilities do pet owners have?|Pets need regular exercise and medical care as well as food. Owners also have to make arrangements when they travel.|Tell me about an animal you know.|My neighbour has an old dog called Bean. He recognises the sound of my bicycle and waits at the gate for me.
park picnic|Two people are enjoying a picnic under the trees. A blanket and some food are spread out on the grass.|Why spend time outside?|A change of scenery can lift your mood. It also gives friends a chance to talk without staring at their phones.|What was your last outdoor activity?|I cycled to a lake with a friend on Sunday. We shared sandwiches on the bank and watched the boats.
home story|An adult is reading with a child at home. They are looking at the same book and sitting close together.|How can parents make time for children?|A regular short activity can be easier to protect than an entire afternoon. Reading before bed works well in my family.|When did an adult teach you something useful?|My aunt taught me how to read a bus timetable. The next day I managed to visit her without asking anyone for directions.
shop bag|A customer is carrying a shopping bag inside a store. Products are arranged on shelves in the background.|Why do people still shop in person?|You can check the size and quality before paying. For shoes, trying them on makes all the difference.|What did you last buy in a shop?|I bought running shoes last week. The assistant suggested a wider pair and let me walk around before deciding.
home paper|A reader is holding a newspaper near a television. Both printed and electronic sources of information are visible.|How is a newspaper different from television?|I can reread a difficult paragraph at my own pace. Television is better at showing how an event actually looked.|Where did you get the news this morning?|I listened to a short radio bulletin while making breakfast. Later I looked up a longer report about a local train project.
city crowd|Several people are out on a city street. The buildings are close together and the pavement looks busy.|What problems do crowded cities face?|Rush hour can make even a short journey slow. Better pavements would make walking a practical alternative for many people.|Describe a busy place you visited.|I went to a night market before Tet. It was so crowded that my friend and I agreed to meet by the gate if we got separated.
sea travel|Two travellers have brought luggage to the coast. The water and sandy beach suggest they are starting a holiday.|What makes a good travel companion?|I value someone who is flexible about plans. If a museum is closed, we can enjoy finding somewhere else together.|Tell me about a trip with friends.|Three of us rented a small house by the sea. We took turns planning each day, so everyone got to choose an activity.
home gift|One person is offering another a wrapped present. The bright ribbon stands out, and both people look pleased.|What makes a present meaningful?|A thoughtful gift shows that somebody noticed a small detail about you. Its price matters much less than the story behind it.|Tell me about a gift you received.|My sister gave me a notebook before my first internship. She had written a message on the first page, and I still keep it on my desk.
home letter|A person is writing at a desk. There is an envelope beside the paper, which suggests a handwritten letter.|Why send a letter instead of a text?|A letter takes more effort and can be kept for years. Seeing a friend's handwriting also feels personal.|When did you last write to someone by hand?|I sent my grandmother a postcard from Hoi An. She put it on her fridge and read it to me over the phone.
gallery art|A visitor is looking at a framed painting in a gallery. There is plenty of space around the work, which draws attention to its colours.|How can art affect our mood?|A painting can bring back a memory. Looking at a quiet landscape often helps me slow down after a busy day.|Which artwork do you remember seeing?|I once saw a painting of a wet street at night. The lights reflected in the puddles looked so real that I stepped closer.
shop crowd|Several customers are inside a shop. The shelves are full and there seems to be very little room to move.|How can shops reduce waiting times?|A separate queue for people with just one item would help. Clear signs could also prevent customers from joining the wrong line.|Have you shopped during a big sale?|I went to a sale last winter. The queue was so long that I put the jacket back and came early the following morning.
shop bags|Two people are shopping together and carrying bags. They appear to be discussing what to buy next.|What is useful about shopping with a friend?|A friend can give an honest opinion. Mine usually reminds me to check whether I already own something similar.|What have you chosen with a friend?|I helped a friend choose a birthday gift for his mother. We settled on a small plant because she loves gardening.
home meal|Two people are sharing food at a table. The bright room and cups on the table make me think it might be breakfast.|Why do some people skip breakfast?|Some leave home very early and are too rushed to cook. Preparing something the night before can make mornings easier.|What did you have this morning?|I had a banana and a bowl of oats. I made the oats last night, so breakfast took less than a minute.
park book|Someone is reading a book outdoors. The trees and open space make this look like a quiet place to rest.|How do people relax after a long day?|Some enjoy exercise, while others prefer a quiet activity. For me, a short walk works better than watching another screen.|When did you last have a peaceful afternoon?|I turned off my notifications and read under a tree last Sunday. I finished three chapters without looking at the time.
park flowers|One person is handing a bunch of flowers to another. They are outside and the flowers are wrapped together like a gift.|When do people give flowers?|Graduations and birthdays are common occasions. I also like giving someone a small bunch for no special reason.|Who last received flowers from you?|I bought sunflowers for my mother after her first week at a new job. She put them beside the kitchen window.
gallery paint|An artist is working on a colourful canvas. A brush and an easel suggest that the picture is still in progress.|Why should schools offer art lessons?|Art gives pupils a way to express ideas that are hard to put into words. It also teaches them to revise their work.|Tell me about something you made.|I painted a birthday card for my brother. The first version went wrong, so I turned a blue stain into a small lake.
park child|A child is playing with blocks while an adult watches nearby. They are spending time together outside on the grass.|What helps families enjoy time together?|Choosing an activity everyone can join matters more than spending money. We usually let the youngest person suggest a game.|What did your family do last weekend?|We took a picnic to a local park. My little cousin invented a treasure hunt using leaves of different shapes.
gallery group|Several visitors are looking at works of art in an exhibition space. They have stopped together in front of the display.|How can exhibitions attract young visitors?|A short activity can give visitors a reason to look closely. For example, they could find a hidden detail in each painting.|Describe an exhibition you have visited.|I went to a photography exhibition about old neighbourhoods. I recognised my street in a picture taken before I was born.
`);
const compare = rows(`
road car|city train|travelling by car|taking a train|A car can take you straight to your destination, whereas a train follows a fixed route.|to take a train on long trips because I can read instead of concentrating on the road|traffic|more frequent trains at peak times
home chess|home game|playing chess|playing a video game|The chess players face each other across a board, while the gamer is looking at a screen.|chess because I can discuss my decisions with my opponent afterwards|screen time|regular breaks between games
forest hike|sea travel|a walk among pine trees|a seaside holiday|The trees provide shade in the first scene, while the second has a wide open view of the sea.|a forest walk because I enjoy the sound of birds and cooler air|litter|clearly marked bins near popular trails and beaches
park ball|hall dance|a ball game|a dance class|One activity involves a ball in the open air. The other involves moving to music indoors.|dancing because a familiar song makes exercise feel less tiring|the cost of joining a class|a free introductory session
library book|cafe book|reading in a library|reading in a café|The library has shelves of books, whereas the café offers a more social setting.|the library when I have a deadline because I need silence to concentrate|noise|a separate quiet area for people who need to focus
home family|home book|spending time with family|being alone at home|One room is shared by family members, while the reader in the other room has more privacy.|living with family because I enjoy talking over dinner|a lack of privacy|an agreement about quiet hours
hill horse|road car|riding a horse|driving a car|The rider is exposed to the weather, while the car offers shelter and room for luggage.|riding a horse on a quiet trail because I can see the countryside at a slower pace|safety|a beginner lesson before travelling alone
park dog|farm horse|meeting a dog|spending time with a horse|The dog is small enough to approach on foot. The horse is much larger and carries a rider.|a gentle dog for a first encounter because a child may find a horse intimidating|fear of animals|a short supervised visit with a calm animal
park run|park ball|running alone|playing a team game|The runner can set a personal pace, whereas the players have to respond to each other.|a team game because my friends motivate me to keep going|motivation|a regular meeting with a training partner
city crowd|farm dig|urban life|life in the countryside|The street is lined with tall buildings, while the second scene has more open land and greenery.|the countryside at weekends because the slower pace helps me sleep|access to services|a dependable bus connecting villages and towns
hall ball|park run|playing indoors|training outside|The indoor players are protected from rain. The runner outside has more space to move freely.|running outdoors because I like changing my route|bad weather|a covered training area open to the public
market bags|shop bag|a street market|a supermarket|One place has a striped outdoor stall, while the other has goods arranged on indoor shelves.|a market because I can ask the seller where the fruit was grown|food waste|discounts on produce close to its best-before date
home meal|park picnic|a meal indoors|a picnic|The first group has a table and chairs, whereas the second has spread food on the grass.|a picnic because there is room to play games after eating|cleaning up|bringing reusable containers and taking rubbish home
hall music|park music|playing music inside|performing outside|An indoor performance is sheltered, while people passing through the park can stop and listen outside.|an outdoor performance because people can join without planning ahead|noise complaints|agreeing on a finishing time with local residents
sea crowd|sea empty|a crowded beach|an empty beach|Both views show the same coastline. The main difference is how much space each visitor would have.|the quieter beach because I like hearing the waves without loud conversations|crowding|visiting early in the morning
sky plane|city train|a flight|a train journey|The plane travels above the clouds, while the train runs on tracks close to the buildings.|the train for shorter journeys because the station is near my home|delays|clear updates and a simple way to change bookings
park dig|park flowers|growing plants|giving someone flowers|One person is working with the soil. In the other picture the flowers have already been picked and wrapped.|growing flowers because I enjoy watching a plant change every day|limited space|using small containers on a windowsill
hall dance|home music|dancing together|making music at home|One scene involves movement with a partner, while the other focuses on playing an instrument.|making music at home because I can repeat a difficult part as often as I need|the cost of instruments|a lending scheme at a community centre
home chess|home child|a board game|playing with building blocks|Chess has a fixed set of rules, whereas blocks allow children to invent their own structures.|building blocks with younger children because they can join in immediately|different ability levels|letting experienced players teach the beginners
cafe meal|home cook|eating out|preparing food at home|The diners have food on the table already, while the cook is still preparing a meal.|cooking at home because I can adjust the seasoning and save money|a busy schedule|preparing several meals on Sunday
city bus|hill hike|commuting in a city|walking in the hills|One journey depends on a timetable, while the other follows a path through nature.|a walk in the hills after a busy week because it gives me time away from traffic|finding time to exercise|getting off the bus one stop early and walking
library story|park dog|learning from a book|meeting an animal outdoors|The book offers information through pictures and words. The real animal lets a learner observe behaviour directly.|a supervised visit because children remember what they see for themselves|animal welfare|teaching visitors to keep a safe distance
park run|hall dance|running|dancing|Running uses a repeated stride, whereas dancing requires a sequence of different movements.|running because it requires little equipment and no fixed timetable|injury|a warm-up and a gradual increase in effort
city bus|road bike|taking a bus|cycling|The bus can carry many passengers together. The cyclist can choose a route independently.|cycling when the roads are quiet because it combines travel and exercise|road safety|protected cycle lanes beside busy streets
city train|sea boat|a train ride|a boat trip|Both are ways of travelling, but one follows rails through a city and the other crosses open water.|a boat ride on holiday because the view of the coast is completely different from the water|travel sickness|choosing a stable seat and looking at the horizon
`);
// Each story supplies an event, a turning point, a response and a lesson.
const narratives = rows(`
a change of plans|I organised a picnic for six friends|it began to pour just as we arrived|we held it on the living room floor and played cards instead|a good backup plan can save a day|At first I felt responsible for ruining everyone's afternoon, but I relaxed when my friends started joking about our indoor campsite.
saving for something|I wanted a second-hand guitar|my weekend earnings barely covered the cost of travel|I started packing lunch and put the money I saved in a jar for four months|small changes add up when you track them|I felt incredibly proud the first time I played a song on a guitar I had paid for myself.
asking a useful question|I was helping to design a school website|a classmate asked how a blind student would use it|we tried navigating without a mouse and replaced several confusing buttons|a simple question can reveal an important assumption|I felt embarrassed that we had overlooked such a basic need, but I was grateful that she raised it before the launch.
a book that stayed with you|I borrowed a novel about two brothers|one character apologised to his brother after years of silence|I phoned my own brother that evening and settled an old argument|a story can change how we treat real people|It was uncomfortable to make the first move. Afterwards I felt as if a weight had been lifted from my shoulders.
seeing a work of art|I went to a small gallery with my aunt|a painting showed a street that no longer exists|she pointed out her childhood home and told me about the market next door|art can preserve a part of family history|I was amazed to see my aunt so excited. Suddenly the painting meant something to me too.
having too many options|I needed to buy a laptop for university|every review recommended a different model|I listed three things I really needed and borrowed a friend's machine to test them|a short list of priorities makes a difficult choice manageable|I felt much calmer once I had a way to compare the options that actually mattered to me.
working as a team|I joined a group building a robot|our first design fell apart before the demonstration|we split the repairs between us and tested each part before putting it back together|teams work best when everybody has a clear job|I was worried that we would let our classmates down. Seeing the wheels turn again was a huge relief.
an adventurous sport|I signed up for indoor climbing|I froze halfway up the wall|my instructor talked me through one small step at a time until I reached the top|good support makes a frightening challenge manageable|My hands were still shaking when I came down, but I was proud that I had managed to keep going.
exploring a forest|I went on a guided forest walk|we heard a bird that none of us could see|we waited quietly until our guide spotted it above the path|patience often reveals more than rushing ahead|I was delighted to spot the tiny bird. For the rest of the walk I paid much closer attention to the sounds around me.
an achievement|I entered a public speaking competition|I forgot the opening line during rehearsal|I replaced it with a question for the audience and won a prize for delivery|adapting a plan can work better than memorising it|I felt more confident the moment people started answering. It felt like a conversation instead of a test.
learning a new skill|I decided to learn to swim as an adult|I kept lifting my head and losing my balance|a friend helped me practise breathing at the shallow end until I could swim a length|breaking a skill into parts makes progress easier|It was frustrating to struggle with something children seemed to find so easy. Finishing that first length felt wonderful.
hearing good news|I applied for a small study grant|an email arrived while I was travelling home|I read the acceptance twice before calling my parents from the bus stop|sharing good news makes it even better|I was so relieved that I nearly missed my stop. It meant I could focus on my studies for a whole term.
helping someone|I met a visitor looking for the station|we could hardly understand each other|I drew a map and walked with her to the first turning|a drawing can sometimes be clearer than a long explanation|I was nervous about giving the wrong directions. I felt much better when she pointed to the station sign and smiled.
a trip to an amusement park|I took my little cousin to a theme park|the ride she wanted was closed|we tried the bumper cars together and laughed until our cheeks hurt|a disappointing start need not ruin an outing|I was relieved to see her having fun again. I enjoyed the ride just as much as she did.
something you could not afford|I wanted a camera for a photography class|even a used one cost more than my savings|I borrowed one from the club and learnt which features I actually needed|borrowing first can prevent an expensive mistake|I had been disappointed at first, but borrowing the camera made me feel more confident about choosing one later.
racing against a deadline|I had a report due at noon|the printer stopped working ten minutes before class|I emailed a copy and printed the report in another building|important jobs need a little extra time|I was quite anxious until the last page came out. I felt as though I could finally breathe again.
a time you laughed|I was taking a family photo|our cat climbed onto my father's head as the timer went off|we kept the picture and sent it to our relatives as a holiday card|unexpected moments often make the best memories|I still smile when I see the picture. Everyone looks genuinely happy and nobody is looking at the camera.
answering a difficult question|I was presenting my research|a teacher asked about a result I could not explain|I admitted I needed to check the data and returned the next day with a graph|an honest answer earns more trust than a guess|I felt exposed in front of the class, but my teacher seemed pleased that I came back with evidence.
a memorable holiday|I stayed with my grandparents by the sea|a storm kept us indoors for two days|we looked through old albums and recorded my grandfather's stories|a holiday can be memorable without going sightseeing|I was surprised by how much I enjoyed those quiet afternoons. I felt closer to my grandparents afterwards.
making a special effort|I practised a song for my sister's wedding|my guitar string broke the night before|I found a spare and stayed up rehearsing the difficult ending|preparation helps me stay calm under pressure|I felt nervous right up until I saw my sister smiling. Then I could finally enjoy the music.
working with a different generation|I helped my grandfather digitise his photographs|he could remember the people but not the exact dates|we used landmarks in the pictures to build a timeline together|different generations bring different kinds of knowledge|I felt lucky to hear about places I had only seen in pictures and proud to help preserve those memories.
overcoming a challenge|I joined a charity run|I could barely finish the first practice session|I alternated walking and jogging for six weeks and finished the course|consistency matters more than a fast start|I felt exhausted at the finish line, but hearing my friends cheer made all those early mornings worthwhile.
a busy period|I had exams and a part-time job in the same week|my manager asked me to cover an extra shift|I explained my timetable and swapped shifts with a colleague|asking early makes it easier to manage competing demands|I was afraid of disappointing my manager. Once we found a solution I could finally concentrate on my exams.
arriving in an unfamiliar city|I moved to Da Nang for a summer course|I took the wrong bus on my first morning|a passenger showed me the route and recommended a breakfast stall near campus|asking for help can make a new place feel friendly|I felt lost and embarrassed at first. That small act of kindness made the city feel much friendlier.
making a friend|I joined a photography walk alone|another student noticed we had the same camera|we compared pictures and arranged to practise together the next weekend|shared interests can start lasting friendships|I was relieved to have someone to talk to. By the end of the walk we were already planning another trip.
receiving a meaningful present|I was about to move away for university|my mother handed me a little book of handwritten recipes|I made my favourite soup in the dormitory and shared it with my neighbours|a personal gift can make a new place feel like home|The smell of the soup made me homesick for a moment. Sharing it with new friends made the room feel more like home.
getting unexpected help|I got a flat tyre on the way to work|a stranger stopped with a bicycle pump|we repaired the tyre and I arrived in time for my first meeting|a few minutes of kindness can change someone's day|I felt very grateful because the stranger had taken time out of a busy morning to help me.
being asked to stop doing something|I was rehearsing with my band|a neighbour asked us to stop because her baby was asleep|we moved our practice to a community hall and agreed on quieter hours|considering other people prevents unnecessary arguments|I felt embarrassed about disturbing the family, then relieved when we found somewhere to play as loudly as we liked.
losing your way|I was walking through the old town|my phone ran out of power|I found a café that I recognised and asked the owner for directions|remembering landmarks is useful even with a phone|I panicked when the screen went dark. Recognising that little café gave me the confidence to find my way back.
visiting a historic building|I toured an old post office|a retired employee offered to show us his former desk|we listened to his memories of sorting letters by hand|personal stories bring old buildings to life|I was fascinated by how much care went into each delivery. I could almost imagine the room full of people again.
breaking a rule|I returned a library book several weeks late|another student had been waiting for it|I apologised and set up reminders for future loans|rules often protect someone else's time|I felt guilty when I realised that my carelessness had affected someone else.
going to a music festival|I went to a festival to see a famous singer|her performance was delayed|we listened to a local band on a smaller stage and stayed for their whole set|exploring beyond the main event can be rewarding|I was disappointed by the delay at first, but finding a band I had never heard of was a lovely surprise.
watching a competition|I went to see my school play football|our goalkeeper saved a penalty in the last minute|the whole crowd stood up and cheered as the match ended|one moment can change the mood of an entire crowd|I had been too nervous to watch the kick. A second later I was hugging people I hardly knew.
trying something new|I went to a bread-making class|my first loaf came out very flat|the teacher showed me how to check the yeast and my second loaf rose beautifully|a mistake is useful when you find its cause|I felt silly when I saw my first attempt, but I was proud enough of the second one to share it with my family.
an outfit you especially liked|I wore a jacket my grandmother had made|another guest asked where she could buy one|I showed her the hand-stitched pattern and told my grandmother about the compliment|clothes can carry a family story|I was proud of my grandmother and pleased that someone had noticed the care she put into every stitch.
changing a sleep habit|I kept falling asleep during morning lectures|I noticed I was watching videos long after midnight|I began charging my phone outside my bedroom and woke up feeling much better|changing the environment can make a healthy habit easier|I was surprised at how alert I felt. I could finally follow an entire lecture without struggling to keep my eyes open.
taking an English course|I joined an evening English class|I was too shy to speak in a large group|my teacher paired me with a patient classmate and we recorded short dialogues every week|frequent short conversations build confidence|I felt awkward hearing my own voice at first. A month later I was excited to hear how much clearer I sounded.
supporting a friend|a friend was preparing for an interview|she kept losing her train of thought|we practised with a timer and wrote down one example for each question|practical support is sometimes better than advice|I was nervous for her at first. Watching her become more confident made me feel useful.
being in a hurry|I was leaving for the airport|I realised I had left my passport in a drawer|my brother brought it to the station just before the train arrived|a checklist is worth the minute it takes to write|I felt sick with worry until I saw him walking towards me. I have never been so glad to see my brother.
choosing between two opportunities|I received offers from two clubs|their meetings took place at the same time|I attended a trial session at each and chose the smaller group|trying something can reveal what a description leaves out|I was worried about missing out at first, but I felt at home as soon as I knew everyone by name.
being asked something unexpected|I was explaining my project to a child|she asked why anyone would need it|I dropped the technical terms and showed her one everyday problem it solved|a clear explanation starts with the listener|I felt caught off guard. Seeing her face light up when she understood was much more satisfying than giving a rehearsed answer.
working hard towards a goal|I wanted to cycle fifty kilometres|I ran out of energy halfway through my first attempt|I trained at weekends and planned rest stops before trying again successfully|rest is part of a sensible training plan|I was exhausted but proud. I took a photo of the distance on my phone and sent it straight to my friends.
making a long-term plan|I decided to apply for a scholarship|the list of requirements seemed overwhelming|I divided the work into monthly goals and asked a friend to review my progress|a big goal needs small milestones|I felt less anxious once I could see what needed doing that week and what could wait until next month.
waiting to buy something|I hoped to get a new phone|my savings went towards an urgent repair at home|I replaced the battery in my old phone and kept using it for another year|a repair can be a better choice than a replacement|I felt disappointed for a few days, then relieved that I still had a working phone without borrowing money.
a long journey|I took an overnight train across the country|a delay added three hours to the trip|I shared snacks and travel stories with the family sitting opposite me|good company makes a long journey feel shorter|I was annoyed about the delay at first. By the end I was rather sad to say goodbye.
visiting a tall building|I visited a tower with a viewing platform|clouds covered the city when we arrived|we waited over coffee until the clouds cleared and spotted our street below|a different viewpoint can make a familiar place surprising|I felt slightly dizzy looking down, but I was amazed at how different our neighbourhood looked from above.
dealing with bad weather|I organised an outdoor book exchange|heavy rain started just before opening time|we moved the books inside a nearby café and made a cosy reading corner|a flexible plan can turn a problem into an opportunity|I was afraid that nobody would stay. It was a relief to see people settle down with their new books.
getting a positive result|I submitted a photograph to a local exhibition|the organiser called to say it had been selected|I took my parents to see it on opening night|sharing a success with family makes it more meaningful|I was proud to see my name next to the picture. Seeing my parents take a photo of it made me even happier.
doing something reluctantly|I was asked to lead a meeting|I worried that nobody would listen|I prepared three short questions and made sure everyone had a turn|leading can mean listening carefully|I felt nervous at the start. Hearing quieter members share their opinions gave me the confidence to keep going.
dealing with a rude person|I was waiting in a long queue|a customer pushed in front of me|I calmly pointed out where the queue started and a staff member helped|staying calm makes it easier to resolve a disagreement|I was irritated but relieved that we could sort things out without an argument.
returning to a familiar place|I visited my old primary school|the playground looked much smaller than I remembered|I found the tree where we used to sit and took a photo for my classmates|places change as we grow up|I felt nostalgic and a little sad. Sending that picture brought back memories I had almost forgotten.
missing a goal|I entered a writing competition|my story did not reach the final round|I asked for feedback and rewrote the ending for the school magazine|a setback can give a project a second life|I felt disappointed when I read the results. Getting a second chance to share the story gave me a reason to keep writing.
visiting a friend|I travelled to see a friend in Can Tho|she surprised me with a dawn trip to the floating market|we had breakfast on a boat and bought fruit for her family|a local friend can show you things a guidebook misses|I felt sleepy when we set off, but the colours and sounds of the market soon made me forget how early it was.
`);
const interests = `mix watercolours without making them muddy
design a small balcony garden
discover writers from other countries
start a small family café
drive confidently on busy roads
explore films from different cultures
help new students settle in
make our neighbourhood safer for children
repair my old laptop
cook healthy meals on a budget
speak confidently in public
improve my English pronunciation
make short films about local history
build a regular exercise routine
plan affordable meals for large groups
grow vegetables on my balcony
sleep better during exam season
reduce my monthly energy bills
practise conversations with native speakers
find a regular conversation partner
discuss classic films with other fans
explore the history of our town
play guitar in a band
protect the wildlife near our river
learn to camp safely
take natural portraits in daylight
find books that challenge my opinions
build a robot from spare parts
meet people outside my course
improve my tennis serve
use digital tools for group projects
learn to interview people on camera
plan trips on a student budget
explore places close to home
get fit by walking outdoors
write short stories for younger readers
give old clothes a second life
think in English during conversations
tell stories to an audience
protect the birds in our park`.split('\n');
const form = rows(`
What is your first name?|Linh
Which city do you live in?|Ho Chi Minh City
What do you do?|I'm a student.
How do you travel to meetings?|By bus.
When can you join us?|On Saturday mornings.
Who told you about us?|A close friend.
What is your favourite season?|Early summer.
How often are you free?|Twice a week.
Where did you grow up?|In Da Nang.
Which language do you speak at home?|Vietnamese.
`);
const item = (question, answer, range) => ({ question, answer, range });
const upper = (s) => s[0].toUpperCase() + s.slice(1);
export function practiceFor(t) {
  const i = t.index - 1;
  switch (t.part) {
    case 's1': {
      const [question, ...models] = personal[i];
      return { questions: models.map((answer) => item(question, answer)) };
    }
    case 's2': {
      const [scene, a, b, c, d, e] = single[i];
      return {
        pictures: [scene],
        questions: [item('Describe what you can see in this picture.', a), item(b, c), item(d, e)],
      };
    }
    case 's3': {
      const [left, right, a, b, diff, choice, problem, solution] = compare[i];
      return {
        pictures: [left, right],
        questions: [
          item(
            'Tell me what you see in the two pictures. How are they different?',
            `The first shows ${a} and the second shows ${b}. ${diff}`,
          ),
          item('Which would you prefer, and why?', `I’d prefer ${choice}.`),
          item(
            `What could help with a problem such as ${problem}?`,
            `One practical solution would be ${solution}. I’d try that first and see what difference it made.`,
          ),
        ],
      };
    }
    case 's4': {
      const [subject, start, turn, action, lesson, reflection] = narratives[i];
      return {
        intro:
          'Dùng mẫu ngắn để nhớ ý. Khi nói, thêm địa điểm, cảm xúc và một chi tiết riêng của bạn.',
        questions: [
          item(
            `Tell me about ${subject}. How did you feel? What did the experience teach you?`,
            `${upper(start)}. ${upper(turn)}. ${upper(action)}. ${reflection} ${['Looking back, I learnt that', 'That experience showed me that', 'I realised that'][i % 3]} ${lesson}.`,
          ),
        ],
      };
    }
  }
  const [, proposal] = clubs[i],
    goal = interests[i],
    key = writingKey(i, proposal);
  switch (t.part) {
    case 'w1':
      return {
        intro: `You want to join the ${t.title}. Complete the form. Write one to five words for each answer.`,
        questions: Array.from({ length: 5 }, (_, j) => {
          const [q, a] = form[(i + j) % form.length];
          return item(q, a, [1, 5]);
        }),
      };
    case 'w2':
      return {
        intro: 'The club would like to know a little more about you. Write 20–30 words.',
        questions: [
          item(
            `Why would you like to join the ${t.title}?`,
            `I’d like to ${goal}. I’ve tried on my own, but I think I’d make more progress with other members.`,
            [20, 30],
          ),
        ],
      };
    case 'w3':
      return {
        intro: `You are chatting with three members of the ${t.title}. Write 30–40 words for each reply.`,
        questions: [
          item(
            'Sam · Hi! What would you like to achieve this year?',
            `Hi Sam! My main goal is to ${goal}. I’ve set aside an hour every weekend for practice. Would you like to meet on Saturdays and share our progress?`,
            [30, 40],
          ),
          item(
            `Kim · We’re planning to ${proposal}. What do you suggest?`,
            `Hi Kim! I suggest we ${key.idea}. I can bring a few examples to our next meeting. Do you think we could try this on a small scale first?`,
            [30, 40],
          ),
          item(
            'Alex · Some of us can’t attend the next meeting. How can we still have a say?',
            `Hi Alex! Why don’t we send everyone a short survey before the meeting? You could add your ideas at home and I could read them out to the rest of the group on Saturday.`,
            [30, 40],
          ),
        ],
      };
    case 'w4':
      return {
        intro: `Dear members, we plan to ${proposal}. Please tell us what you think and suggest one change. — Club Manager`,
        questions: [
          item(
            'Email a friend in the club. Explain how you feel and what you would like to do. Write 40–50 words.',
            key.casual,
            [40, 50],
          ),
          item(
            'Email the club manager. Explain your opinion and recommend a change. Write 120–150 words.',
            key.formal,
            [120, 150],
          ),
        ],
      };
  }
}
