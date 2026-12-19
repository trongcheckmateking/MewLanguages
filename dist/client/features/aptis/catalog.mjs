export const clubs = `Art:display work from first-time painters
Beautiful homes:redesign a shared garden
Book:choose a novel for beginners
Business:invite a small business owner
Car:arrange a safe driving course
Cinema:introduce subtitles at every screening
College:organise a campus tour
Community:restore an old playground
Computer:hold a laptop repair session
Cooking:create a vegetarian menu
Debate:allow the audience to vote
English:launch a pronunciation group
Film:make a documentary about the area
Fitness Power:replace morning classes with weekend sessions
Food:reduce food waste at events
Garden:start a seed exchange
Healthy:arrange a talk on sleep
Home living:share tips on saving electricity
Language:run an exchange evening
Language II:pair beginners with experienced members
Movie:replace the monthly screening with an online event
Museum:offer audio guides in several languages
Music:perform in a public square
Nature:organise a river clean-up
Outdoor:postpone a camping trip
Photography:collect portraits of local workers
Reading:start a book swap
Science:host a robotics challenge
Social:give newcomers free membership for a month
Sports:hire an additional coach
Technology:lend tablets to new students
Television:record a short news programme
Travel:plan a budget weekend trip
Travel II:cancel the summer tour
Walking:change the route to include hills
Writing:publish a monthly newsletter
Fashion:host a second-hand clothing fair
English II:introduce a no-translation day
English III:run a storytelling competition
Nature II:limit visitor numbers in a local park`
  .split('\n')
  .map((x) => x.split(':'));
// Audit, 19 Dec 2026. Order and topic tags only. The recall phrases are original MEW material.
// Retain repetitions so an item number never silently maps to another prompt.
const list = (s) =>
  s
    .trim()
    .split('\n')
    .map((row) => row.split('|'));
const speaking = [
  list(`Gia đình|a close-knit family
Bản thân|a curious learner
Nơi ở và quê hương|a lively neighbourhood
Đi lại trong nước|a convenient route
Một người thân thiết|someone I look up to
Thời tiết và mùa|a cool breeze
Kỷ niệm đẹp|a moment worth remembering
Hoạt động với bạn bè|catch up over coffee
Thời gian rảnh|switch off after class
Hoạt động gần đây|spend the evening cooking
Ngôi trường đầu tiên|a spacious playground
Căn phòng hiện tại|plenty of natural light
Đường đến điểm hẹn|change buses twice
Trang phục hôm nay|a comfortable cotton shirt
Sự mệt mỏi|run out of energy
Bữa cơm Việt|share several dishes
Một ngày bình thường|stick to a routine
Sở thích khi rảnh|make time for music
Địa điểm yêu thích|a peaceful spot
Trò chuyện với mẹ|ask for advice
Thể thao phổ biến|play in a local league
Miêu tả không gian|a shelf by the window
Ngôi nhà mong muốn|within walking distance
Động lực học tiếng Anh|communicate with confidence
Công việc|work closely with colleagues
Ẩm thực địa phương|fresh herbs and spices
Căng thẳng|feel under pressure
Sức hút của du lịch|explore unfamiliar places
Sách được yêu thích|appeal to young readers`),
  list(`Ăn cùng bạn bè|share a meal
Hành trình bằng ô tô|take regular breaks
Học bằng hình ảnh và sách|follow a demonstration
Giải trí lúc rảnh|watch a favourite show
Trẻ nhỏ và sách|read aloud together
Khám phá điểm đến|wander around town
Lao động chân tay|lift heavy equipment
Thuyết trình|speak to an audience
Đi biển|spend a day by the sea
Giao thông công cộng|wait at a bus stop
Tiếng cười|share a funny story
Nấu ăn|prepare a meal from scratch
Chăm sóc trẻ|look after a toddler
Đường tới trường|walk to school together
Nhảy múa|move to the rhythm
Trò chơi thời thơ ấu|take turns playing
Tin tức thế giới|follow international news
Leo núi|reach the summit
Cha mẹ chơi với con|spend quality time
Động vật|care for a pet
Sinh hoạt ngoài trời|enjoy the fresh air
Chăm sóc con cái|share childcare duties
Mua sắm tại cửa hàng|browse the shelves
Báo chí và truyền hình|keep up with events
Đô thị đông đúc|navigate a crowded street
Đi nghỉ cùng người khác|plan a trip together
Tặng và nhận quà|unwrap a thoughtful gift
Viết thư tay|send a handwritten note
Thưởng thức nghệ thuật|look closely at a painting
Mua sắm nơi đông người|wait in a long queue
Mua sắm cùng bạn|ask for a second opinion
Bữa sáng|start the day with breakfast
Thư giãn|take a moment to unwind
Tặng hoa|choose a bouquet
Sáng tạo nghệ thuật|experiment with colours
Gia đình và vui chơi|join in a game
Tham quan triển lãm|discover a new artist`),
  list(`Ô tô và tàu hỏa|avoid traffic jams
Cờ vua và trò chơi điện tử|plan several moves ahead
Rừng thông và bãi biển|listen to the waves
Hoạt động thể thao|train with a partner
Học ở thư viện và quán cà phê|focus without distractions
Ở cùng gia đình và ở riêng|manage a household
Di chuyển bằng động vật|protect animal welfare
Trẻ em tiếp xúc với động vật|learn to be gentle
Thể thao cá nhân và đồng đội|rely on teammates
Hai môi trường sống|access local services
Thể thao trong nhà và ngoài trời|compete for fun
Chợ và siêu thị|compare prices
Không gian sinh hoạt|suit different needs
Âm nhạc ở hai địa điểm|perform in public
Bãi biển đông và vắng|escape the crowds
Máy bay và tàu hỏa|feel nervous about flying
Vườn và hoa|add colour to a garden
Cách thưởng thức âm nhạc|listen through headphones
Trò chơi trong nhà|solve a puzzle together
Địa điểm ăn uống|celebrate a special occasion
Hai cách sống|enjoy personal space
Động vật và giáo dục|develop a sense of responsibility
Hai môn thể thao|work towards a common goal
Phương thức đi lại|choose a scenic route
Trải nghiệm di chuyển|travel at your own pace`),
  list(`Khung kể chuyện chung|set the scene and explain the outcome
Tiết kiệm tiền|put money aside
Một câu hỏi hay|start a discussion
Một cuốn sách đáng nhớ|get absorbed in a novel
Đi xem nghệ thuật|see a work of art up close
Nhiều lựa chọn|weigh up the options
Làm việc nhóm|divide the tasks fairly
Thể thao mạo hiểm|step outside my comfort zone
Khám phá rừng|follow a forest trail
Thành tựu|reach a personal goal
Kỹ năng mới|practise a little every day
Tin vui|hear back from someone
Giúp người khác|lend a hand
Công viên giải trí|go on a ride
Món đồ ngoài khả năng|stick to my budget
Chạy đua với thời gian|rush to meet a deadline
Cười cùng bạn bè|burst out laughing
Câu hỏi khó|think before answering
Kỳ nghỉ|take a break from work
Một lần cố gắng|put in extra effort
Hợp tác nhiều thế hệ|exchange different perspectives
Thử thách|overcome a setback
Khoảng thời gian bận rộn|juggle several tasks
Thành phố mới|explore the old town
Kết bạn|strike up a conversation
Nhận quà|a pleasant surprise
Được giúp đỡ|receive support from a stranger
Được yêu cầu dừng lại|respect a request
Lạc đường|ask a passer-by for directions
Công trình cổ|learn about local history
Phá vỡ quy tắc|take responsibility for a mistake
Lễ hội âm nhạc|hear a band live
Xem thi đấu|cheer for a team
Trải nghiệm hoạt động mới|give something a try
Bộ đồ yêu thích|feel at ease
Thói quen ngủ|keep a regular bedtime
Khóa học tiếng Anh|build speaking confidence
Một lần hỗ trợ|offer practical help
Vội vã|catch the last bus
Quyết định giữa nhiều phương án|narrow down the choices
Nhận câu hỏi khó|ask for clarification
Nỗ lực lớn|keep trying despite setbacks
Lập kế hoạch lâu dài|prepare well in advance
Muốn mua nhưng chưa được|wait for a better price
Chuyến đi dài|break up the journey
Tòa nhà cao tầng|enjoy a panoramic view
Thời tiết xấu|take shelter from the rain
Đón nhận tin tốt|share the news
Việc không mong muốn|do something reluctantly
Gặp người bất lịch sự|stay calm and polite
Nơi từng đến|visit a memorable destination
Điều chưa đạt được|cope with disappointment
Đến thăm bạn|make someone feel welcome`),
];
export const captions = [
  'Bản thân',
  'Một ảnh',
  'Hai ảnh',
  'Kể chuyện',
  'Thông tin ngắn',
  'Đoạn văn',
  'Trò chuyện',
  'Hai email',
];
export const prompts = [
  'Chọn một chi tiết thật về mình. Nói một câu trực tiếp rồi giải thích bằng một ví dụ.',
  'Nghĩ về một cảnh cụ thể. Miêu tả nơi chốn, người và hành động. Thêm ý kiến và một trải nghiệm của mình.',
  'So sánh hai cảnh bằng một điểm chung và một điểm khác. Thử nói rõ lý do bạn chọn một trong hai.',
  'Kể theo bốn nhịp. Chuyện xảy ra ở đâu, có điều gì bất ngờ, bạn đã làm gì và rút ra điều gì?',
  'Ghi mỗi ý bằng một cụm ngắn. Đọc lại từng dòng để chắc rằng bạn trả lời đúng trọng tâm.',
  'Chọn một lý do tham gia câu lạc bộ và kể một trải nghiệm liên quan. Nối hai ý bằng một câu chuyển.',
  'Viết ba lượt trả lời. Mỗi lượt nên bám một ý người kia vừa nêu, thêm chi tiết rồi mở tiếp câu chuyện.',
  'Giữ nguyên đề nghị chính trong cả hai thư. Với bạn bè, rủ cùng làm. Với quản lý, nêu rõ giải pháp và lợi ích.',
];
const shortFields = ['Ý 1', 'Ý 2', 'Ý 3', 'Ý 4', 'Ý 5'];
const fields = [
  ['Mẫu thứ nhất', 'Mẫu thứ hai'],
  ['Miêu tả', 'Ý phụ 1', 'Ý phụ 2'],
  ['So sánh', 'Ý phụ 1', 'Ý phụ 2'],
  ['Bài nói'],
  shortFields,
  ['Trả lời'],
  ['Lượt 1', 'Lượt 2', 'Lượt 3'],
  ['Thư cho bạn', 'Thư cho quản lý'],
];
export const parts = ['s1', 's2', 's3', 's4', 'w1', 'w2', 'w3', 'w4'];
export const entries = Object.fromEntries(
  parts.map((part, k) => {
    const rows = k < 4 ? speaking[k] : clubs.map(([name]) => [name + ' Club', '']);
    return [
      part,
      rows.map(([title, phrase], i) => ({
        id: part + '-' + String(i + 1).padStart(2, '0'),
        index: i + 1,
        part,
        k,
        title,
        phrase,
        fields: fields[k],
        tip: prompts[k],
      })),
    ];
  }),
);
export const topics = Object.values(entries).flat();
export const byTopic = new Map(topics.map((t) => [t.id, t]));
export const topicLink = (t) => '#keys/topics/' + t.part + '/' + t.index;
export function tipIndexes(t) {
  if (t.part !== 's2') return [];
  return t.index === 1 ? [1, 2] : [t.index + 1];
}
export function topicFor(part, number) {
  if (!Object.hasOwn(entries, part)) return null;
  if (!/^[1-9]\d?$/.test(String(number))) return null;
  return entries[part][Number(number) - 1] || null;
}
