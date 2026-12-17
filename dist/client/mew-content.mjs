export const toeicBands = [
  {
    range: '0 → 200',
    focus: 'Câu đơn, số, giờ và thông tin cá nhân',
    links: [
      ['word/0', 'Từ trong ngữ cảnh'],
      ['skill/listening', 'Luyện nghe'],
    ],
  },
  {
    range: '200 → 400',
    focus: 'Thông báo, lịch hẹn và đoạn đọc ngắn',
    links: [
      ['plan', 'Mở chặng học'],
      ['exams/parts', 'Chọn Part'],
    ],
  },
  {
    range: '400 → 600',
    focus: 'Nối dữ kiện giữa câu hỏi và nội dung bài',
    links: [
      ['dictation', 'Chép chính tả'],
      ['exams', 'Luyện đề'],
    ],
  },
  {
    range: '600 → 800',
    focus: 'Diễn đạt tương đương, suy luận và kiểm soát thời gian',
    links: [
      ['exams', 'Làm đề và ôn lỗi'],
      ['skill/reading', 'Luyện đọc'],
    ],
    extension: true,
  },
  {
    range: '800 → 990',
    focus: 'Đọc nhiều văn bản, bẫy ngữ nghĩa và tự kiểm bằng đề chưa gặp',
    links: [['exams', 'Ôn các Part yếu']],
    extension: true,
  },
];
export const tracks = {
  aptis: {
    title: 'Aptis ESOL General',
    language: 'Tiếng Anh',
    color: 'mint',
    intro: 'Từ A1 đến C1, tập trung B1–B2 qua Nghe, Đọc, Nói, Viết và Ngữ pháp – Từ vựng.',
    source: 'https://www.britishcouncil.org/exam/english/aptis/prepare-general',
    levels: [
      { id: 'a1', name: 'A1', goal: 'Giới thiệu bản thân.' },
      { id: 'a2', name: 'A2', goal: 'Hẹn gặp và trao đổi thông tin.' },
      {
        id: 'b1',
        name: 'B1',
        goal: 'Trình bày hoạt động quen thuộc và giải thích lý do đơn giản.',
      },
      {
        id: 'b2',
        name: 'B2',
        goal: 'So sánh lựa chọn, nêu điều kiện và điều chỉnh cách viết theo người đọc.',
      },
      {
        id: 'c1',
        name: 'C1',
        goal: 'Suy luận hàm ý, phân tích bằng chứng, trình bày quan điểm có điều kiện.',
      },
    ],
  },
  hsk: {
    title: 'HSK',
    language: 'Tiếng Trung',
    color: 'amber',
    intro:
      'Đi từ âm, chữ và câu ngắn đến đọc hiểu và diễn đạt dài hơn. Các mốc là lộ trình gợi ý, không phải cam kết nội dung đề.',
    source: 'https://www.chinesetest.cn/',
    levels: [
      { id: '1', name: 'HSK 1', goal: 'Chào hỏi, số, lịch và các câu ngắn về bản thân.' },
      { id: '2', name: 'HSK 2', goal: 'Lịch hẹn, phương hướng và thông tin thường ngày.' },
      { id: '3', name: 'HSK 3', goal: 'Kể lại trải nghiệm và nêu ý chính trong đoạn.' },
      { id: '4', name: 'HSK 4', goal: 'Đọc đoạn dài hơn và giải thích ý kiến.' },
      { id: '5', name: 'HSK 5', goal: 'Tóm tắt và đối chiếu thông tin trong bài đọc.' },
      { id: '6', name: 'HSK 6', goal: 'Suy luận từ văn bản dài và diễn đạt mạch lạc.' },
      {
        id: '7-9',
        name: 'HSK 7–9',
        goal: 'Đọc và diễn đạt chuyên sâu trong các ngữ cảnh phức tạp.',
      },
    ],
  },
  jlpt: {
    title: 'JLPT',
    language: 'Tiếng Nhật',
    color: 'lavender',
    intro:
      'Lộ trình N5 đến N1 theo từ vựng, ngữ pháp, đọc và nghe. Bài tập viết câu ở đây phục vụ ghi nhớ, không phải phần thi JLPT.',
    source: 'https://www.jlpt.jp/e/about/levelsummary.html',
    levels: [
      { id: 'n5', name: 'N5', goal: 'Kana, câu chào, trợ từ cơ bản và biển thông báo đơn giản.' },
      { id: 'n4', name: 'N4', goal: 'Nghe hội thoại chậm và đọc văn bản về sinh hoạt.' },
      {
        id: 'n3',
        name: 'N3',
        goal: 'Nắm ý chính trong tình huống thường ngày với tốc độ tự nhiên hơn.',
      },
      { id: 'n2', name: 'N2', goal: 'Đọc bài viết đa chủ đề và theo dõi lập luận.' },
      { id: 'n1', name: 'N1', goal: 'Đọc văn bản trừu tượng và suy luận hàm ý.' },
    ],
  },
};
// Original practice, not exam keys. IDs remain stable across updates.
export const units = {
  'aptis/b1': {
    title: 'Một buổi sinh hoạt câu lạc bộ',
    lang: 'en-GB',
    listening: {
      text: 'Hi, this is Lina from the photography club. Our walk will start at ten on Saturday, not nine. Meet us at the library entrance and bring a bottle of water.',
      q: 'Buổi đi bộ bắt đầu lúc nào?',
      options: ['9 giờ thứ Bảy', '10 giờ thứ Bảy', '10 giờ Chủ nhật'],
      answer: 1,
      why: '“At ten on Saturday, not nine”: giờ mới là 10 giờ thứ Bảy.',
    },
    reading: {
      text: 'Saturday’s photography walk is open to new members. If it rains, we will meet inside the library and look at examples together. Please tell Lina before Friday if you need to borrow a camera.',
      q: 'Người chưa có máy ảnh cần làm gì?',
      options: ['Báo Lina trước thứ Sáu', 'Đến sớm một giờ', 'Hủy nếu trời mưa'],
      answer: 0,
      why: '“Tell Lina before Friday if you need to borrow a camera” chỉ rõ người và hạn báo.',
    },
    core: {
      text: 'If it rains, we ___ inside the library.',
      q: 'Chọn cụm từ đúng.',
      options: ['will meet', 'meeting', 'met'],
      answer: 0,
      why: 'Điều kiện có thể xảy ra: if + hiện tại đơn, mệnh đề chính dùng will + động từ.',
    },
    speaking:
      'Trong khoảng 30 giây, nói vì sao bạn muốn tham gia, bạn sẽ mang gì và hỏi một câu về buổi sinh hoạt.',
    writing:
      'Viết 40–60 từ cho Lina: xác nhận sẽ tham gia, nhờ mượn máy ảnh và nói khi nào bạn có thể đến.',
  },
  'aptis/b2': {
    title: 'Chọn kế hoạch cho một hội thảo',
    lang: 'en-GB',
    listening: {
      text: 'We can stream the workshop, but the pilot showed that online participants rarely asked questions. I would keep it in person unless we can assign someone specifically to manage the online discussion.',
      q: 'Điều kiện nào làm người nói cân nhắc phát trực tuyến?',
      options: [
        'Có người phụ trách thảo luận online',
        'Tổ chức vào buổi tối',
        'Tăng số câu hỏi tự động',
      ],
      answer: 0,
      why: '“Unless” nêu ngoại lệ: họ đổi phương án nếu bố trí được người phụ trách.',
    },
    reading: {
      text: 'The room holds only twenty people, but the hands-on feedback was the most valued part of the last workshop. The committee proposes two shorter sessions rather than a single lecture. This would maintain the practical element while allowing more people to attend.',
      q: 'Vì sao ban tổ chức chọn hai buổi ngắn?',
      options: [
        'Để bỏ phần thực hành',
        'Để giảm phí theo giờ',
        'Để thêm người mà vẫn giữ phần thực hành',
      ],
      answer: 2,
      why: '“Maintain the practical element while allowing more people to attend” nêu cả hai mục tiêu.',
    },
    core: {
      text: '___ the limited capacity, the workshop received excellent feedback.',
      q: 'Chọn từ nối đúng.',
      options: ['Although', 'Despite', 'Because'],
      answer: 1,
      why: 'Despite đứng trước cụm danh từ; although đứng trước một mệnh đề.',
    },
    speaking:
      'So sánh một buổi trực tiếp và một buổi trực tuyến. Chọn phương án và nêu một điều kiện khiến bạn đổi ý.',
    writing:
      'Viết 80–110 từ cho ban tổ chức: đề xuất phương án, nêu lợi ích, một hạn chế và một cách giảm hạn chế.',
  },
  'hsk/1': {
    title: 'Hẹn bạn ở thư viện',
    lang: 'zh-CN',
    words: [
      ['图书馆', 'túshūguǎn', 'thư viện'],
      ['明天', 'míngtiān', 'ngày mai'],
      ['上午', 'shàngwǔ', 'buổi sáng'],
      ['九点', 'jiǔ diǎn', 'chín giờ'],
    ],
    listening: {
      text: '我们明天上午九点在图书馆见。',
      q: 'Hai người gặp nhau khi nào?',
      options: ['Chín giờ sáng ngày mai', 'Chín giờ tối nay', 'Mười giờ sáng ngày mai'],
      answer: 0,
      why: '明天 là ngày mai, 上午 là sáng, 九点 là chín giờ.',
    },
    reading: {
      text: '我今天不去学校。我去图书馆。',
      q: 'Người nói đi đâu hôm nay?',
      options: ['Trường', 'Thư viện', 'Nhà'],
      answer: 1,
      why: '我去图书馆 nghĩa là “tôi đi thư viện”.',
    },
    writing: 'Đổi “chín giờ” thành “mười giờ” trong câu 我们明天上午九点在图书馆见。',
  },
  'jlpt/n5': {
    title: 'Gặp nhau ở nhà ga',
    lang: 'ja-JP',
    words: [
      ['駅', 'えき', 'nhà ga'],
      ['あした', 'ashita', 'ngày mai'],
      ['午前', 'ごぜん', 'buổi sáng'],
      ['十時', 'じゅうじ', 'mười giờ'],
    ],
    listening: {
      text: 'あした、午前十時に駅で会います。',
      q: 'Hai người gặp nhau lúc mấy giờ?',
      options: ['8 giờ sáng', '10 giờ sáng', '10 giờ tối'],
      answer: 1,
      why: '午前十時 là 10 giờ sáng.',
    },
    reading: {
      text: '月曜日は図書館へ行きます。火曜日は学校へ行きます。',
      q: 'Thứ Hai người nói đi đâu?',
      options: ['Trường', 'Ga', 'Thư viện'],
      answer: 2,
      why: '月曜日 là thứ Hai, 図書館 là thư viện.',
    },
    writing: 'Đổi nơi gặp trong câu 駅で会います thành thư viện (図書館).',
  },
};
