const $=s=>document.querySelector(s),app=$("#app");
const blank=()=>({lang:"en",set:{theme:"light",acc:90,comp:100,wpm:0,font:30,hands:true},p:{en:{done:{},cur:0,keys:{}},ar:{done:{},cur:0,keys:{}}},hist:[]});
let st=blank(),db,ses=null,shift=false;
const open=()=>new Promise(r=>{const q=indexedDB.open("mostafa",1);q.onupgradeneeded=()=>q.result.createObjectStore("s");q.onsuccess=()=>{db=q.result;const g=db.transaction("s").objectStore("s").get("st");g.onsuccess=()=>{if(g.result)st=g.result;r()};g.onerror=r};q.onerror=r});
const save=()=>db&&db.transaction("s","readwrite").objectStore("s").put(st,"st");
const P=()=>st.p[st.lang],L=()=>lessons(st.lang);
const weak=()=>Object.entries(P().keys).filter(([c,k])=>k.w>=1).sort((a,b)=>b[1].w-a[1].w).slice(0,8);
const btn=(t,a,on,dis)=>`<button class="${on?"on":""}" data-a="${a}" ${dis?"disabled":""}>${t}</button>`;
let view="home";
function go(v){if(ses)record(false);ses=null;view=v;document.documentElement.dataset.theme=st.set.theme;document.documentElement.style.setProperty("--fs",st.set.font+"px");
$("#nav").innerHTML=[["home","Home"],["lang","Language"],["levels","Lessons"],["words","Common words"],["test","Speed test"],["stats","Statistics"],["weak","Weak keys"],["settings","Settings"]].map(([i,t])=>btn(t,"go:"+i,i==v)).join("");V[v]()}
const sum=a=>a.reduce((s,x)=>s+x,0),mine=()=>st.hist.filter(h=>h.lang==st.lang);
function chart(title,a){const m=Math.max(1,...a),pts=a.map((v,i)=>`${a.length<2?150:i*300/(a.length-1)},${95-v/m*85}`);return `<div class="card">${title} (max ${Math.round(m)})<svg viewBox="-5 0 310 100" preserveAspectRatio="none"><polyline fill="none" stroke="#12867f" stroke-width="2" points="${pts.join(" ")}"/>${pts.map(p=>`<circle r="2" fill="#d98a0b" cx="${p.split(",")[0]}" cy="${p.split(",")[1]}"/>`).join("")}</svg></div>`}
const V={
train(){},
words(){app.innerHTML=`<h1>Common words</h1><p>Open at any time, in the current course language.</p><div class="grid">${GROUPS.map((g,i)=>btn(`${g[0]}<br><small>${pick(i).length} words</small>`,"words:"+i)).join("")}</div>`},
home(){const n=L().length,d=Object.keys(P().done).length,today=mine().filter(h=>new Date(h.t).toDateString()==new Date().toDateString());
app.innerHTML=`<h1>${st.lang=="ar"?"Arabic course":"English course"}</h1><progress max="${n}" value="${d}"></progress><p>${d} of ${n} lessons passed. Today: ${(sum(today.map(h=>h.sec))/60).toFixed(1)} minutes.</p><div class="row">${btn("Continue lesson","les:"+P().cur,true)}${btn("Speed test","go:test")}${btn("Weak keys","go:weak")}</div>`},
lang(){app.innerHTML=`<h1>Choose a course</h1><div class="row">${btn("English (QWERTY)","lang:en",st.lang=="en")}${btn("العربية (Arabic 101)","lang:ar",st.lang=="ar")}</div><p>Each course keeps its own progress.</p>`},
levels(){let h="",last="";L().forEach((l,i)=>{if(l.v!=last){last=l.v;h+=`</div><h2>${l.v}</h2><div class="grid">`}const d=P().done[i],lock=i>0&&!P().done[i-1];h+=btn(`<bdi>${l.t}</bdi><br><small>${d?"Passed, "+d.wpm+" WPM":lock?"Locked":"Ready"}</small>`,"les:"+i,0,lock)});app.innerHTML="<div>"+h+"</div>"},
test(){app.innerHTML=`<h1>Speed test</h1><div class="row">${[1,3,5].map(m=>btn(m+" min","test:"+m,1)).join("")}</div>`},
weak(){const w=weak();app.innerHTML=`<h1>Weak keys</h1>${w.length?`<div class="row">${w.map(([c,k])=>`<span class="card">${esc(c)}: ${k.e} errors</span>`).join("")}</div>${btn("Start practice","weak",1)}`:"<p>No weak keys yet. Keys you miss will appear here.</p>"}`},
stats(){const h=mine(),r=h.slice(-30),days={};h.forEach(x=>{const d=new Date(x.t).toLocaleDateString("en-CA");days[d]=(days[d]||0)+x.sec/60});
const top=Object.entries(P().keys).filter(x=>x[1].e).sort((a,b)=>b[1].e-a[1].e).slice(0,10);
app.innerHTML=`<h1>${st.lang=="ar"?"Arabic":"English"} statistics</h1><div class="grid">${[["Best WPM",Math.max(0,...h.map(x=>x.wpm))],["Average accuracy",h.length?Math.round(sum(h.map(x=>x.acc))/h.length)+"%":"-"],["Correct characters",sum(h.map(x=>x.ok))],["Total errors",sum(h.map(x=>x.err))],["Training minutes",(sum(h.map(x=>x.sec))/60).toFixed(1)],["Lessons passed",Object.keys(P().done).length+" / "+L().length]].map(([a,b])=>`<div class="card">${a}<h2>${b}</h2></div>`).join("")}</div>${h.length?`<div class="grid">${chart("WPM, last 30 sessions",r.map(x=>x.wpm))}${chart("Accuracy %",r.map(x=>x.acc))}${chart("Minutes per day",Object.values(days).slice(-14))}</div>`:"<p>Finish an exercise to see your charts.</p>"}<p>Most mistyped: ${top.map(([c,k])=>esc(c)+" ("+k.e+")").join(", ")||"none"}</p>`},
settings(){const s=st.set,sel=(t,k,o)=>`<div class="row">${t}<select data-s="${k}">${o.map(v=>`<option ${String(s[k])==String(v)?"selected":""}>${v}</option>`).join("")}</select></div>`;
app.innerHTML="<h1>Settings</h1>"+sel("Theme","theme",["light","dark"])+sel("Minimum accuracy %","acc",[80,85,90,95,98])+sel("Minimum completion %","comp",[80,90,100])+sel("Minimum WPM to pass","wpm",[0,10,20,30,40])+sel("Text size","font",[24,30,36,44])+sel("Show hands","hands",[true,false])+btn("Reset all progress","reset")}};
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const FING=[["Digit1","Backquote","KeyQ","KeyA","KeyZ"],["Digit2","KeyW","KeyS","KeyX"],["Digit3","KeyE","KeyD","KeyC"],["Digit4","Digit5","KeyR","KeyT","KeyF","KeyG","KeyV","KeyB"],["SpaceL"],["Space"],["Digit6","Digit7","KeyY","KeyU","KeyH","KeyJ","KeyN","KeyM"],["Digit8","KeyI","KeyK","Comma"],["Digit9","KeyO","KeyL","Period"]];
const fingerOf=c=>{if(c=="ShiftLeft")return 0;if(c=="ShiftRight")return 9;const i=FING.findIndex(f=>f.includes(c));return i<0?9:i};
const NAMES=["Left little","Left ring","Left middle","Left index","Left thumb","Right thumb","Right index","Right middle","Right ring","Right little"];
function find(ch){if(ch==" ")return{code:"Space",sh:0};for(const sh of[0,1])for(let r=0;r<4;r++){const c=LAYOUT[st.lang][sh][r].indexOf(ch);if(c>=0)return{code:CODES[r][c],sh}}return null}
const norm=c=>c.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[’‘]/g,"'");
function start(o){go("train");const k=mine().slice(-3),f=k.length==3&&k.every(x=>x.acc>=97)?1.5:1;
ses={...o,text:o.make(f),i:0,err:0,ok:0,bad:{},miss:false,t0:0,done:false};shift=false;
app.innerHTML=`<div class="row">${o.n!=null?btn("Previous","les:"+(o.n-1),0,o.n==0)+btn("Next","les:"+(o.n+1),0,!P().done[o.n]||o.n==L().length-1):""}${btn("Restart","restart")}${o.n!=null?btn("Finish now","finish"):""}<b><bdi>${o.title}</bdi></b></div><progress id="pg" max="100" value="0"></progress><div id="live" class="row"></div><div id="text" dir="${st.lang=="ar"?"rtl":"ltr"}" lang="${st.lang}"></div><textarea id="in" rows="1" dir="auto" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Tap here to use the Android keyboard, or type on a physical keyboard"></textarea><div id="res"></div><div id="hint" class="row"></div><div id="hands"></div><div id="kb"></div>`;
let prev="";$("#in").oninput=e=>{const v=e.target.value;let i=0;while(i<prev.length&&v[i]==prev[i])i++;prev=v;for(const c of v.slice(i))feed(c);if(/\s$/.test(v)){e.target.value=prev=""}};draw()}
function feed(c){const s=ses;if(!s||s.done)return;if(!s.t0)s.t0=Date.now();const want=s.text[s.i],k=P().keys[want]||(P().keys[want]={e:0,h:0,w:0});
if(norm(c)==norm(want)){s.ok++;k.h++;if(s.miss)s.bad[s.i]=1;else k.w=Math.max(0,k.w-.25);s.miss=false;s.i++;if(s.end&&s.text.length-s.i<80)s.text+=" "+s.make(1)}else{s.err++;k.e++;k.w=Math.min(8,k.w+1);s.miss=true}
if(s.i>=s.text.length)finish();else draw()}
const stat=()=>{const s=ses,sec=s.t0?(Date.now()-s.t0)/1000:0;return{sec,wpm:sec>1?Math.round(s.ok/5/(sec/60)):0,acc:s.ok+s.err?Math.floor(100*s.ok/(s.ok+s.err)):100}};
function draw(){const s=ses,x=stat(),a=Math.max(0,s.i-120);
$("#text").innerHTML=[...s.text.slice(a,s.i+200)].map((c,j)=>{j+=a;return `<span class="${j<s.i?(s.bad[j]?"b":"g"):j==s.i?"n"+(s.miss?" x":""):""}">${esc(c)}</span>`}).join("");
const n=$(".n");if(n)$("#text").scrollTop=n.offsetTop-$("#text").offsetTop-30;
$("#pg").value=s.end?Math.min(100,x.sec/s.end*100):100*s.i/s.text.length;
$("#live").textContent=`${x.wpm} WPM   Accuracy ${x.acc}%   Errors ${s.err}   ${s.end?Math.max(0,Math.ceil(s.end-x.sec))+" s left":Math.round(x.sec)+" s"}`;
const lig=st.lang=="ar"&&["لا","لأ","لإ","لآ"].find(g=>s.text.startsWith(g,s.i));const t=find(lig||norm(s.text[s.i]||" "))||find(s.text[s.i])||{};
const f=t.code?fingerOf(t.code):-1,sc=t.sh?(f<5?"ShiftRight":"ShiftLeft"):"";
$("#hint").textContent=f<0?"":`Use: ${NAMES[f]} finger${sc?" + Shift with the "+(f<5?"right":"left")+" little finger":""}`;
const key=(code,label,cl="")=>`<button class="k ${cl} ${fingerOf(code)>4?"R":""} ${code==t.code||code==sc?"hit":""}" data-k="${code}">${esc(label)}</button>`;
const up=shift||t.sh;
$("#kb").innerHTML=CODES.map((r,y)=>`<div class="kr">${y==3?key("ShiftLeft","Shift"):""}${r.map((c,i)=>key(c,LAYOUT[st.lang][up?1:0][y][i])).join("")}${y==3?key("ShiftRight","Shift"):""}</div>`).join("")+`<div class="kr">${key("Space","Space","sp")}</div>`;
$("#hands").innerHTML=st.set.hands?[55,80,95,85,45,45,85,95,80,55].map((h,i)=>`<div class="f ${i>4?"R":""} ${i==f||(sc&&i==(f<5?9:0))?"hit":""}" style="height:${h}px;${i==5?"margin-left:40px":""}">${i==4||i==5?"␣":LAYOUT[st.lang][0][2][[0,1,2,3,0,0,6,7,8,9][i]]}</div>`).join(""):""}
function record(completed){const s=ses;if(!s||s.saved||!s.ok&&!s.err)return;const x=stat();s.saved=1;st.hist.push({t:Date.now(),lang:st.lang,wpm:x.wpm,acc:x.acc,err:s.err,ok:s.ok,sec:Math.round(x.sec),completed});save()}
function finish(){const s=ses;if(!s||s.done||!s.t0)return;s.done=true;const x=stat(),comp=Math.floor(100*s.i/s.text.length);let msg="";
if(s.n!=null){const pass=x.acc>=st.set.acc&&comp>=st.set.comp&&x.wpm>=st.set.wpm;if(pass){const o=P().done[s.n];P().done[s.n]={wpm:Math.max(x.wpm,o?o.wpm:0)};P().cur=Math.min(s.n+1,L().length-1)}msg=pass?"Lesson passed.":`Not passed yet. You need ${st.set.acc}% accuracy, ${st.set.comp}% completion and ${st.set.wpm} WPM.`}
record(true);draw();if(s.n!=null&&P().done[s.n]){const b=$(`[data-a="les:${s.n+1}"]`);if(b&&s.n<L().length-1)b.disabled=false}
$("#res").innerHTML=`<div class="card"><h2>${msg||"Finished."}</h2><p>${x.wpm} WPM, ${x.acc}% accuracy, ${s.err} errors</p>${weak().length?btn("Practice weak keys","weak",1):""}</div>`}
function weakStart(){const w=weak().map(x=>x[0]).filter(c=>c!=" ");if(!w.length)return go("weak");const pool=WORDS[st.lang].filter(x=>w.some(c=>x.includes(c)));
start({title:"Weak keys: "+w.join(" "),again:weakStart,make:()=>many(30,()=>pool.length&&Math.random()<.5?rnd(pool):rnd(w)+rnd(w)+rnd(w))})}
const GROUPS=[["Short words",w=>w.length<=3],["Medium words",w=>w.length==4],["Long words",w=>w.length>=5],["All words",()=>true]];
const pick=i=>WORDS[st.lang].filter(GROUPS[i][1]);
function words(i){start({title:GROUPS[i][0],make:()=>many(60,()=>rnd(pick(i))),again:()=>words(i)})}
function lesson(n){const l=L()[n];if(!l||n&&!P().done[n-1])return go("levels");P().cur=n;save();start({n,title:l.v+": "+l.t,make:l.g,again:()=>lesson(n)})}
function test(m){start({title:m+" minute test",end:m*60,make:()=>many(60,()=>rnd(WORDS[st.lang])),again:()=>test(m)})}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.k){const c=b.dataset.k;if(c.startsWith("Shift")){shift=!shift;return draw()}if(c=="Space")return feed(" ");for(let r=0;r<4;r++){const i=CODES[r].indexOf(c);if(i>=0){const ch=LAYOUT[st.lang][shift||find(ses.text[ses.i])?.sh?1:0][r][i];shift=false;[...ch].forEach(feed)}}return}
const[a,v]=(b.dataset.a||"").split(":");
if(a=="go")go(v);if(a=="lang"){st.lang=v;save();go("home")}if(a=="les")lesson(+v);if(a=="test")test(+v);if(a=="words")words(+v);if(a=="weak")weakStart();if(a=="restart"){record(false);ses.again()}if(a=="finish")finish();
if(a=="reset"){if(b.textContent.startsWith("Tap")){st=blank();save();go("home")}else b.textContent="Tap again to erase everything"}});
document.addEventListener("change",e=>{const k=e.target.dataset.s;if(!k)return;const v=e.target.value;st.set[k]=v=="true"?true:v=="false"?false:isNaN(v)?v:+v;save();go("settings")});
document.addEventListener("keydown",e=>{if(!ses||ses.done||e.ctrlKey||e.metaKey||e.altKey)return;let ch;if(e.code=="Space")ch=" ";else for(let r=0;r<4;r++){const i=CODES[r].indexOf(e.code);if(i>=0)ch=LAYOUT[st.lang][e.shiftKey?1:0][r][i]}if(ch){e.preventDefault();[...ch].forEach(feed)}});
setInterval(()=>{if(ses&&ses.t0&&!ses.done){if(ses.end&&stat().sec>=ses.end)finish();else if(ses.end)draw()}},1000);
document.addEventListener("visibilitychange",save);
open().then(()=>go("home"));if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
