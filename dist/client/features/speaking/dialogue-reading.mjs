// Optional reading support is loaded with the practice screen, never sent to the AI.
const lines = `
@cafe
Nǐ xiǎng hē shénme?|Wǒ xiǎng hē kāfēi.|なにを のみますか。|コーヒーを おねがいします。
Yào rè de háishi bīng de?|Wǒ yào bīng de.|ホットですか、アイスですか。|アイスで おねがいします。
Zài zhèr hē háishi dàizǒu?|Wǒ zài zhèr hē.|てんないで おめしあがりですか。|はい、てんないで。
Nín zěnme fùkuǎn?|Kěyǐ shuākǎ ma?|おしはらいは どう なさいますか。|カードで はらえますか。
@meet
Xīngqīyī shàngwǔ néng jiànmiàn ma?|Bù hǎoyìsi, wǒ hái yǒu ge huì.|げつようびの ごぜんちゅうに あえますか。|すみません、べつの かいぎが あります。
Nà shénme shíhou fāngbiàn?|Gǎi dào xīngqī'èr kěyǐ ma?|いつが よろしいですか。|かようびに へんこう できますか。
Jǐ diǎn héshì?|Shàngwǔ shí diǎn zěnmeyàng?|なんじが いいですか。|ごぜん じゅうじは いかがですか。
Wǒmen zài wǎngshàng kāihuì ba?|Hǎo de, wǒ bǎ liànjiē fā gěi nǐ.|オンラインに しましょうか。|はい、リンクを おくります。
@hotel
Nín xūyào shénme bāngzhù?|Wǒ xiǎng bànlǐ rùzhù shǒuxù.|ごようけんは なんでしょうか。|チェックインを おねがいします。
Nín zhù jǐ wǎn?|Wǒ zhù liǎng ge wǎnshang.|なんぱく なさいますか。|にはく します。
Nín xiǎng zhù línjiē de fángjiān háishi cháo huāyuán de fángjiān?|Wǒ xiǎng zhù cháo huāyuán de ānjìng fángjiān.|とおりがわと にわがわの どちらが よろしいですか。|にわがわの しずかな へやが いいです。
Nín hái yǒu shénme xiǎng wèn de ma?|Zǎocān jǐ diǎn kāishǐ?|ほかに ごしつもんは ありますか。|ちょうしょくは なんじからですか。
@exchange
Qǐngwèn yǒu shénme wèntí?|Zhè shuāng xié duì wǒ lái shuō tài xiǎo le.|どう なさいましたか。|この くつは わたしには ちいさすぎます。
Nín shénme shíhou mǎi de?|Wǒ zuótiān zài zhèlǐ mǎi de.|いつ おかいあげに なりましたか。|きのう ここで かいました。
Nín xiǎng tuìkuǎn háishi huànhuò?|Wǒ kěyǐ shìshi dà yí hào de ma?|へんぴんですか、こうかんですか。|もう ひとつ おおきい サイズを ためしても いいですか。
Nín hái liúzhe xiǎopiào ma?|Yǒu, wǒ shǒujī lǐ yǒu diànzǐ xiǎopiào.|レシートは おもちですか。|はい、スマホに でんしレシートが あります。
@interview
Nǐ wèishénme duì zhège gǎngwèi gǎn xìngqù?|Wǒ xiǎng yùnyòng zài dàxué lǐ xuédào de zhīshi.|なぜ この しごとに きょうみを もちましたか。|だいがくで まなんだ ことを いかしたいからです。
Zuìjìn de xiàngmù zhōng nǐ fùzé shénme?|Wǒ fùzé cèshì wǎngzhàn bìng jìlù jiéguǒ.|さいきんの プロジェクトでは なにを たんとう しましたか。|ウェブサイトの テストと けっかの きろくを たんとう しました。
Yùdào yìwài wèntí shí nǐ shì zěnme chǔlǐ de?|Wǒ chákàn le rìzhì, hái qǐng tóngshì bāng wǒ fēnxī.|よそうがいの もんだいに どう たいおう しましたか。|ログを かくにんして、チームの なかまにも そうだん しました。
Nǐ yǒu shénme wèntí xiǎng wèn wǒmen ma?|Shíxíshēng zěnyàng cái néng dédào dǎoshī de fǎnkuì?|なにか しつもんは ありますか。|インターンは どのように しどうたんとうしゃから じょげんを うけられますか。
@proposal
Nǐ jiànyì kèfú tuánduì zuòchū shénme gǎibiàn?|Wǒ jiànyì shìxíng tánxìng gōngzuò shíjiān.|サポートチームに どんな かいぜんを ていあん しますか。|きんむじかんを じゅうなんに する せいどの しこうを ていあん します。
Zhèyàng zuò yǒu shénme hǎochu?|Gāofēng shíduàn wǒmen jiù néng chǔlǐ gèng duō qǐngqiú.|どんな こうかが きたい できますか。|こんざつじに より おおくの といあわせに たいおう できます。
Wǒmen yīnggāi kǎolǜ shénme fēngxiǎn?|Rúguǒ méiyǒu gòngxiǎng rìlì, yǒuxiē shíduàn kěnéng méi rén zhíbān.|どんな リスクが ありますか。|よていひょうを きょうゆう しないと、たんとうしゃが いない じかんたいが しょうじるかも しれません。
Nǐ huì zěnme héngliáng xiàoguǒ?|Yí ge yuè hòu, wǒ huì bǎ xiǎngyìng shíjiān hé shàng ge yuè de shùjù jìnxíng bǐjiào.|せいかを どう はかりますか。|いっかげつごに、おうとうじかんを ぜんげつの すうちと ひかく します。
`;
const guide = new Map(
  lines
    .trim()
    .slice(1)
    .split('\n@')
    .map((s) => {
      const [id, ...rows] = s.split('\n');
      return [id, rows.map((line) => line.split('|'))];
    }),
);
export function readingFor(locale, scene, step) {
  const row = guide.get(scene)?.[step];
  if (!row) return null;
  if (locale === 'zh-CN') return { name: 'Pinyin', ask: row[0], reply: row[1], lang: 'zh-Latn' };
  if (locale === 'ja-JP') return { name: 'kana', ask: row[2], reply: row[3], lang: 'ja' };
  return null;
}
