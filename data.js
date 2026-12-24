const CODES=[["Backquote",..."1234567890".split("").map(d=>"Digit"+d),"Minus","Equal"],[..."QWERTYUIOP".split("").map(c=>"Key"+c),"BracketLeft","BracketRight","Backslash"],[..."ASDFGHJKL".split("").map(c=>"Key"+c),"Semicolon","Quote"],[..."ZXCVBNM".split("").map(c=>"Key"+c),"Comma","Period","Slash"]];
const S=s=>s.split(" ");
const LAYOUT={en:[[S("` 1 2 3 4 5 6 7 8 9 0 - ="),S("q w e r t y u i o p [ ] \\"),S("a s d f g h j k l ; '"),S("z x c v b n m , . /")],[S("~ ! @ # $ % ^ & * ( ) _ +"),S("Q W E R T Y U I O P { } |"),S('A S D F G H J K L : "'),S("Z X C V B N M < > ?")]],
ar:[[S("ذ 1 2 3 4 5 6 7 8 9 0 - ="),S("ض ص ث ق ف غ ع ه خ ح ج د \\"),S("ش س ي ب ل ا ت ن م ك ط"),S("ئ ء ؤ ر لا ى ة و ز ظ")],[S("ّ ! @ # $ % ^ & * ) ( _ +"),S("َ ً ُ ٌ لإ إ ‘ ÷ × ؛ < > |"),S('ِ ٍ ] [ لأ أ ـ ، / : "'),S("~ ْ } { لآ آ ’ , . ؟")]]};
const WORDS={en:S("the and to of a in is it you that he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part work school house good great little world still hand old life tell small should answer keyboard practice"),
ar:S("في من على إلى عن مع هذا هذه كان قال أن لا ما هو هي كل بعد قبل عند حتى يوم بيت ولد باب قلم كتاب ماء شمس قمر نور علم عمل وقت خير صباح مساء مدرسة طالب معلم درس لغة عربية مدينة طريق سوق سيارة عائلة أب أم أخ أخت صديق كبير صغير جديد قديم جميل سريع قريب بعيد أول آخر الذي التي لكن ثم أو إذا ليس بين فوق تحت أمام خلف نحن أنا أنت شكرا مرحبا سلام إنسان حياة قلب عقل فكرة سؤال جواب رسالة هاتف حاسوب مكتب شركة مشروع اجتماع تقرير إدارة خدمة نجاح تدريب سرعة دقة")};
const SENT={en:[["The sun is warm today.","I like to read books.","We will meet at noon.","Please close the door."],["Could you send me the report before the meeting starts?","My family usually eats dinner together at seven o'clock.","Practice a little every day and your speed will grow."],["Thank you for your email; I have reviewed the proposal and will share my comments by Thursday afternoon.","If the delivery is delayed, please contact our customer service team so that we can arrange another date."]],
ar:[["الشمس مشرقة اليوم.","أنا أحب قراءة الكتب.","نلتقي عند الظهر.","أغلق الباب من فضلك."],["هل يمكنك إرسال التقرير قبل بدء الاجتماع؟","تتناول عائلتي العشاء معا في المساء.","تدرب قليلا كل يوم وسوف تزداد سرعتك."],["شكرا على رسالتكم، لقد راجعت العرض وسوف أرسل ملاحظاتي قبل مساء الخميس.","إذا تأخر وصول الطلب، نرجو التواصل مع خدمة العملاء حتى نحدد موعدا آخر."]]};
const PARA={en:["Good typing begins with a calm posture. Sit upright, keep your wrists level and rest your fingers on the home row. Look at the screen instead of your hands. Accuracy comes first, and speed follows with steady practice.","Clear professional writing saves time for everyone. State the purpose of your message in the first line, give the details that matter, and finish with the action you expect. Read it once before you send it."],
ar:["تبدأ الكتابة الجيدة بجلسة مريحة. اجلس مستقيما، واجعل معصميك في وضع مستو، وضع أصابعك على صف الارتكاز. انظر إلى الشاشة لا إلى يديك. الدقة أولا، ثم تأتي السرعة مع التدريب المستمر.","الكتابة المهنية الواضحة توفر الوقت على الجميع. اذكر هدف رسالتك في السطر الأول، ثم قدم التفاصيل المهمة، واختم بالإجراء المطلوب. راجع النص مرة قبل إرساله."]};
const rnd=a=>a[Math.random()*a.length|0],many=(n,f)=>Array.from({length:n},f).join(" ");
function keyChars(l,row,cols){return cols.map(c=>LAYOUT[l][0][row][c])}
// Add lessons here: [level name, lesson title, generator(length factor)]
function lessons(l){const out=[],add=(v,t,g)=>out.push({v,t,g});
const drill=(set,n)=>set.map(c=>(c+c+c)).join(" ")+" "+many(n,()=>rnd(set)+rnd(set)+rnd(set));
let known=[];
[[1,2,"Home row",[[3,6],[2,7],[1,8],[0,9],[4,5]]],[2,1,"Top row",[[3,6],[2,7],[1,8],[0,9],[4,5],[10,11]]],[3,3,"Bottom row",[[3,6],[2,7],[1,8],[0,9],[4,5]]]].forEach(([v,row,name,pairs])=>{
pairs.forEach(p=>{const s=keyChars(l,row,p);known.push(...s);const all=[...known],pool=WORDS[l].filter(w=>[...w].every(c=>all.join("").includes(c))&&s.some(c=>w.includes(c)));
add(name,s.join(" "),k=>drill(s,30*k)+" "+many(40*k,()=>{const g=[rnd(s),rnd(all),rnd(all)].sort(()=>Math.random()-.5).join("");return pool.length&&Math.random()<.35?rnd(pool):g}))});
add(name,"Review",k=>many(60*k,()=>many(1,()=>rnd(known)+rnd(known)+rnd(known))));
const pool=WORDS[l].filter(w=>[...w].every(c=>known.join("").includes(c)));
if(pool.length>3)add(name,"Words",k=>many(45*k,()=>rnd(pool)))});
const D="0123456789".split(""),E="٠١٢٣٤٥٦٧٨٩".split("");
add("Numbers","Digits 0–9",k=>drill(D,12*k));
add("Numbers","Combinations",k=>many(18*k,()=>""+(Math.random()*10000|0)));
add("Numbers",l=="ar"?"Arabic-Indic digits":"Dates and prices",k=>l=="ar"?many(18*k,()=>rnd(E)+rnd(E)+rnd(E)):many(8*k,()=>rnd(["12/05/2026","$45.90","3,500","75%","9:30"])));
const P=l=="ar"?[".","،","؛",":","؟","!"]:[".",",",";",":","?","!"];
add("Symbols","Punctuation",k=>many(18*k,()=>rnd(WORDS[l])+rnd(P)));
add("Symbols","Brackets",k=>many(14*k,()=>rnd(["(","[","{"])+rnd(D)+"x").replace(/([([{])(\d)x/g,(m,a,d)=>a+d+{"(":")","[":"]","{":"}"}[a]));
add("Symbols","Shift symbols",k=>drill(S("@ # $ % & * + = - _"),10*k));
[30,80,200].forEach((n,i)=>add("Common words",["Short","Medium","Full list"][i],k=>{const p=WORDS[l].filter(w=>i>1||w.length<=3+i*2).slice(0,n);return many(25*k,()=>rnd(p))}));
SENT[l].forEach((a,i)=>add("Sentences",["Simple","Medium","Long"][i],()=>a.join(" ")));
PARA[l].forEach((p,i)=>add("Advanced","Paragraph "+(i+1),()=>p));
add("Advanced","Final challenge",()=>PARA[l].join(" "));
return out}
