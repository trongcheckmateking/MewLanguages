// Units use the same word from the first blending task through the sentence.
// Slashes delimit chunks, including multiword units and Japanese particles.
const zh = `
m/a/1|妈|mā|mẹ|Ghép m với a, giữ cao và đều ở thanh 1. 妈妈 là cách gọi mẹ thân mật.|我/爱/妈妈。|Wǒ ài māma.|Tôi yêu mẹ.
m/a/3|马|mǎ|ngựa|Vẫn là m và a, nhưng đọc thanh 3. So sánh mǎ với mā.|这/是/马。|Zhè shì mǎ.|Đây là ngựa.
n/i/3|你|nǐ|bạn|n đứng trước i. Khi 你 đứng trước một thanh 3 khác, nó thường đọc gần thanh 2.|你/好/吗？|Nǐ hǎo ma?|Bạn khỏe không?
h/ao/3|好|hǎo|tốt, khỏe|Đặt dấu trên a của ao. Nhận diện chữ 好 qua hai phần 女 và 子.|我/很/好。|Wǒ hěn hǎo.|Tôi rất khỏe.
w/o/3|我|wǒ|tôi|Vần uo đứng một mình viết thành wo. Thêm dấu thanh 3 lên o.|我/叫/小明。|Wǒ jiào Xiǎomíng.|Tôi tên là Tiểu Minh.
sh/u/1|书|shū|sách|Giữ sh thành một âm đầu, ghép với u và thanh 1.|我/看/书。|Wǒ kàn shū.|Tôi đọc sách.
ch/a/2|茶|chá|trà|Chữ ch là một âm đầu bật hơi. Đọc a với thanh đi lên.|我/喝/茶。|Wǒ hē chá.|Tôi uống trà.
sh/ui/3|水|shuǐ|nước|Sau sh, vần uei viết thành ui. Dấu thanh đặt trên i.|我/想/喝/水。|Wǒ xiǎng hē shuǐ.|Tôi muốn uống nước.
m/i/3|米|mǐ|gạo|Âm m kết hợp i và thanh 3. Ghép 米 với 饭 thành 米饭, cơm.|我/吃/米饭。|Wǒ chī mǐfàn.|Tôi ăn cơm.
m/ao/1|猫|māo|mèo|Đọc liền ao. Âm a mang dấu thanh 1.|我/喜欢/猫。|Wǒ xǐhuan māo.|Tôi thích mèo.
g/ou/3|狗|gǒu|chó|Ghép g với ou. Dấu thanh nằm trên o.|他/有/一只/狗。|Tā yǒu yì zhī gǒu.|Anh ấy có một con chó.
j/ia/1|家|jiā|nhà|Lướt qua i rồi mở a. Không tách ia thành hai âm tiết.|我/在/家。|Wǒ zài jiā.|Tôi ở nhà.
x/üe/2|学|xué|học|Sau x, bỏ hai chấm của ü khi viết. Đọc üe nhưng viết xue.|我/学/中文。|Wǒ xué Zhōngwén.|Tôi học tiếng Trung.
女/子|好|hǎo|tốt đẹp|Ghép bên trái 女 và bên phải 子 để nhận ra 好. Hãy nhớ riêng cách đọc của cả chữ.|今天/天气/很/好。|Jīntiān tiānqì hěn hǎo.|Hôm nay thời tiết rất đẹp.
日/月|明|míng|sáng, rõ|Bên trái là 日, bên phải là 月. Ghép 明 với 天 được 明天, ngày mai.|我们/明天/见。|Wǒmen míngtiān jiàn.|Ngày mai chúng ta gặp nhau nhé.
木/木|林|lín|rừng, lùm cây|Hai chữ 木 cạnh nhau thành 林. Trong 树林, 林 cũng được đọc là lín.|前面/有/一片/树林。|Qiánmiàn yǒu yí piàn shùlín.|Phía trước có một khu rừng.
学/生|学生|xuésheng|học sinh|Ghép 学 và 生 thành từ chỉ người đi học. Âm thứ hai thường đọc nhẹ.|我/是/学生。|Wǒ shì xuésheng.|Tôi là học sinh.
火/车|火车|huǒchē|tàu hỏa|Hai chữ tạo thành một từ. Đọc huǒ trước rồi chē, giữ đúng thanh của từng chữ.|我/坐/火车/去/北京。|Wǒ zuò huǒchē qù Běijīng.|Tôi đi Bắc Kinh bằng tàu hỏa.
`;
const ja = `
あ/さ|あさ|asa|buổi sáng|Ghép hai nhịp a và sa. Chữ Hán thường gặp là 朝.|あさ/です。|Asa desu.|Trời sáng rồi.
い/ぬ|いぬ|inu|chó|Giữ hai nhịp đều nhau. Kanji của いぬ là 犬.|いぬ/が/います。|Inu ga imasu.|Có một con chó.
ね/こ|ねこ|neko|mèo|ね đọc ne, こ đọc ko. Kanji của ねこ là 猫.|わたし/は/ねこ/が/すきです。|Watashi wa neko ga suki desu.|Tôi thích mèo.
み/ず|みず|mizu|nước|Dấu ゛ đổi す (su) thành ず (zu). Chữ 水 được đọc là みず khi đứng riêng.|みず/を/のみます。|Mizu o nomimasu.|Tôi uống nước.
は/な|はな|hana|hoa|Trong từ này は đọc ha. Khi は là trợ từ chủ đề thì đọc wa.|はな/は/きれいです。|Hana wa kirei desu.|Hoa đẹp.
ほ/ん|ほん|hon|sách|Đừng bỏ nhịp mũi ん ở cuối. Chữ 本 ở đây đọc hon.|ほん/を/よみます。|Hon o yomimasu.|Tôi đọc sách.
お/ちゃ|おちゃ|ocha|trà|ち đi với ゃ nhỏ thành ちゃ, chỉ một nhịp cha. おちゃ có hai nhịp.|おちゃ/を/ください。|Ocha o kudasai.|Cho tôi xin trà.
きょ/う|きょう|kyō|hôm nay|き ghép với ょ nhỏ thành kyo. う kéo dài o thêm một nhịp.|きょう/は/やすみです。|Kyō wa yasumi desu.|Hôm nay là ngày nghỉ.
き/っ/て|きって|kitte|tem thư|Dành một nhịp dừng cho っ trước te. So sánh きて, hãy đến.|きって/を/かいます。|Kitte o kaimasu.|Tôi mua tem.
が/っ/こ/う|がっこう|gakkō|trường học|Ngắt ở っ và kéo dài こ bằng う. Từ này có bốn nhịp.|がっこう/へ/いきます。|Gakkō e ikimasu.|Tôi đi đến trường.
パ/ン|パン|pan|bánh mì|Vòng tròn nhỏ đổi ハ thành パ. Kết thúc bằng nhịp ン.|パン/を/たべます。|Pan o tabemasu.|Tôi ăn bánh mì.
バ/ス|バス|basu|xe buýt|Dấu ゛ biến ハ thành バ. ス đọc su, nguyên âm cuối thường rất nhẹ.|バス/で/いきます。|Basu de ikimasu.|Tôi đi bằng xe buýt.
コ/ー/ヒ/ー|コーヒー|kōhī|cà phê|Hai dấu ー kéo dài hai nguyên âm đứng trước. Giữ đủ bốn nhịp.|コーヒー/を/ください。|Kōhī o kudasai.|Cho tôi xin cà phê.
チョ/コ|チョコ|choko|sô-cô-la|ョ nhỏ đi với チ tạo thành một nhịp cho. Sau đó đọc ko.|チョコ/が/すきです。|Choko ga suki desu.|Tôi thích sô-cô-la.
木/木|林|hayashi|rừng nhỏ|Ghép hai 木 cạnh nhau để nhớ 林. Khi đứng riêng, chữ này đọc はやし.|林/を/あるきます。|Hayashi o arukimasu.|Tôi đi bộ qua rừng.
日/本|日本|Nihon|Nhật Bản|Trong từ 日本, cách đọc thông dụng là にほん. Học cả từ để nhớ cách đọc kanji.|日本/に/すんでいます。|Nihon ni sunde imasu.|Tôi sống ở Nhật Bản.
学/生|学生|gakusei|học sinh, sinh viên|学 đọc がく và 生 đọc せい trong từ này. Đọc liền がくせい.|わたし/は/学生/です。|Watashi wa gakusei desu.|Tôi là sinh viên.
電/車|電車|densha|tàu điện|電 đọc でん, 車 trong từ ghép này đọc しゃ. Ghép thành でんしゃ.|電車/で/学校/に/行きます。|Densha de gakkō ni ikimasu.|Tôi đến trường bằng tàu điện.
`;
const en = `
c/a/t|cat|/kæt/|mèo|Nối /k/ + /æ/ + /t/ rồi đọc liền. Đừng đọc tên từng chữ cái.|I/have/a/cat.|/aɪ hæv ə kæt/|Tôi có một con mèo.
d/o/g|dog|/dɒɡ/|chó|Ghép /d/ + /ɒ/ + /ɡ/. Không thêm nguyên âm sau /ɡ/.|The/dog/is/here.|/ðə dɒɡ ɪz hɪə/|Con chó ở đây.
p/e/n|pen|/pen/|bút|Bật hơi /p/, mở miệng vừa phải cho /e/, kết bằng /n/.|This/is/my/pen.|/ðɪs ɪz maɪ pen/|Đây là bút của tôi.
s/u/n|sun|/sʌn/|mặt trời|u trong sun là /ʌ/, khác tên chữ U.|The/sun/is/bright.|/ðə sʌn ɪz braɪt/|Mặt trời rất sáng.
b/u/s|bus|/bʌs/|xe buýt|Giữ âm /s/ ngắn ở cuối, không thêm âm tiết.|I/take/the/bus.|/aɪ teɪk ðə bʌs/|Tôi đi xe buýt.
m/i/l/k|milk|/mɪlk/|sữa|Đọc /ɪ/ ngắn rồi nối /l/ và /k/ ở cuối.|I/drink/milk.|/aɪ drɪŋk mɪlk/|Tôi uống sữa.
sh/i/p|ship|/ʃɪp/|tàu thủy|sh cùng tạo một âm /ʃ/. Phân biệt ship với sheep có /iː/ dài.|We/see/a/ship.|/wiː siː ə ʃɪp/|Chúng tôi thấy một con tàu.
ch/air|chair|/tʃeə/|ghế|ch biểu thị /tʃ/. Trong mẫu Anh–Anh này, air đọc /eə/.|Please/take/a/chair.|/pliːz teɪk ə tʃeə/|Mời bạn lấy ghế.
th/i/n/k|think|/θɪŋk/|nghĩ|Đưa đầu lưỡi nhẹ giữa hai hàm răng để đọc th. n trước k nghe như /ŋ/.|I/think/so.|/aɪ θɪŋk səʊ/|Tôi nghĩ vậy.
b/oo/k|book|/bʊk/|sách|oo ở đây là /ʊ/ ngắn, khác /uː/ trong food.|I/read/a/book.|/aɪ riːd ə bʊk/|Tôi đọc một cuốn sách.
r/ai/n|rain|/reɪn/|mưa|Hai chữ ai tạo thành một nguyên âm đôi /eɪ/.|I/like/the/rain.|/aɪ laɪk ðə reɪn/|Tôi thích trời mưa.
t/ea|tea|/tiː/|trà|ea trong tea tạo âm /iː/ dài. So sánh với /e/ trong bread.|I/would like/some/tea.|/aɪ wʊd laɪk səm tiː/|Tôi muốn uống trà.
n/a/m/e|name|/neɪm/|tên|e cuối không đọc thành tiếng. Cụm a…e trong từ này cho âm /eɪ/.|My/name/is/Amy.|/maɪ neɪm ɪz ˈeɪmi/|Tên tôi là Amy.
h/o/m/e|home|/həʊm/|nhà|e cuối câm. Cụm o…e trong home phát âm /əʊ/.|We/are/at/home.|/wiː ɑːr ət həʊm/|Chúng tôi đang ở nhà.
sun/light|sunlight|/ˈsʌn.laɪt/|ánh nắng|Ghép sun và light thành một từ. igh trong light đọc /aɪ/.|The/room/needs/sunlight.|/ðə ruːm niːdz ˈsʌnlaɪt/|Căn phòng cần ánh nắng.
note/book|notebook|/ˈnəʊt.bʊk/|sổ tay|Ghép note với book, nhấn âm tiết đầu.|This/is/my/notebook.|/ðɪs ɪz maɪ ˈnəʊtbʊk/|Đây là sổ tay của tôi.
meet/ing|meeting|/ˈmiː.tɪŋ/|cuộc họp|Ghép meet với đuôi ing. Giữ /ŋ/ ở cuối, không thêm /ɡ/.|The/meeting/starts/at/nine.|/ðə ˈmiːtɪŋ stɑːts ət naɪn/|Cuộc họp bắt đầu lúc chín giờ.
air/port|airport|/ˈeə.pɔːt/|sân bay|Ghép air và port. Nhấn âm đầu của từ ghép.|We/arrive/at/the/airport.|/wiː əˈraɪv ət ði ˈeəpɔːt/|Chúng tôi đến sân bay.
`;
const parse = (lang, data) =>
  data
    .trim()
    .split('\n')
    .map((row) => {
      const [segments, word, reading, meaning, note, phrase, phonetic, translation] =
        row.split('|');
      const chunks = phrase.split('/');
      return {
        parts: segments.split('/'),
        word,
        reading,
        meaning,
        note,
        chunks,
        sentence: chunks.join(lang === 'en' ? ' ' : ''),
        phonetic,
        translation,
      };
    });
export const lessons = { zh: parse('zh', zh), ja: parse('ja', ja), en: parse('en', en) };
export const topics = {
  zh: ['Âm đầu, vần và thanh', 'Đồ ăn và cuộc sống', 'Cấu tạo chữ và từ ghép'],
  ja: ['Hiragana quen thuộc', 'Âm ghép và nhịp', 'Katakana và Kanji'],
  en: ['Ghép âm cơ bản', 'Nhóm chữ và âm', 'Âm câm và từ ghép'],
};
