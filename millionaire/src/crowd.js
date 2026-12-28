/* ---------- the crowd: TikTok chat in, winners and participants out ---------- */
const START=1000, FAST=.5, HOT=.5;   // opening wallet; extra share of the prize for the three fastest and for a streak of three or more
const crowd={all:new Map(),now:new Map(),open:false,won:[],state:"off",demo:0,paid:[],joined:[],ws:null,want:false,wait:0,retry:0};
const el=(t,c,x)=>{const n=document.createElement(t);if(t==="b")n.dir="auto";if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
/* play money only: everyone who writes in the chat gets a wallet, a right answer pays the prize of the question */
const cash=n=>"₪"+(n>=1e6?+(n/1e6).toFixed(2)+"M":n>=1e4?+(n/1e3).toFixed(1)+"K":n.toLocaleString("en-US"));
const purse=(p,full)=>el("small","",full?money(p.p):cash(p.p));
function face2(p,rank){const a=el("span","av");a.textContent=[...p.n][0]||"?";a.style.background=`hsl(${p.h} 55% 38%)`;
  if(/^https:\/\//.test(p.a||"")){const i=new Image();i.referrerPolicy="no-referrer";i.alt="";i.onerror=()=>i.remove();i.src=p.a;a.append(i)}
  if(rank)a.append(el("i","md m"+rank,rank));return a}
const ranked=()=>[...crowd.all.values()].sort((a,b)=>b.p-a.p||b.c-a.c||a.o-b.o);
function person(id,n,a,big){let fresh=false,p=crowd.all.get(id);if(!p){crowd.all.set(id,p={id,h:(crowd.all.size*137+215)%360,p:START,s:0,c:0,o:crowd.all.size});fresh=true}
  p.n=String(n||id).replace(/[\u202a-\u202e\u2066-\u2069\n]/g,"").trim().slice(0,30)||"צופה";if(a)p.a=a;if(big||a)p.big=big||a;if(fresh){if(G.phase==="lobby"){crowd.joined.push(p);welcome()}later()}return p}
/* announces new players over the title, several at once when the chat is busy */
let greeting=0;function welcome(){if(greeting||!crowd.joined.length||!+cfg.board)return;const j=crowd.joined.splice(0),b=$("join");
  b.replaceChildren(face2(j[0]),el("b","",j[0].n),el("span","",j.length>1?`ועוד ${j.length-1} נכנסו למשחק`:`במשחק עם ${money(START)}`));b.hidden=false;greeting=setTimeout(()=>{b.hidden=true;greeting=setTimeout(()=>{greeting=0;welcome()},250)},1700)}
// Only a standalone digit can lock an answer. Keep one identity per account.
const audience=()=>!!(crowd.want||crowd.demo);
const online=()=>!!(crowd.demo||crowd.state==="on");
const out=new Set(), participated=new Set();
let first=null, lost=[], interrupted=false;
function heard(id,name,avatar,text,big){
  if(!id||G.locked||!crowd.open||G.phase!=="play"||G.paused||G.shown||G.D-elapsed()<=FINAL)return;
  id=String(id).trim().replace(/^@/,"").toLowerCase();
  const digit=String(text??"").trim();
  if(!id||out.has(id)||crowd.now.has(id)||!(/^[1-4]$/).test(digit))return;
  const p=person(id,name,avatar,big),n=Number(digit)-1;
  participated.add(id);crowd.now.set(id,{p,n});
  if(!first){
    first={p,n};choose(n);
    $("first").replaceChildren(face2(p),el("b","",p.n),el("span","","סימן ראשון · "+digit));
    $("first").hidden=false;
    boards();
  }else later()
}
function resetPick(){
  first=null;lost=[];$("first").hidden=true;$("join").hidden=true;
}
function crowdAsk(){resetPick();for(const w of crowd.paid[G.i]||[]){w.p.p-=w.add;w.p.c--}crowd.paid[G.i]=[];   // a question asked again pays once
  crowd.now.clear();crowd.won=[];crowd.open=true;boards()}
function crowdScore(){if(!crowd.open)return;crowd.open=false;const good=QS[G.i][2],in_=new Set();
  for(const{p,n}of crowd.now.values())if(n===good){p.s++;p.c++;const add=PRIZES[G.i]*(1+(crowd.won.length<3?FAST:0)+(p.s>=3?HOT:0));p.p+=add;crowd.won.push({p,add});in_.add(p)}else{out.add(p.id);lost.push(p)}
  for(const p of crowd.all.values())if(!in_.has(p))p.s=0;crowd.paid[G.i]=crowd.won;boards()}
/* a new game keeps the players and refills every wallet */
function crowdReset(empty){resetPick();out.clear();participated.clear();interrupted=false;if(empty){crowd.all.clear();crowd.joined=[]}for(const p of crowd.all.values()){p.p=START;p.s=p.c=0}crowd.paid=[];crowd.now.clear();crowd.won=[];crowd.open=false;boards()}
let dirty=0;function later(){if(!dirty)dirty=setTimeout(()=>{dirty=0;boards()},200)}
function boards(){
  const on=+cfg.board&&(G.phase==="play"||G.phase==="done");body.classList.toggle("boards",!!on);
  const top=ranked().filter(p=>!out.has(p.id)),t=$("top");t.replaceChildren(...[0,1,2].map(k=>{const p=top[k],r=el("li",p?"":"empty");if(!p){r.append(el("i","md m"+(k+1),k+1),el("b","","מחכה לכם"));return r}
    const x=el("span","tx");x.append(el("b","",p.n),purse(p));r.append(face2(p,k+1),x);return r}));
  const done=G.shown,w=crowd.won,list=done?w.slice(0,3).map(x=>[x.p,"+"+cash(x.add)]):[...crowd.now.values()].slice(-3).reverse().map(x=>[x.p,""]);
  $("ph").textContent=done?"זכו":"ענו";$("pn").textContent=(done?w.length:crowd.now.size)+"/"+crowd.all.size;$("who").classList.toggle("won",done);
  $("in").replaceChildren(...(list.length?list.map(([p,a])=>{const r=el("li");if(!a){r.append(face2(p),el("b","",p.n));return r}const x=el("span","tx");x.append(el("b","",p.n),el("em","",a));r.append(face2(p),x);return r}):[el("li","note",done?"אין זוכים":"מי ראשון?")]));
  const s=Math.max(0,...[...crowd.all.values()].map(p=>p.s));$("streak").textContent="×"+s;$("sk").classList.toggle("off",s<2);
  $("tag").textContent=crowd.demo?"הדגמה":crowd.state==="on"?"LIVE":"";$("tag").className=crowd.demo?"demo":"";$("tag").hidden=!crowd.demo&&crowd.state!=="on";
  const results=on&&done&&participated.size>0;
  $("leader").textContent=results?"הודחו":"TOP 3";
  $("left").classList.toggle("lost",!!results);
  if(results){
    $("leader").textContent+=" · "+lost.length;
    $("ph").textContent=G.i===QS.length-1?"זכו":"ממשיכים";
    $("pn").textContent=w.length;
    t.replaceChildren(...lost.slice(0,3).map(p=>{const li=el("li");li.append(face2(p),el("b","",p.n));return li}));
    if(!lost.length)t.append(el("li","note","אין מודחים"));
    if(!w.length)$("in").replaceChildren(el("li","note","אין תשובות נכונות"));
  }else if(on){$("pn").textContent=crowd.now.size}
  $("cta").textContent=done?(G.i===QS.length-1?"סיום הסיבוב":"ממשיכים לשלב הבא · "+w.length)+"  |  הודחו · "+lost.length:
    (crowd.want&&!online()?"ממתינים לחיבור לצ׳אט":G.phase==="play"&&G.D-elapsed()<=FINAL?"התשובות ננעלו":"כתבו בצ׳אט 1, 2, 3 או 4 · טעות מדיחה");
  room();if($("table").open)table()}
/* the lobby fills up live, before the first question */
function room(){const o=$("answers").querySelector(".room");if(G.phase!=="lobby"||!+cfg.board){if(o)o.remove();return}
  const r=el("div","room"),n=crowd.all.size,l=[...crowd.all.values()].slice(+cfg.live?-4:-6).reverse(),u=el("ul");r.append(el("h2","",n?`${n===1?"שחקן אחד":n+" שחקנים"} במשחק`:"הכניסה פתוחה"),el("p","",`ענו במספר 1 עד 4 כשהשאלה תיפתח`));
  u.append(...l.map(p=>{const i=el("li");i.append(face2(p),el("b","",p.n));return i}));r.append(u);o?o.replaceWith(r):$("answers").append(r)}
function row(p,k){const r=el("li");r.append(el("i","md"+(k<3?" m"+(k+1):""),k+1),face2(p),el("b","",p.n));const c=el("span","",out.has(p.id)?"הודח":p.c===0?"":p.c===1?"תשובה אחת":p.c+" תשובות"),s=purse(p,1);r.append(c,s);return r}
function table(){const a=ranked();$("tn").textContent=a.length?`${a.length} שחקנים. כסף וירטואלי, למשחק בלבד`:"הטבלה תתמלא כשצופים יכתבו בצ׳אט";$("full").replaceChildren(...a.map(row))}
function podium(){if(!+cfg.board)return;const a=ranked().filter(p=>crowd.won.some(w=>w.p===p)).slice(0,+cfg.live?3:5);if(!a.length)return;const o=el("ol","rank");o.append(...a.map(row));$("answers").append(o);champion(a[0]);$("qno").textContent=participated.size+" שחקנים השתתפו";$("q").textContent=`${a[0].n} במקום הראשון עם ${money(a[0].p)}`}

/* the winner's own TikTok photo fills the medallion; without one, the first letter of the name */
function champion(p){face([...p.n][0]||"?","מקום ראשון",1);$("num").style.fontSize="110px";$("num").setAttribute("y",190);
  const N="http://www.w3.org/2000/svg",g=$("champ"),mk=(t,o)=>{const e=document.createElementNS(N,t);for(const k in o)e.setAttribute(k,o[k]);return e},put=src=>{const i=mk("image",{x:52,y:52,width:216,height:216,preserveAspectRatio:"xMidYMid slice","clip-path":"url(#round)",href:src});i.onerror=()=>{i.remove();if(src!==p.a&&p.a)put(p.a)};g.prepend(i)};
  if(/^https:\/\//.test(p.big||""))put(p.big);
  g.append(mk("path",{d:"M106 62L96 14l34 22 30-34 30 34 34-22-10 48z",fill:"url(#gt)",stroke:"#5a3608","stroke-width":3,"stroke-linejoin":"round"}))}

/* connection: Euler Stream works straight from the phone, TikFinity from a computer that runs it */
const link=(s,t)=>{crowd.state=s;if(G.phase==="lobby")$("q").textContent=t;
  if(crowd.want&&s!=="on"&&G.phase==="play"&&!G.paused&&!G.shown){interrupted=true;pause(true)}
  if(s==="on"||!crowd.want)autoRun();paint();
  $("cs").textContent=t;$("con").textContent=crowd.want?"ניתוק":"חיבור לצ׳אט";boards()};
const pic=o=>{if(!o)return"";if(typeof o==="string")return o;const l=o.urlList||o.urls||o.url||[];if(typeof l!=="string"&&!Array.isArray(l))return "";return typeof l==="string"?l:l.find(u=>/^https:/.test(u)&&!/heic/.test(u))||l[0]||""};
function message(j){
  if(j.event==="chat"&&j.data){const d=j.data;return heard(d.userIdStr||d.userId||d.uniqueId,d.nickname,d.profilePictureUrl,d.comment)}
  for(const m of j.messages||[j])if(m&&m.type==="WebcastChatMessage"&&m.data){const d=m.data,u=d.user||d.userInfo||{};
    heard(String(u.idStr||u.userIdStr||u.userId||u.id||u.uniqueId||u.displayId||""),u.nickname||u.nickName,pic(u.avatarThumb)||pic(u.profilePicture)||pic(u.profilePictureUrl)||pic(u.avatarMedium)||pic(u.avatarLarge),d.comment??d.content,pic(u.avatarLarge)||pic(u.avatarMedium))}
    else if(m&&m.type==="room.status"&&m.data&&m.data.state==="connected")link("on","מחובר, התגובות נכנסות")}
function connect(){
  clearTimeout(crowd.wait);if(crowd.ws){crowd.ws.onmessage=crowd.ws.onopen=crowd.ws.onclose=null;crowd.ws.close();crowd.ws=null}if(!crowd.want)return link("off","לא מחובר");
  const pc=cfg.src==="pc",user=(cfg.user||"").trim().replace(/^.*@/,"").replace(/[/?].*$/,"");
  const shared=!pc&&user==="izhak_buznah"&&!cfg.key.trim();
  if(!pc&&!shared&&(!user||!cfg.key)){crowd.want=false;return link("off","צריך שם משתמש ומפתח כדי להתחבר")}
  if(crowd.demo)demo(0);link("try","מתחבר...");let w;try{w=crowd.ws=new WebSocket(shared?"wss://millionaire-live-chat.yanayiphone.workers.dev/live":pc?"ws://localhost:21213/":"wss://ws.eulerstream.com?"+new URLSearchParams({uniqueId:user,apiKey:cfg.key.trim(),"features.bundleEvents":"true"}))}catch(e){crowd.want=false;return link("off","החיבור נחסם בדפדפן הזה")}
  w.onopen=()=>{if(pc){crowd.retry=0;link("on","מחובר, התגובות נכנסות")}else link("try","מחובר לשירות, מחכה ללייב...")};
  w.onmessage=e=>{let j;try{j=JSON.parse(e.data)}catch(x){return}if(crowd.state!=="on"&&(j.messages||[j]).some(m=>/^Webcast|roomInfo|tiktok.connect/.test(m&&m.type||""))){crowd.retry=0;link("on","מחובר, התגובות נכנסות")}message(j)};
  w.onclose=e=>{crowd.ws=null;const stop={4401:"המפתח לא תקין",4403:"למפתח אין הרשאה ללייב הזה",4400:"שם המשתמש לא תקין"}[e.code];
    if(stop){crowd.want=false;interrupted=false;return link("off",stop)}
    const s=e.code===4404||e.code===4429?30:Math.min(60,3*2**crowd.retry++);
    link("try",(e.code===4404||e.code===4005?"הלייב לא פעיל כרגע":e.code===4429?"יותר מדי חיבורים פתוחים":pc?"TikFinity לא נמצא במחשב הזה":"החיבור נפל")+`, מנסה שוב בעוד ${s} שניות`);crowd.wait=setTimeout(connect,s*1000)}}
function demo(on){if(crowd.demo){clearInterval(crowd.demo);crowd.demo=0;crowdReset(1)}
  if(on){lobby();const N="דניאל נועה יואב מאיה איתי שירה עומר תמר רון ליאן אדם יעל גיא הילה נדב אורי".split(" ");crowdReset(1);if(G.phase==="play")crowd.open=true;
    crowd.demo=setInterval(()=>{const k=Math.floor(Math.random()*N.length);if(G.i<0)return heard("demo"+k,N[k],"","אני");const g=QS[G.i][2];heard("demo"+k,N[k],"","1234"[Math.random()<.45+.5*(k<4)?g:Math.floor(Math.random()*4)])},650)}
  $("dm").textContent=on?"עצירת הדגמה":"הדגמת קהל";boards()}
$("con").onclick=()=>{crowd.want=!crowd.want;cfg.reconnect=+crowd.want;save();crowd.retry=0;connect()};$("dm").onclick=()=>{if(crowd.want){crowd.want=false;connect()}demo(!crowd.demo);autoRun()};
for(const k of["user","key"]){$("c_"+k).value=cfg[k]||"";$("c_"+k).oninput=e=>{cfg[k]=e.target.value;save()}}
$("add").onsubmit=e=>{e.preventDefault();const n=$("c_name").value.trim();if(!n)return;const old=crowd.all.has("host:"+n),p=person("host:"+n,n),win=e.submitter&&e.submitter.id==="pay";
  if(win){p.p+=PRIZES[Math.max(0,G.i)];p.c++}$("added").textContent=`${n}: ${money(p.p)} בארנק`+(old&&!win?", כבר במשחק":"");$("c_name").value="";boards()};
for(const b of document.querySelectorAll(".board"))b.onclick=()=>{table();$("table").showModal()};
$("tclose").onclick=()=>$("table").close();$("table").onclick=e=>{if(e.target===$("table"))$("table").close()};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&crowd.want&&(!crowd.ws||crowd.ws.readyState>1))connect()});

function autoRun(){
  if(document.hidden||$("panel").open)return;
  if(interrupted&&(!crowd.want||online())){interrupted=false;pause(false)}
  if(+cfg.auto&&online()&&G.phase==="lobby")ask(0)
}
function newRound(){
  lobby();crowdReset(true);
  // Preserve difficulty tiers and randomize the positions, including the correct index.
  for(const q of QS){
    const correct=q[1][q[2]];
    for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[1][i],q[1][j]]=[q[1][j],q[1][i]]}
    q[2]=q[1].indexOf(correct)
  }
  ask(0)
}
