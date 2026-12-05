import { state } from './store.ts';

type Dict = Record<string, [ar: string, en: string]>;
const D: Dict = {
  title: ['الجزري', 'Al-Jazari'],
  subtitle: ['آلات الماء والوقت', 'Machines of Water and Time'],
  fullName: ['بديع الزمان أبو العزّ إسماعيل بن الرزّاز الجزري', 'Badīʿ al-Zamān Abū l-ʿIzz Ismāʿīl ibn al-Razzāz al-Jazarī'],
  bookLine: ['من كتابه «الجامع بين العلم والعمل النافع في صناعة الحيل»، سنة ٦٠٢ للهجرة', 'From his book of fifty ingenious devices, completed 602 AH / 1206 CE'],
  epigraph: ['وكلُّ علمٍ صناعيٍّ لا يتحقّق بالعمل فهو متردّدٌ بين الصحّة والخلل', '“Any technical science that is not verified by practice hovers between soundness and error.”'],
  m1: ['الزورق الصافر', 'The Whistling Boat'],
  m1sub: ['النوع السادس، الشكل الخامس', 'Category VI, device 5'],
  m2: ['الكفّة وجارية الشراب', 'The Tipping Bucket'],
  m2sub: ['النوع الأول والثاني', 'Categories I and II'],
  m3: ['فنكان الفيل', 'The Elephant Clock'],
  m3sub: ['النوع الأول، الشكل الرابع', 'Category I, device 4'],
  soon: ['صفحة لم تُكتب بعد', 'A page not yet written'],
  library: ['خزانة الكتاب', 'The Library'],
  settings: ['الإعدادات', 'Settings'],
  back: ['رجوع', 'Back'],
  'l1.1': ['انظر', 'Watch'],
  'l1.2': ['المِثقَب', 'The Reamer'],
  'l1.3': ['الحوض', 'The Tub'],
  'c1.1': ['أنزِل الزورق على الماء وراقب: يدخل الماء من ثقبٍ في قاعه حتى يغوص.', 'Set the boat on the water and watch: water enters through a hole in its floor until it founders.'],
  'c1.2': ['وسِّع الثقب حتى يغوص الزورق عند تمام ساعةٍ مستوية.', 'Widen the hole until the boat founders at exactly one equal hour.'],
  'c1.3': ['الملّاح لا يصفّر! اضبط عمق الماء حتى يغوص إلى كتفيه فقط.', 'The sailor is silent! Set the water depth so that he sinks only to his shoulders.'],
  'g1.1': ['اسمع صفير الملّاح', 'Hear the sailor whistle'],
  'g1.2': ['الغوص عند ٦٠ دقيقة (± دقيقة)', 'Founder at 60 minutes (± 1)'],
  'g1.3': ['صفيرٌ لا يقلّ عن ٥ ثوانٍ', 'A whistle of at least 5 seconds'],
  launch: ['أنزِل الزورق', 'Launch'],
  again: ['أعِد', 'Reset'],
  skip: ['إلى الحدث التالي', 'To next event'],
  reamer: ['المِثقَب (قطر الثقب)', 'Reamer (hole diameter)'],
  newOnyx: ['جزعة جديدة', 'New onyx'],
  reamHint: ['التوسيع لا رجعة فيه: إن جاوزتَ الحدَّ فخُذ جزعةً جديدة.', 'Reaming cannot be undone: if you overshoot, take a new onyx.'],
  depth: ['عمق الماء في الحوض', 'Water depth in the tub'],
  mm: ['مم', 'mm'],
  cm: ['سم', 'cm'],
  min: ['د', 'min'],
  time: ['الوقت', 'Time'],
  inside: ['الماء في الزورق', 'Water in the boat'],
  notebook: ['الدفتر', 'Notebook'],
  nbEmpty: ['لا تجارب بعد. كلُّ تجربةٍ تُكتب هنا.', 'No runs yet. Every run is written here.'],
  nbHole: ['الثقب', 'Hole'],
  nbDepth: ['العمق', 'Depth'],
  nbFounder: ['غاص عند', 'Foundered at'],
  nbWhistle: ['الصفير', 'Whistle'],
  nbPlot: ['وقت الغوص بحسب قطر الثقب', 'Time to founder against hole diameter'],
  target: ['الهدف', 'Target'],
  rFounder: ['غاص الزورق عند {t}.', 'The boat foundered at {t}.'],
  rEarly: ['غاص عند {t}: قبل الموعد بـ{d}.', 'Foundered at {t}: {d} early.'],
  rLate: ['غاص عند {t}: بعد الموعد بـ{d}.', 'Foundered at {t}: {d} late.'],
  rOnTime: ['غاص عند {t}. تمامُ الساعة.', 'Foundered at {t}. The hour, exactly.'],
  rFlooded: ['غمر الماءُ رأسَ الملّاح فدخل الصفّارةَ وأسكتها.', 'The water covered the sailor’s head, entered the whistle and silenced it.'],
  rShort: ['صفّر {s} ثوانٍ فقط: لم يبلغ الماءُ كتفيه، فبقي هواءٌ محبوسًا تحت ثوبه.', 'Only {s} s of whistle: the water did not reach his shoulders, so air stayed trapped under his tunic.'],
  rWhistle: ['صفّر {s} ثوانٍ: صفيرٌ يوقظ النائم.', 'He whistled for {s} s: enough to wake a sleeper.'],
  rHeard: ['غاص الزورق بعد {t} وصفّر الملّاح. هكذا يصير الثقبُ وقتًا.', 'The boat foundered after {t} and the sailor whistled. This is how a hole becomes time.'],
  next: ['التالي', 'Next'],
  done: ['تمّ', 'Done'],
  quoteSrcMs: ['من مخطوطة برلين (مكتبة الدولة، Ms. or. fol. 3306)، الورقة ١٣٣ وجه. قرأناها من صورة المخطوطة.', 'Berlin, Staatsbibliothek, Ms. or. fol. 3306, f. 133r. Read by us from the manuscript image.'],
  quoteSrcEd: ['قراءة التحقيق (أحمد يوسف الحسن، ١٩٧٩، ص ٥٠٢)؛ لم نطابقها بعدُ على مخطوطة.', 'Edition reading (al-Hassan 1979, p. 502); not yet checked by us against a manuscript.'],
  q8b: ['فيصفر صفيرًا يستيقظ به نائمٌ خفَّ نومُه', '“…and it whistles a whistle that wakes a light sleeper.”'],
  q8: ['وفي العمل بالطرجهار كُلفةٌ لمواظبة النظر إليه عند امتلائه، ومتى غفل الراصدُ عنه ربّما غاص ولا يُحَسُّ به', '“Working with a sinking bowl is a burden: it must be watched constantly as it fills, and if the watcher’s attention slips it may sink unnoticed.”'],
  jazariSays: ['قال الجزري', 'Al-Jazari writes'],
  legendA: ['الزورق', 'the boat'],
  legendB: ['الجزعة المثقوبة', 'the pierced onyx'],
  legendJ: ['الملّاح', 'the sailor'],
  legendD: ['الصفّارة', 'the whistle'],
  lang: ['اللغة', 'Language'],
  digits: ['الأرقام', 'Digits'],
  tdir: ['اتجاه الخط الزمني', 'Timeline direction'],
  auto: ['تلقائي', 'Automatic'],
  rtl: ['من اليمين', 'Right to left'],
  ltr: ['من اليسار', 'Left to right'],
  sound: ['الصوت', 'Sound'],
  on: ['يعمل', 'On'],
  off: ['متوقف', 'Off'],
  textSize: ['حجم الخط', 'Text size'],
  quality: ['جودة الرسم', 'Drawing quality'],
  high: ['عالية', 'High'],
  low: ['خفيفة', 'Light'],
  locked: ['أتمّ المرحلة السابقة أولًا', 'Finish the previous level first'],
  privacy: ['لا حسابات ولا إعلانات ولا تتبّع. كلّ شيءٍ يبقى على جهازك ويعمل بلا اتصال.', 'No accounts, no ads, no tracking. Everything stays on your device and works offline.'],
  dArab: ['٠١٢٣', '٠١٢٣'],
  dLatn: ['0123', '0123'],
  small: ['صغير', 'Small'],
  normal: ['عادي', 'Normal'],
  large: ['كبير', 'Large'],
  erase: ['امحُ التقدّم', 'Erase progress'],
  eraseAsk: ['أتمحو كل التقدّم والدفتر؟', 'Erase all progress and notebook entries?'],
  libH1: ['ما في الكتاب', 'What the book says'],
  libP1: ['في النوع السادس من الكتاب آلةٌ صغيرة يُعرف بها مضيّ ساعةٍ مستوية: زورقٌ في قاعه جزعةٌ مثقوبة، يوضع على وجه الماء فيدخله الماء شيئًا فشيئًا حتى يغوص عند تمام الساعة. وفيه ملّاحٌ أجوف في رأسه صفّارة: إذا غاص الزورق ارتفع الماء في جوفه فطرد الهواء من الصفّارة فصفّر. وهو بذلك طرجهارٌ يُنبّه صاحبه ولا يحتاج إلى من يرقبه.', 'In the sixth category of the book is a small device for knowing that one equal hour has passed: a boat with a pierced onyx in its floor is set on water, which enters little by little until the boat founders on the hour. A hollow sailor with a whistle in his head stands in it: when the boat goes down, water rises inside him and drives the air out through the whistle. It is a sinking-bowl timer that calls its owner instead of needing a watcher.'],
  libH2: ['ما قدّرناه نحن', 'What we reconstructed'],
  libP2: ['طول الزورق مأخوذ من النص (شبرٌ ونصف، نحو ٣٧٫٥ سم). أمّا عرضه وارتفاع جنبه ووزنه وقياسات الملّاح وعمق الحوض فتقديرٌ منّا، اخترناه بحيث يوافق ثقبٌ قطره نحو ملّيمتر واحد ساعةً واحدة. وأقطار المثاقب من حسابنا لا من الكتاب.', 'The length of the boat is from the text (a span and a half, about 37.5 cm). Its width, the height of its side, its weight, the sailor’s measurements and the depth of the tub are our own estimates, chosen so that a hole of about one millimetre gives one hour. The reamer sizes are our calculation, not the book’s.'],
  libH3: ['كيف يعمل', 'How it works'],
  libP3: ['الزورق الطافي يزيح من الماء ما يساوي وزنه، فيبقى الماء خارجه أعلى من الماء داخله بمقدارٍ ثابت مهما امتلأ. لذلك يدخل الماء من الثقب بمعدّلٍ يكاد يكون ثابتًا، ويصير زمن الغوص متناسبًا تقريبًا مع عكس مربّع قطر الثقب: ضاعِف القطر يقصر الزمن إلى نحو الربع.', 'A floating boat displaces its own weight of water, so the water outside stays higher than the water inside by a fixed amount however full it gets. Water therefore enters through the hole at a nearly steady rate, and the time to founder goes roughly as one over the square of the hole’s diameter: double the diameter and the time falls to about a quarter.'],
  libMs: ['المخطوطة التي قرأنا منها: برلين، مكتبة الدولة، Ms. or. fol. 3306، الورقة ١٣٣و (ملك عام). وقد قُطع رسم الزورق من هذه الورقة.', 'Manuscript we read from: Berlin, Staatsbibliothek, Ms. or. fol. 3306, f. 133r (public domain). The drawing of the boat has been cut out of this leaf.'],
  secs: ['ث', 's'],
  ml: ['مل', 'mL'],
  g: ['غ', 'g'],
  'l2.1': ['قطرةٌ أخرى', 'One More Drop'],
  'l2.2': ['ثُمن ساعة', 'An Eighth of an Hour'],
  'l2.3': ['الكُلّاب', 'The Hook'],
  'c2.1': ['الكفّة تمتلئ ساكنةً ثم تنقلب دفعةً واحدة. انقل محورها حتى تنقلب عند مئة درهم (٣٠٠ مل).', 'The bucket fills in stillness, then tips all at once. Move its axle until it tips at one hundred dirhams (300 mL).'],
  'c2.2': ['اختر ثقب الجزعة حتى تنقلب الكفّة بعد ثُمن ساعة، ثم راقب الانقلاب الثاني.', 'Choose the drip hole so that the bucket tips after an eighth of an hour; then watch the second tip.'],
  'c2.3': ['الكُلّاب يمسك الجارية حتى يثقل القدح. اختر الثقل الذي يطلقها والقدح ممتلئ.', 'A hook holds the servant until the glass is heavy. Choose the counterweight that lets her go with a full glass.'],
  'g2.1': ['الانقلاب عند ٣٠٠ مل (± ١٥)', 'Tip at 300 mL (± 15)'],
  'g2.2': ['الانقلاب الأول عند ٧:٣٠ (± ١٠ ث)', 'First tip at 7:30 (± 10 s)'],
  'g2.3': ['تخرج وفي القدح ٢٨٠ مل على الأقل', 'She comes out with at least 280 mL in the glass'],
  openTap: ['افتح الجزعة', 'Open the tap'],
  axle: ['موضع المحور من ظهر الكفّة', 'Axle position from the rear wall'],
  dripHole: ['ثقب الجزعة', 'Drip hole'],
  counter: ['ثقل الذراع', 'Counterweight on the arm'],
  inBucket: ['في الكفّة', 'In the bucket'],
  inGlass: ['في القدح', 'In the glass'],
  tankLevel: ['عمق الخزانة', 'Tank depth'],
  legTank: ['الخزانة وجزعتها', 'the tank and its onyx'],
  legKaffa: ['الكفّة', 'the tipping bucket'],
  legTrough: ['الحوض والأنبوب', 'the trough and pipe'],
  legServant: ['الجارية والقدح', 'the servant and glass'],
  legHook: ['الكُلّاب', 'the hook'],
  nbAxle: ['المحور', 'Axle'],
  nbTip: ['انقلبت عند', 'Tipped at'],
  nbFirst: ['الأول', 'First'],
  nbGap: ['الفاصل الثاني', 'Second gap'],
  nbCounter: ['الثقل', 'Weight'],
  nbGlass: ['في القدح', 'In glass'],
  nbSpilt: ['أُريق', 'Spilt'],
  nbPlot2: ['زمن الانقلاب الأول (دقائق) مقابل قطر الثقب', 'Time of the first tip (minutes) against hole diameter'],
  rTipOk: ['انقلبت الكفّة عند {v} مل: مئة درهمٍ تمامًا.', 'The bucket tipped at {v} mL: one hundred dirhams.'],
  rTipSmall: ['انقلبت الكفّة عند {v} مل: أقلّ من المطلوب. أبعِد المحور عن ظهرها.', 'The bucket tipped at {v} mL: too little. Move the axle away from the rear wall.'],
  rTipBig: ['انقلبت الكفّة عند {v} مل: أكثر من المطلوب. قرِّب المحور من ظهرها.', 'The bucket tipped at {v} mL: too much. Move the axle towards the rear wall.'],
  rBrim: ['امتلأت الكفّة حتى فاضت من شفتها ولم تنقلب: المحور أبعد ممّا يحتمله الماء.', 'The bucket filled to the brim and ran over its lip without tipping: the axle is too far forward for the water to outweigh the tail.'],
  rT1Ok: ['انقلبت عند {t}: ثُمن ساعة.', 'It tipped at {t}: an eighth of an hour.'],
  rT1Wait: ['انقلبت عند {t}: ثُمن ساعة. والآن انتظر الانقلاب الثاني (⏭).', 'It tipped at {t}: an eighth of an hour. Now wait for the second tip (⏭).'],
  rT1Early: ['انقلبت عند {t}: قبل الموعد بـ{d}.', 'It tipped at {t}: {d} early.'],
  rT1Late: ['انقلبت عند {t}: بعد الموعد بـ{d}.', 'It tipped at {t}: {d} late.'],
  rSecond: ['لكنّ الانقلاب الثاني تأخّر {d} عن الأول: نزل الماء في الخزانة فضعف دفعه في الجزعة. ليست كل الأثمان سواء.', 'But the second charge took {d} longer than the first: the tank’s level has fallen, and with it the push behind the drip. Not every eighth is equal.'],
  rServed: ['خرجت الجارية وفي قدحها {v} مل، وفتحت البابين.', 'The servant came out with {v} mL in her glass and pushed the doors open.'],
  rLeftEarly: ['انطلقت والقدح فيه {v} مل فقط، وأُريق الباقي ({s} مل) على الأرض. الثقل أخفّ ممّا ينبغي.', 'She left with only {v} mL in the glass; the rest ({s} mL) ran onto the floor. The counterweight is too light.'],
  rGoneEmpty: ['انطلقت فورًا بقدحٍ فارغ: الثقل لا يكفي حتى لإمساك القدح الفارغ.', 'She left at once with an empty glass: the counterweight cannot even hold the empty glass back.'],
  rNeverLeft: ['امتلأ القدح وفاض ولم تتحرّك: الثقل أثقل من قدحٍ ممتلئ.', 'The glass filled and ran over and she never moved: the counterweight outweighs a full glass.'],
  q1: ['وحيث وقع لي عمل هذه الكفّة ولم أعلم أنّني سُبقتُ إليها، استعنتُ بها على أعمالٍ كثيرةٍ نافعةٍ في هذه الصناعة', '“Since it fell to me to make this bucket (and I do not know that anyone was before me in it), I have put it to use in many useful works in this craft.”'],
  quoteSrcMs24: ['برلين، مكتبة الدولة، Ms. or. fol. 3306، الورقة ٢٤ظ، بقراءتنا من صورة المخطوطة. وفي مخطوطة أكسفورد «استغنيتُ» بدل «استعنتُ».', 'Berlin, Staatsbibliothek, Ms. or. fol. 3306, f. 24v, read by us from the manuscript image. The Oxford manuscript reads “I could dispense with” where this one reads “I made use of it”.'],
  lib2P1: ['الكفّة وعاءٌ كنصف زورق على محورٍ ليس في وسطه. يقطر فيها الماء فتبقى ساكنة، حتى إذا زادت قطرةً انقلبت فأفرغت ما فيها ثم عادت. يذكرها الجزري في النوع الأول ويستعملها في آلاتٍ كثيرة. وفي النوع الثاني يسقي بها جاريةً تخرج من خزانةٍ كلَّ ثُمن ساعة وفي يدها قدح: يمسكها كُلّابٌ حتى يثقل القدح بمئة درهمٍ من الشراب، فتنحدر على مجراها وتدفع البابين بيدها الأخرى.', 'The kaffa is a vessel like half a boat on an axle that is not at its middle. Water drips into it and it stays still, until one more drop makes it tip, empty itself and fall back. Al-Jazari describes it in the first category and uses it in many machines. In the second category it serves a figure who comes out of a cupboard every eighth of an hour with a glass in her hand: a hook holds her until the glass is heavy with a hundred dirhams of wine; then she rolls down her channel and pushes the doors open with her other hand.'],
  lib2P2: ['النص يذكر مقدار الشراب (مئة درهم، نحو ٣٠٠ مل) والمدّة (ثُمن ساعة). أمّا قياسات الكفّة ووزنها وموضع محورها، وقياسات الخزانة والحوض والأنبوب، وأثقال الذراع وميل المجرى، فكلّها تقديرٌ منّا. ورسمُ الجارية والخزانة من عندنا.', 'The text gives the charge (a hundred dirhams, about 300 mL) and the interval (an eighth of an hour). The measures and weight of the bucket and the place of its axle, the tank, trough and pipe, the weights on the arm and the slope of the channel are all our own estimates. The drawing of the servant and cupboard is ours.'],
  lib2P3: ['الماء في الكفّة يتقدّم مركزُ ثقله نحو شفتها كلما ارتفع. فإذا جاوز ثقلُه أمام المحور ثقلَ ذيلها خلفه مالت، وإذا مالت جرى الماء إلى الأمام فزادها ميلًا: لذلك تنقلب دفعةً لا رويدًا. والقطر من خزانةٍ ينقص ماؤها يبطؤ شيئًا فشيئًا، فتطول المدّة بين انقلابٍ وآخر.', 'As the water rises in the bucket its centre of weight moves towards the lip. When its weight ahead of the axle exceeds the tail’s weight behind, the bucket leans; and as it leans the water runs forward and leans it more: so it tips all at once, not gradually. A drip from a tank whose level is falling slows little by little, so the time between one tip and the next grows.'],
  lib2Ms: ['المخطوطة التي قرأنا منها: برلين، مكتبة الدولة، Ms. or. fol. 3306، الورقتان ٢٤ظ و٢٥و (ملك عام).', 'Manuscript we read from: Berlin, Staatsbibliothek, Ms. or. fol. 3306, ff. 24v and 25r (public domain).'],
  stuck: ['الثقب جافّ وضيّق: لا يدخل الماء.', 'The hole is dry and narrow: no water enters.'],
};
export function t(key: string, vars?: Record<string, string>): string {
  const e = D[key];
  let s = e ? e[state.lang === 'ar' ? 0 : 1] : key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
const ARAB = '٠١٢٣٤٥٦٧٨٩';
/** every number shown goes through here, so one setting governs all digits */
export function digits(s: string): string {
  if (state.lang !== 'ar' || state.digits !== 'arab') return s;
  return s.replace(/[0-9]/g, (c) => ARAB[+c]).replace(/\./g, '٫');
}
export function num(n: number, frac = 0): string {
  return digits(n.toFixed(frac));
}
/** seconds -> m:ss (or h:mm:ss beyond 100 minutes) */
export function clock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60), r = s % 60;
  return digits(`${m}:${r < 10 ? '0' : ''}${r}`);
}
/** a duration in words: "4 min 12 s" */
export function span(sec: number): string {
  const s = Math.round(Math.abs(sec));
  const m = Math.floor(s / 60), r = s % 60;
  if (state.lang === 'ar') {
    const parts: string[] = [];
    if (m) parts.push(digits(String(m)) + ' د');
    if (r || !m) parts.push(digits(String(r)) + ' ث');
    return parts.join(' و');
  }
  return (m ? m + ' min ' : '') + (r || !m ? r + ' s' : '');
}
