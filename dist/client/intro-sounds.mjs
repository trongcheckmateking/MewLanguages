// Pronunciation examples are read as real words in the target language.
// Reading IPA or bare Pinyin as prose produces the wrong sound on many devices.
const unpack = (rows) =>
  rows
    .trim()
    .split('\n')
    .map((row) => row.split('|'));
const section = (title, tip, tiles) => ({ title, tip, tiles });
const chinese = (rows) =>
  unpack(rows).map(([symbol, reading, sample, meaning, hint]) => ({
    symbol,
    reading,
    sample,
    meaning,
    hint,
  }));
const initials = chinese(`
b|bā|八|tám|Khép môi, mở nhanh và giữ luồng hơi nhẹ.
p|pà|怕|sợ|Cùng vị trí môi với b, nhưng bật hơi mạnh để mảnh giấy trước miệng rung.
m|mā|妈|mẹ|Khép hai môi và để hơi qua mũi trước khi mở ra.
f|fēi|飞|bay|Đặt răng trên chạm nhẹ môi dưới, thổi hơi qua khe.
d|dà|大|lớn|Chạm đầu lưỡi vào lợi trên rồi buông, không bật hơi mạnh.
t|tā|他|anh ấy|Bật hơi rõ khi đầu lưỡi rời lợi trên. So sánh với d.
n|nǐ|你|bạn|Đầu lưỡi chạm lợi trên, hơi thoát qua mũi.
l|lái|来|đến|Đầu lưỡi chạm lợi trên, hơi đi qua hai bên lưỡi.
g|gē|哥|anh trai|Nâng phần sau lưỡi lên ngạc mềm rồi nhả nhẹ.
k|kàn|看|nhìn|Bật hơi ở phía sau miệng. Đặt tay trước môi để so với g.
h|hē|喝|uống|Để hơi cọ nhẹ ở phía sau miệng.
j|jī|鸡|gà|Đầu lưỡi sát răng dưới, nâng mặt lưỡi gần vòm cứng, nhả nhẹ.
q|qī|七|bảy|Giữ vị trí lưỡi của j rồi bật hơi rõ.
x|xī|西|phía tây|Đầu lưỡi ở răng dưới, đẩy hơi liên tục qua khe hẹp phía trước.
zh|zhōng|中|ở giữa|Nâng đầu lưỡi về sau lợi trên, chặn rồi nhả hơi nhẹ.
ch|chē|车|xe|Cùng vị trí với zh, nhưng bật hơi mạnh hơn.
sh|shū|书|sách|Nâng đầu lưỡi lên sau lợi trên và cho hơi đi qua liên tục.
r|rén|人|người|Nâng nhẹ đầu lưỡi về sau, phát âm có rung ở cổ họng.
z|zǎo|早|sớm|Đầu lưỡi gần răng trên, chặn rồi nhả nhanh, ít hơi.
c|cài|菜|rau|Giữ vị trí như z nhưng bật hơi mạnh.
s|sān|三|ba|Giữ đầu lưỡi gần răng, để hơi rít đều qua khe hẹp.
`);
const finals = chinese(`
a|dà|大|lớn|Mở miệng rộng, đầu lưỡi hạ thấp.
o|bō|波|sóng|Tròn môi và nghe phần chuyển âm sau b.
e|hē|喝|uống|Môi thả lỏng, lưỡi lùi nhẹ về sau.
i|mǐ|米|gạo|Môi hơi giãn, nâng phần trước lưỡi. Sau z, c, s và zh, ch, sh, r, chữ i có cách đọc riêng.
u|shū|书|sách|Tròn môi, nâng phần sau lưỡi.
ü|nǚ|女|nữ|Giữ lưỡi như khi đọc i, sau đó tròn môi như u.
ai|lái|来|đến|Mở từ a rồi lướt về i.
ei|bēi|杯|cốc|Trượt nhanh về i, không tách thành hai tiếng.
ao|hǎo|好|tốt|Mở rộng từ a, tròn môi dần ở cuối.
ou|kǒu|口|miệng|Lướt từ o về u, giữ âm liền mạch.
ia|jiā|家|nhà|Lướt ngắn từ i sang a.
ie|xiě|写|viết|Đọc i ngắn rồi mở miệng dần.
ua|huā|花|hoa|Tròn môi ở u rồi mở sang a.
uo|guǒ|果|quả|Trượt từ u sang o trong một âm tiết.
üe|yuè|月|tháng|Khi không có phụ âm đầu, üe viết thành yue. Chấm trên ü cũng lược sau j, q, x.
iao|xiǎo|小|nhỏ|Lướt từ i sang ao. Đặt dấu thanh trên a.
iou|liù|六|sáu|Sau phụ âm đầu, iou viết thành iu, dấu thanh đặt trên u.
uai|kuài|快|nhanh|Bắt đầu tròn môi rồi mở sang ai.
uei|shuǐ|水|nước|Sau phụ âm đầu, uei viết thành ui, dấu thanh đặt trên i.
an|sān|三|ba|Cuối âm chạm đầu lưỡi vào lợi trên.
en|rén|人|người|Kết thúc bằng n, giữ đầu lưỡi ở trước.
ang|máng|忙|bận|Kết thúc bằng ng ở phía sau miệng.
eng|fēng|风|gió|Nâng phía sau lưỡi khi kết thúc, không thêm âm g.
ong|dōng|东|phía đông|Giữ môi tròn trước âm cuối ng.
ian|tiān|天|trời|Lướt từ i, kết thúc bằng n phía trước.
in|xīn|心|tim|Giữ i rồi chạm đầu lưỡi vào lợi trên.
iang|xiǎng|想|muốn|Giữ a đủ rõ trước ng.
ing|tīng|听|nghe|Từ i chuyển sang ng phía sau miệng.
iong|xióng|熊|gấu|Tròn môi khi chuyển sang âm cuối ng.
uan|wǎn|晚|muộn|Khi không có phụ âm đầu, uan viết thành wan.
uen|chūn|春|mùa xuân|Sau phụ âm đầu, uen thường viết thành un, như chūn.
uang|guāng|光|ánh sáng|Lướt qua u, mở a rồi kết thúc bằng ng.
ueng|wēng|翁|ông lão|Khi đứng độc lập, ueng viết thành weng.
üan|quán|全|toàn bộ|Sau j, q, x hoặc y, üan mất hai chấm khi viết.
ün|yún|云|mây|Đọc ü rồi kết thúc bằng n. Sau y, j, q, x, chữ ü mất hai chấm.
er|èr|二|hai|Nâng nhẹ đầu lưỡi về sau khi kết thúc.
`);
const tones = chinese(`
mā|thanh 1|妈|mẹ|Giữ giọng cao và đều suốt âm tiết.
má|thanh 2|麻|cây gai|Bắt đầu ở mức vừa và đi lên cao.
mǎ|thanh 3|马|ngựa|Khi đọc riêng, hạ giọng xuống thấp rồi nhấc lên. Trong câu thường chỉ hạ thấp.
mà|thanh 4|骂|mắng|Bắt đầu cao rồi hạ nhanh, dứt khoát.
ma|thanh nhẹ|好吗|ổn không?|Nghe âm ma ở cuối hǎo ma. Đọc nhẹ, ngắn, tùy theo âm trước.
`);
const spelling = chinese(`
y|yī|一|một|Khi i đứng một mình, thêm y phía trước. Với ia, ian, viết ya, yan.
w|wǔ|五|năm|Khi u đứng một mình, thêm w phía trước. Với ua, uo, viết wa, wo.
yu|yú|鱼|cá|Khi ü đứng một mình, thêm y và bỏ hai chấm. Miệng vẫn tròn khi đọc.
ju|jù|句|câu|Sau j, q, x, viết ü thành u. So sánh với nǚ và lǜ, vẫn giữ hai chấm.
zi|zì|字|chữ|Sau z, c, s giữ đầu lưỡi gần răng. Âm i ở đây khác i trong mǐ.
zhi|zhǐ|纸|giấy|Sau zh, ch, sh, r giữ đầu lưỡi ở phía sau lợi trên.
nǐ hǎo|ní hǎo|你好|xin chào|Khi hai thanh 3 liền nhau, âm đầu đọc gần thanh 2. Khi ghi từ điển, giữ dấu gốc.
bù + shì|bú shì|不是|không phải|Trước một âm tiết mang thanh 4, 不 thường được đọc thành bú.
`);

const basic = unpack(`
あいうえお|a i u e o|あさ:sáng いぬ:chó うみ:biển えき:ga おと:âm_thanh
かきくけこ|ka ki ku ke ko|かさ:ô き:cây くち:miệng け:tóc こえ:giọng
さしすせそ|sa shi su se so|さかな:cá しろ:màu_trắng すし:sushi せかい:thế_giới そら:bầu_trời
たちつてと|ta chi tsu te to|たまご:trứng ちず:bản_đồ つき:trăng て:tay とり:chim
なにぬねの|na ni nu ne no|なつ:mùa_hè にく:thịt ぬの:vải ねこ:mèo のり:rong_biển
はひふへほ|ha hi fu he ho|はな:hoa ひ:lửa ふね:thuyền へや:phòng ほし:sao
まみむめも|ma mi mu me mo|まど:cửa_sổ みず:nước むし:côn_trùng め:mắt もも:đào
やゆよ|ya yu yo|やま:núi ゆき:tuyết よる:đêm
らりるれろ|ra ri ru re ro|らいねん:năm_tới りんご:táo るす:vắng_nhà れい:ví_dụ ろく:sáu
わをん|wa wo n|わたし:tôi みずをのむ:uống_nước ほん:sách
`);
const voiced = unpack(`
がぎぐげご|ga gi gu ge go|がくせい:học_sinh ぎん:bạc ぐあい:tình_trạng げんき:khỏe ごはん:cơm
ざじずぜぞ|za ji zu ze zo|ざっし:tạp_chí じかん:thời_gian ずっと:suốt ぜろ:số_không ぞう:voi
だぢづでど|da ji zu de do|だれ:ai はなぢ:chảy_máu_cam つづく:tiếp_tục でんわ:điện_thoại どこ:ở_đâu
ばびぶべぼ|ba bi bu be bo|ばしょ:nơi_chốn びょういん:bệnh_viện ぶた:lợn べんきょう:học_tập ぼうし:mũ
ぱぴぷぺぽ|pa pi pu pe po|パン:bánh_mì ピアノ:đàn_piano プール:hồ_bơi ペン:bút ポスト:hòm_thư
`);
const katakana = (s) => s.replace(/[ぁ-ゖ]/g, (v) => String.fromCodePoint(v.codePointAt(0) + 96));
const kanaNotes = {
  し: 'Đọc shi, cho hơi đi qua mặt lưỡi gần vòm miệng.',
  ち: 'Đọc chi, bắt đầu bằng một nhịp chặn hơi ngắn.',
  つ: 'Nối t và s liền với u trong một nhịp.',
  ふ: 'Thổi hơi nhẹ giữa hai môi, không cắn vào môi dưới.',
  は: 'Thông thường đọc ha. Khi làm trợ từ chủ đề, は đọc wa.',
  へ: 'Thông thường đọc he. Khi chỉ hướng bằng trợ từ へ, đọc e.',
  を: 'Viết wo theo bảng kana, thường đọc o khi làm trợ từ chỉ đối tượng.',
  ん: 'Giữ một nhịp mũi riêng. Vị trí môi thay đổi theo âm theo sau.',
  ぢ: 'Thường đọc như じ, giữ cách viết ぢ trong một số từ ghép.',
  づ: 'Thường đọc như ず. Chú ý cách viết trong つづく.',
};
function kana(rows, kat = false, dual = false) {
  return rows.flatMap(([letters, romaji, words], r) =>
    Array.from(letters, (s, i) => {
      const [sample, meaning] = words.split(' ')[i].split(':');
      const symbol = kat ? katakana(s) : s;
      return {
        symbol,
        reading: romaji.split(' ')[i],
        parallel: kat ? s : katakana(s),
        sample: kat ? katakana(sample) : sample,
        meaning: meaning.replaceAll('_', ' '),
        voice: s === 'を' ? 'お' : symbol,
        dual,
        col: r === 7 ? [1, 3, 5][i] : r === 9 ? [1, 5, 1][i] : i + 1,
        hint:
          kanaNotes[s] ||
          (r === 8
            ? 'Chạm nhanh đầu lưỡi vào lợi trên một lần.'
            : dual
              ? 'Để ý hai nét nhỏ ゛ hoặc vòng tròn ゜ ở góc trên bên phải.'
              : 'Đọc gọn trong một nhịp. So sánh hai cách viết của cùng một âm.'),
      };
    }),
  );
}
const blends = unpack(`
き|ky|きゃく:khách きゅう:số_chín きょう:hôm_nay
し|sh|しゃしん:ảnh しゅみ:sở_thích しょくじ:bữa_ăn
ち|ch|ちゃ:trà ちゅうい:chú_ý ちょっと:một_chút
に|ny|にゃん:tiếng_mèo にゅうがく:nhập_học にょろにょろ:ngoằn_ngoèo
ひ|hy|ひゃく:một_trăm ひゅう:tiếng_gió ひょう:bảng
み|my|みゃく:mạch みゅーじっく:âm_nhạc みょうじ:họ
り|ry|りゃく:viết_tắt りゅう:rồng りょう:ký_túc_xá
ぎ|gy|ぎゃく:ngược ぎゅうにく:thịt_bò ぎょうざ:sủi_cảo
じ|j|じゃま:cản_trở じゅう:mười じょうず:giỏi
び|by|びゃくや:đêm_trắng びゅうびゅう:gió_rít びょうき:bệnh
ぴ|py|ぴゃっと:vụt_nhanh ぴゅう:tiếng_rít ぴょんぴょん:nhảy_tưng_tưng
`).flatMap(([base, start, words]) =>
  Array.from('ゃゅょ', (v, i) => {
    const [sample, meaning] = words.split(' ')[i].split(':');
    return {
      symbol: base + v,
      voice: base + v,
      parallel: katakana(base + v),
      dual: true,
      reading: start + 'auo'[i],
      sample: sample === 'みゅーじっく' ? 'ミュージック' : sample,
      meaning: meaning.replaceAll('_', ' '),
      hint:
        base +
        ' + ' +
        v +
        ' đọc liền trong một nhịp. Phân biệt chữ nhỏ ' +
        v +
        ' với chữ lớn ' +
        'やゆよ'[i] +
        '.',
    };
  }),
);
const special = chinese(`
っ|kitte|きって|tem thư|Dừng một nhịp trước t. So sánh きて (kite, hãy đến) và きって (kitte, tem thư).
ッ|kappu|カップ|cốc|Giữ một nhịp trước p. Chữ ッ nhỏ khác ツ (tsu).
ー|kōhī|コーヒー|cà phê|Mỗi gạch ngang kéo dài nguyên âm trước thêm một nhịp.
おう|gakkō|がっこう|trường học|Âm o trong こう thường kéo dài hai nhịp. Giữ cả nhịp ngắt ở っ.
えい|sensei|せんせい|giáo viên|Trong cách nói thông thường, せい thường nghe như se kéo dài.
は|watashi wa|わたしは|về phần tôi|Trong vai trò trợ từ chủ đề, は được đọc là wa.
を|pan o|パンを|bánh mì (tân ngữ)|Khi đánh dấu đối tượng trong câu, を thường đọc là o.
へ|eki e|えきへ|về phía nhà ga|Khi đánh dấu hướng di chuyển, へ được đọc là e.
`);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter, i) => {
  const reading =
    'eɪ biː siː diː iː ef dʒiː eɪtʃ aɪ dʒeɪ keɪ el em en əʊ piː kjuː ɑː es tiː juː viː ˈdʌbəljuː eks waɪ zed'.split(
      ' ',
    )[i];
  const [sample, meaning, sound] =
    'apple:táo:æ book:sách:b cat:mèo:k dog:chó:d egg:trứng:e fish:cá:f go:đi:ɡ hat:mũ:h ink:mực:ɪ jam:mứt:dʒ key:chìa_khóa:k leg:chân:l milk:sữa:m nose:mũi:n orange:cam:ɒ pen:bút:p queen:nữ_hoàng:kw red:đỏ:r sun:mặt_trời:s tea:trà:t umbrella:ô:ʌ van:xe_tải_nhỏ:v water:nước:w box:hộp:ks yes:vâng:j zoo:sở_thú:z'
      .split(' ')
      [i].split(':');
  return {
    symbol: letter + ' ' + letter.toLowerCase(),
    reading: '/' + reading + '/',
    voice: letter === 'Z' ? 'zed' : letter,
    sample,
    meaning: meaning.replaceAll('_', ' '),
    hint:
      'Tên chữ ' +
      letter +
      ' là /' +
      reading +
      '/. Trong “' +
      sample +
      '”, ' +
      (letter === 'Q' ? 'qu' : letter.toLowerCase()) +
      ' biểu thị âm /' +
      sound +
      '/.',
  };
});
const ipa = unpack(`
iː|seat|chỗ ngồi|Môi hơi giãn, giữ nguyên âm dài. So sánh với sit.
ɪ|sit|ngồi|Thả lỏng lưỡi hơn so với /iː/ và đọc ngắn.
ʊ|book|sách|Tròn môi nhẹ, giữ âm ngắn.
uː|food|thức ăn|Giữ âm dài và tròn môi.
e|bed|giường|Hạ hàm vừa phải, môi thả lỏng.
ə|about|về|Âm đầu của about rất nhẹ, không mang trọng âm.
ɜː|bird|chim|Giữ nguyên âm ở giữa miệng. Trong mẫu Anh–Anh này không bật r ở cuối âm tiết.
ɔː|door|cửa|Tròn môi, kéo dài nguyên âm.
æ|cat|mèo|Hạ hàm, lưỡi ở phía trước, miệng mở rộng hơn /e/.
ʌ|cup|cốc|Môi thả lỏng, đọc ngắn ở giữa miệng.
ɑː|car|ô tô|Mở miệng, đưa lưỡi về phía sau và kéo dài âm.
ɒ|hot|nóng|Đọc ngắn với môi hơi tròn.
ɪə|near|gần|Lướt từ /ɪ/ về âm giữa miệng.
eɪ|day|ngày|Lướt từ /e/ lên gần /ɪ/.
ʊə|tour|chuyến đi|Lướt từ /ʊ/ về /ə/. Nhiều giọng hiện đại đọc tour với /ɔː/.
ɔɪ|boy|cậu bé|Bắt đầu tròn môi, kết thúc gần /ɪ/.
əʊ|go|đi|Từ giữa miệng trượt sang âm tròn môi.
eə|hair|tóc|Từ /e/ trượt nhẹ về giữa miệng.
aɪ|time|thời gian|Mở rộng rồi lướt nhanh lên /ɪ/.
aʊ|house|ngôi nhà|Mở rộng rồi tròn môi ở cuối.
p|pen|bút|Khép môi rồi bật hơi, cổ họng không rung.
b|bag|túi|Khép và mở môi như /p/, có rung thanh quản.
t|tea|trà|Đầu lưỡi chạm lợi trên rồi bật ra.
d|dog|chó|Như /t/ nhưng có rung.
k|key|chìa khóa|Chặn rồi nhả hơi bằng phần sau lưỡi.
ɡ|go|đi|Như /k/ nhưng có rung.
tʃ|chair|ghế|Chặn hơi rồi thả ra như âm /ʃ/.
dʒ|juice|nước ép|Như /tʃ/ nhưng có rung.
f|fish|cá|Răng trên chạm môi dưới, thổi hơi nhẹ.
v|van|xe tải nhỏ|Như /f/ nhưng có rung.
θ|think|nghĩ|Đầu lưỡi hơi đưa giữa hai hàm răng, thổi nhẹ, không rung.
ð|this|này|Giữ lưỡi như /θ/ và bật giọng.
s|sun|mặt trời|Cho hơi đi giữa lưỡi và lợi trên.
z|zoo|sở thú|Như /s/ nhưng có rung.
ʃ|ship|tàu thủy|Tròn môi nhẹ, đẩy hơi ra đều.
ʒ|vision|thị lực|Nghe âm giữa từ. Vị trí như /ʃ/ nhưng có rung.
m|milk|sữa|Khép môi để hơi ra qua mũi.
n|nose|mũi|Lưỡi chạm lợi trên, hơi ra qua mũi.
ŋ|sing|hát|Nghe âm cuối. Nâng gốc lưỡi, không thêm âm /ɡ/.
h|hat|mũ|Thở nhẹ qua miệng.
l|leg|chân|Đầu lưỡi chạm lợi trên, hơi thoát hai bên.
r|red|đỏ|Nâng nhẹ đầu lưỡi, không để chạm vòm miệng.
w|water|nước|Bắt đầu bằng môi tròn rồi mở nhanh.
j|yes|vâng|Đưa lưỡi gần vị trí /i/ rồi lướt sang nguyên âm sau.
`).map(([s, sample, meaning, hint]) => ({
  symbol: '/' + s + '/',
  reading: sample,
  sample,
  meaning,
  hint,
}));
export const charts = {
  zh: [
    section(
      'Thanh mẫu',
      '21 phụ âm đầu. Chọn một âm để nghe trong một tiếng hoàn chỉnh. So sánh b với p, d với t và g với k.',
      initials,
    ),
    section(
      'Vận mẫu',
      '36 vần thường học. Tìm âm chính trước, rồi chú ý n hoặc ng ở cuối. Xem cách viết rút gọn ở từng ô.',
      finals,
    ),
    section(
      'Thanh điệu',
      'Bốn thanh và một thanh nhẹ. Nghe các tiếng có cùng phần âm để nhận ra nghĩa thay đổi ra sao.',
      tones,
    ),
    section(
      'Quy tắc viết',
      'Pinyin ghi cách đọc của chữ Hán. Học cách viết y, w, ü và cách thanh điệu thay đổi khi nói.',
      spelling,
    ),
  ],
  ja: [
    section(
      'Hiragana',
      '46 chữ cơ bản. Đọc theo hàng từ trái sang phải. Mỗi ô tương ứng một nhịp.',
      kana(basic),
    ),
    section(
      'Katakana',
      '46 chữ cơ bản, thường dùng cho từ mượn. Chọn một chữ để đối chiếu với Hiragana.',
      kana(basic, true),
    ),
    section(
      'Âm đục & bán đục',
      'Dấu ゛ biến か thành が. Vòng ゜ biến は thành ぱ. Mỗi ô hiển thị cả hai cách viết.',
      kana(voiced, false, true),
    ),
    section(
      'Âm ghép',
      'Kết hợp một chữ hàng i với ゃ, ゅ hoặc ょ nhỏ. Đọc gọn thành một nhịp.',
      blends,
    ),
    section(
      'Nhịp & trợ từ',
      'Nghe âm ngắt, nguyên âm dài và cách đọc đặc biệt của trợ từ trong ví dụ.',
      special,
    ),
  ],
  en: [
    section(
      'ABC',
      'Tên 26 chữ cái theo cách đọc Anh–Anh. Một chữ có thể biểu thị nhiều âm tùy từ. Nghe tên chữ rồi nghe ví dụ.',
      alphabet,
    ),
    section(
      'Nguyên âm đơn',
      '12 nguyên âm đơn. Dấu ː chỉ độ dài. Nghe từ ví dụ và thử nói theo.',
      ipa.slice(0, 12),
    ),
    section(
      'Nguyên âm đôi',
      '8 âm lướt giữa hai vị trí trong một âm tiết. Cách đọc có thể thay đổi theo giọng.',
      ipa.slice(12, 20),
    ),
    section(
      'Phụ âm',
      '24 phụ âm. Chạm nhẹ tay vào cổ họng để cảm nhận sự khác biệt giữa /s/ và /z/.',
      ipa.slice(20),
    ),
  ],
};
