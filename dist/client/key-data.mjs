const codes =
  'ABAABCBACBCABABACBACCBCBABACBAAAACCABBCBBCBBACABCACBBCCABACCBCACCCCACBBBCCCAAACCBBACCABBABACBBCAABACABAABBBBBACCCBBBBCCBCCCCCCBCBABBBBCCBAAACBACCBBBCBBCAABAABBCABAABCCCCBACBBCACBCCBCBCCBCCBACCBCACBBACBABACBBCBC';
const clues = [
  'nội thất|xin chuyển công tác|18:30|trung tâm mua sắm mới|đi xem kịch|bóng đá|35 phút|sáng thứ Năm|3 giờ|đỏ|chơi bóng đá|nghệ thuật|hai tuần|thứ Năm ngày 13|trà đá|các buổi chiều|tàu hỏa|gặp gia đình|nhiếp ảnh|tảng đá lớn|chiều thứ Tư|2000|giáo viên|họp vắng anh ấy|10:15|đề nghị uống gì đó|trứng|10:00',
  'ở lại văn phòng muộn|phim hành động|tòa thị chính|xe buýt|buổi sáng|cần thời gian yên tĩnh|phải lái xe đi làm|quần áo|khu đại học|thuyết phục gia đình|1.500 năm|tầng một|250 bảng|tòa thị chính|thức ăn|10.000|ở công viên|đen|làm kinh doanh|thứ Bảy|máy tính|cảnh núi|đoạn kết|cảm ơn|hơn 300.000 bản|ở chợ|kính|đội nữ|15 phút|đi dạo|dài và đỏ|phòng tắm|ở nhà|bếp|lạnh và ẩm|ba|đi bộ|9:15|ngắn|trà|bên ngoài cửa hàng|7 giờ|phát biểu ở hội nghị|lớp lịch sử',
  'phía nam|từ ngữ|cháy từ vùng nông thôn|3.250 bảng|phòng 301|21|bị ốm|9:30|lên kế hoạch sau|vùng núi|cửa chính khách sạn|tàu trên sông|cùng nhóm được thành phố yêu thích|201030|điện thoại|7:45|cắm trại|1,50 bảng|nơi mua bàn mới|phía đông|thời tiết xấu|sân ga 2|9 giờ sáng Chủ nhật|20 phút|thiếu người|đạp xe|đối diện khách sạn|thiết thực|đối diện cửa hàng quà|chị hoặc em gái và các con|bạn thân nhất|giúp mọi người|làm nhà văn|nước|đi ô tô dạo|tính cách giống nhau|bộ vest công sở|ở theo nhóm để được bảo vệ|1,50 bảng|14 giờ|14 giờ|công viên|cá|sô-cô-la|anh ấy dạy cô nhiều điều|đi dạo|thứ Ba',
  'giờ làm thất thường|trung tâm mua sắm mới|13 giờ|trà|trắng|2,50 bảng|đi bộ|quần áo|mỏng hoặc gầy|một|hai tuần|đi xem kịch và chơi thể thao|đến công viên|chơi gôn|trường cao đẳng|20|trong góc|lối vào chính|một chiếc váy|gọi món|thứ Sáu|Pháp|cửa sổ|vẽ|không gian biểu diễn|tự nấu|thích công việc ở đây|sắp xếp lớp riêng|tảng đá lớn|15 phút|đi xe buýt|đi dạo|lớp lịch sử|từ ngữ|9:15|tính cách tương tự|xin chuyển công tác|40 phút|350 bảng|50 đô|lỡ chuyến tàu|đi chạy bộ|19 giờ|xin thêm tiền',
  'tiết mục bất ngờ|ngăn kéo|uống cà phê|sở thích tương đồng|đường đi làm|bên trái quảng trường|dùng phương tiện công cộng|2,50 bảng|tham quan thành phố|ngoài nhà ga|5:30|ngân hàng|cửa trước|10 phút|6:40|cạnh công viên|chỗ đèn giao thông|135 bảng|cửa hàng bách hóa|thợ điện|giúp mọi người|túi|cô Brown|vì kích thước|phục vụ chậm|trong nhà phố|tòa thị chính|trong tòa thị chính|3 giờ|đến nước khác|tám|có hẹn khác|phòng họp|10 bảng|ga tàu|17:30|tầng hai|ba ngày|ăn gì đó|19:30|20 đô|đất|viết báo cáo|trò chơi|nơi đó lạnh|sử gia|nộp đủ bài đúng hạn',
]
  .join('|')
  .split('|');
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((line) => line.split('|'));
export const swapVoice = (code) => code.replace(/[12]/g, (x) => (x === '1' ? '2' : '1'));
export const keyData = {
  short: clues.map((word, n) => [word, codes[n]]),
  pairs:
    rows(`Môi trường · đồ dùng|EBDC|Tránh chất tẩy công nghiệp • Tặng đồ cũ • Mua hàng xanh • Tận dụng hộp đựng
Môi trường · sinh hoạt|DEBA|Mua trực tuyến • Hạn chế lái ô tô • Giảm điện • Tiết kiệm nước
Mua sắm trên mạng|DAEF|Giao tận nơi • Rẻ hơn • Đỡ mất thời gian • Nhiều lựa chọn
Âm nhạc|ADEC|Thư giãn • Vừa thức dậy • Hát theo • Học bài
Vận động ngoài trời|ABCE|Cưỡi ngựa • Chạy • Leo núi • Đạp xe địa hình
Địa điểm chạy|FDAC|Phòng tập • Bờ biển • Đường phố • Đường chạy
Tập thể dục|ACFE|Không thích • Có lợi cho công việc • Dễ mệt • Vui khi tập cùng người khác
Internet|ABDE|Phim • Bạn bè • Bài tập • Thông tin đi lại
Nghệ thuật|DBFC|Giao lưu • Trẻ em • Công việc • Một mình
Đi làm|FBAE|Xe buýt • Ô tô • Đi bộ một mình • Đi bộ cùng bạn
Học tập · thời điểm|BDAC|Nhiều nơi • Chỗ yên tĩnh • Nghe nhạc • Khuya
Học tập · địa điểm|EDAB|Quán cà phê • Công viên • Xe công cộng • Nhà
Bảo tàng mới|DBCA|Xem nhanh • Lạc đường • Thích công nghệ • Muốn trở lại`),
  speakers: rows(`Ca sĩ và âm nhạc|2010
Trung tâm địa phương|2011
Nông nghiệp thành thị|1020
Công nghệ thông tin|2110
Nghệ thuật|2101
Chính trị|0210
Thiết kế cộng đồng|0120
Đại học|0121
Môn học và cái đẹp|1202
Thay đổi nơi làm việc|1201
Diễn viên|1200
Internet|0200
Học tại nhà|1220
Công nghệ với trẻ em và thiếu niên|0021
Tình nguyện vì môi trường|0212
Khác biệt văn hóa địa phương|2011
Kinh doanh và văn hóa|1022`),
  long: rows(`Nghỉ giữa kỳ học|CB
Tiểu sử nhà khoa học|AB BB
Thể thao|AA AB BB
Phim truyền hình dài tập|CC BA AA
Quảng cáo và tài trợ|BB AB CB
Nhà văn nổi tiếng|AB
Phát triển vùng|CA CC
Sau tốt nghiệp|CB
Camera an ninh|CB
Tiểu thuyết mới của tác giả nổi tiếng|AB
Học hỏi và phát triển|AC
Công việc và sách|BC
Lịch sử đường sắt|CC
Môi trường|AA
Đời nhạc sĩ|BB
Hướng dẫn mới|BC
Nghiên cứu hạnh phúc|AA
Thiết kế công trình|BB
Phê bình tiểu thuyết mới|BB BB CA
Bí ý tưởng viết|CA
Tác phong chuyên nghiệp|AC
Lập kế hoạch|AA
Chiến dịch quảng bá sản phẩm|BC BC
Sản xuất kịch bản|BA BC BA
Tập trung|AB
Xã hội hiện đại|BC
Khách hàng trong kinh doanh|AC
Tạo động lực cho nhóm|CB
Du lịch|AA
Nhà hàng mới|CA
Làm việc tại nhà|AB
Quản lý chi tiêu|BB BA BB
Tầm quan trọng của giấc ngủ|AA AB
Tiểu sử nhà khoa học · bài khác|CC
Chuyên gia dinh dưỡng|CC
Chuyến đi xe đạp|AB
Video lan truyền|CB
Chiến lược doanh nghiệp|BA
Ngành âm nhạc|CC
Năng suất|BA
Nhà phê bình nói về tiểu sử|CC
Làm podcast|BB
Triển lãm mỹ thuật Hy Lạp|BC`).flatMap(([t, c]) =>
    c.split(' ').map((v, i) => [t + (c.length > 2 ? ' · bản ' + (i + 1) : ''), v]),
  ),
  gaps: 'ABCCB AAACA AAAAA AAAAA ABAAB CBCAA AABCB ABBBB BBBAA ACACC BABBB ABAAB AAAAA BCACA BABBC BBBBC AACAA BCBAC ACBAB BCCAC CCBBC BBBCC CCBAB AABBC BBACB BABAA CBCAB BBBBA BACCA BAACB CAACB CBABA ABCCA CBBBA BAABC ABBAA CCBBA CCAAB CBABC CBBCB ABCBA AAAAA AAAAA AAAAA AAAAA'
    .split(' ')
    .map((s, i) => ['Điền từ · bài ' + (i + 1), s]),
  order: rows(`Điện ảnh|OMWVD TSBTM NODTT DTTLO NTHCA
Hoạt động cuối tuần|IWHOS TW6PI ASRTP AIFSS APTCW
Ca sĩ nổi tiếng|HIAFS ATAOF BBFHH WHUSA TTHTA
Hội thao gia đình|ITPOS SPTPA ASGHP TAWFS ATGTK
Viết về địa điểm|BWAAP IIITL EIYCN YSACT SCWMY
Phim xưa và nay|MTAVD ITODF IATTT BOTLO NEHCA
Lịch sử giao thông|ITPTW LATBP EBATW TMTMA TBATA
Quán cà phê mới|IAATS AWAMI TMWNA TSWBD IMRTT
Trí tuệ nhân tạo|OTPDA TEASW HCCPH NAEBA MATHB
Ngày sức khỏe công ty|TMTWD MT5CS AITYT ATWAW EEHSA
Thay đổi nơi làm việc|ITPEF LTORR MWAAM MNUST TCEWS
Âm nhạc tại công viên|TEWFP AAREW MAAEA DTBDW TTHPT
Mae và toán học|MSFWA HPMMT MWDAA SLJAT ESHTO
Internet vạn vật|TIOTI EIDFL HDCPS NECSD MISPR
Ăn nhà hàng|IDTTA TPWQB ESASM IWABS ITEIW
Thuyết trình nhóm|FWPTM TWPOT TTPWU ATPOS FEGMT
Thay đổi nơi làm việc 2|ITPMW BTWLW MOANM MNUDT MCTAT
Nữ phi hành gia Mỹ đầu tiên|EBHPS HSARE HPFSL AAMOT SOTEI
Mạng xã hội|ITPSI EPOOB OTSMP TSPUC MINEI
Ngày hội đại học|BTODP UTIWL YLNTS EVWHT ATPYL
Trí tuệ nhân tạo 2|OTPDA EASWC ITPHC TAEDS MATEB
Ăn lành mạnh|ITPMM YALAT MDNFO NTTPH NMAHU
Hội chợ sức khỏe|TWFTP MT6CS TFAIA ATWPW FETHS
Ca sĩ nổi tiếng 2|HIAFS BBFHS HUWOD THHRM HEBFA
Ca sĩ nổi tiếng 3|HIAFS BBFHS HSYPA HUCSA BOTMA
Viết về địa điểm 2|BWIII TPWYS SYMNB CTPWY TCWHY
Quán cà phê đông khách|TCWVC TSHTF TCWSB TDTOT TCSTS
Lần đầu đến quán cà phê|IWMFT AFIDT ILATM ICODT WITII
Việc làm|TCOFW HWDSO SUAPT ALSEA ITETU
Lễ hội văn hóa|TCFWH A6CSB TEFPW FETPA ATEOT
Giao thông công cộng|ITPMC OBODT CBTAM DASNR MBOUE
Du lịch|MTNPF IETTM BTLTA TOPAP MLGNO
Quán cà phê mới 2|WIATP ETIWC THMTM ACTAI ITRGW
Ăn lành mạnh 2|ITPMM YALAT MDNEF NTTPH NMAHU
Triển lãm công nghệ|TTFTP MT6CS TEFEA ATDAW VECCA
Dự án cuối kỳ|YEOTP IMIRP YWTUT DTPYS AYCWH
Ngày chào tân sinh viên|TWBA1 ATEOT TSMWT DTTYW TMWBP
Lịch sử giao thông 2|ITPTW TDOTA LOAAH BFIVF TIITM
Ca sĩ nổi tiếng 4|BBFAA DTTHS DHPOS TUWOD TTSFH`),
  people: rows(`Trò chơi thơ ấu|ABADCDC
Thể thao mạo hiểm|DABCBCD
Lễ hội âm nhạc|BCCAABD
Công nghệ thời thơ ấu|ACBDDAC
Công nghệ thời thơ ấu 2|CABDACD
Cân bằng công việc và cuộc sống|CDABACD
Kỷ niệm tuổi thơ|CDACDAB
Lễ hội âm nhạc 2|CABDDBC
Thể thao mạo hiểm 2|DCBDACB
Hoạt động lúc rảnh|CADCDBA
Việc làm và đào tạo|CBDCBDA
Lễ hội âm nhạc 3|ABCADCD
Tình nguyện|DABCBCD
Sự nghiệp|BAADDBC`),
  headings:
    rows(`Leo núi|CTDOM TUFOA POA TMOMP WC FOS IR|Định nghĩa · chinh phục · công chúng · sai lầm · lo ngại · ổn định · gắn bó
Tuần làm bốn ngày|AWOLN BFE UFC UCFE DTCOH UFSP ASWC|Lỗi thời · lợi ích · bất lợi · thử thách · khó khăn · bất công · giải pháp
Chuyển đổi số|RBMWT EPTA PDST OROAS CACR BIDE FOETD|Xác định lại · năng suất · kỹ năng số · lệ thuộc · rủi ro · xây dựng · phát triển
Lối sống khỏe mạnh|RHHA PMHA ECFP OOTD CAWM BSHC FOSLC|Cách hiểu mới · tinh thần · thể lực · quá chú trọng · tin sai · cộng đồng · thay đổi thói quen
Phụ nữ trong toán học|BNGIA TCS DSEF TGAM CSTP EDIS BTEB|Toán · máy tính · không gian · chuyển động · kết nối · đa dạng · giáo dục
Tiến bộ kỹ thuật|RHTI BPTIA PTBEP OODI CADIA BITC FOSDS|Con người · tự động hóa · giáo dục · giao diện · khả năng tiếp cận · sáng tạo · giải pháp số
Giao lưu văn hóa|RGCU ECCF PLEP OOCT CACP BMRAC FOACE|Quốc tế · lễ hội · ngôn ngữ · nhấn quá mức · bảo tồn · xây dựng · tính chân thực
Phát triển đô thị|RSCP EGSIU SAHP OOHRB CATC SCE FORES|Bền vững · thành thị · nhà ở · công trình · tắc đường · cộng đồng · nguồn năng lượng
Đổi mới kỹ thuật số|RLITD ECWMA PEDL ROESB CADP BIARO PHFD|Thời đại số · ứng dụng · hiểu biết công nghệ · nguy cơ · riêng tư · cộng đồng mạng · ưu tiên
Nữ toán học · bản 2|AOBG RTAOP MAUGC ALCDE TLCCP STCGB UCBAD|Khuất lấp · tiên phong · bất công · sự nghiệp dài · định kiến · cân bằng giới · bất lợi
Leo núi · bản 2|CTDOM TUFOA POA TWP ADR FOS AMIR|Đổi định nghĩa · cảm giác riêng · công chúng · ưu tiên sai · liên hệ đáng ngại · bền vững · thân thiết`),
};
