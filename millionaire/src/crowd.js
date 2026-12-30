/* ---------- the crowd: TikTok chat in, winners and participants out ---------- */
const START=1000, FAST=.5, HOT=.5;   // opening wallet; extra share of the prize for the three fastest and for a streak of three or more
const crowd={all:new Map(),now:new Map(),open:false,won:[],state:"off",demo:0,paid:[],joined:[],ws:null,want:false,wait:0,retry:0,first:null,fell:[],since:0};
const live=()=>crowd.state==="on"||!!crowd.demo, active=()=>[...crowd.all.values()].filter(p=>!p.out);
const stands=p=>!p.out&&p.c>0;   // still in the game and has already answered something right
const el=(t,c,x)=>{const n=document.createElement(t);if(t==="b")n.dir="auto";if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
/* play money only: everyone detected on entry or in chat gets a wallet, a right answer pays the prize of the question */
const cash=n=>"₪"+(n>=1e6?+(n/1e6).toFixed(2)+"M":n>=1e4?+(n/1e3).toFixed(1)+"K":n.toLocaleString("en-US"));
const purse=(p,full)=>el("small","",full?money(p.p):cash(p.p));
function face2(p,rank){const a=el("span","av");a.textContent=[...p.n][0]||"?";a.style.background=`hsl(${p.h} 55% 38%)`;
  if(/^https:\/\//.test(p.a||"")){const i=new Image();i.referrerPolicy="no-referrer";i.alt="";i.onerror=()=>i.remove();i.src=p.a;a.append(i)}
  if(rank)a.append(el("i","md m"+rank,rank));return a}
const ranked=()=>[...crowd.all.values()].sort((a,b)=>stands(b)-stands(a)||b.p-a.p||b.c-a.c||a.o-b.o);
function person(id,n,a,big){let fresh=false,p=crowd.all.get(id);if(!p){crowd.all.set(id,p={id,h:(crowd.all.size*137+215)%360,p:START,s:0,c:0,miss:0,out:0,late:G.phase==="play"?G.i:-1,o:crowd.all.size});fresh=true}
  p.n=String(n||id).replace(/[\u202a-\u202e\u2066-\u2069\n]/g,"").trim().slice(0,30)||"צופה";if(a)p.a=a;if(big||a)p.big=big||a;p.seen=Date.now();if(fresh){crowd.joined.push(p);later();welcome()}return p}
/* announces new players over the title, several at once when the chat is busy */
let greeting=0;function welcome(){if(greeting||!crowd.joined.length||!+cfg.board)return;const j=crowd.joined.splice(0),b=$("join");
  b.replaceChildren(face2(j[0]),el("b","",j[0].n),el("span","",j.length>1?`ועוד ${j.length-1} נכנסו למשחק`:`במשחק עם ${money(START)}`));b.hidden=false;greeting=setTimeout(()=>{b.hidden=true;greeting=setTimeout(()=>{greeting=0;welcome()},250)},1700)}
/* א-ד, 1-4, or the answer itself */
function readAnswer(t){t=String(t||"").trim().replace(/[.!?,"'׳״()\s]+$/,"").replace(/^(תשובה|אופציה)\s+/,"");
  const k=t.length===1?Math.max("אבגד".indexOf(t),"1234".indexOf(t)):-1;if(k>=0)return k;
  const f=s=>s.replace(/[׳'״"\s]/g,"").toLowerCase();return t&&G.i>=0?QS[G.i][1].findIndex(a=>f(a)===f(t)):-1}
function heard(id,name,avatar,text,big){if(!id)return;const p=person(id,name,avatar,big);if(p.out||!crowd.open||G.phase!=="play"||G.paused||G.shown||crowd.now.has(id))return;
  const n=readAnswer(text);if(n<0)return;crowd.now.set(id,{p,n});   // first answer counts
  if(!crowd.first&&G.pick<0&&G.D-elapsed()>HUSH+.1){crowd.first={p,n};choose(n,p)}later()}
/* the first viewer to answer locks the plate, with name and photo on it */
function mark(){const f=crowd.first,b=f&&document.querySelector(`.ans[data-n="${f.n}"]`);if(!b)return;b.classList.add("by");b.querySelector("i").replaceChildren(face2(f.p));b.querySelector("small").replaceChildren("הסימון של ",el("b","",f.p.n))}
function crowdAsk(){for(const w of crowd.paid[G.i]||[]){w.p.p-=w.add;w.p.c--}for(const p of crowd.all.values())if(p.out===G.i+1)p.out=0;crowd.paid[G.i]=[];crowd.first=null;crowd.fell=[];   // a question asked again pays once
  crowd.now.clear();crowd.won=[];crowd.open=true;boards()}
function crowdScore(){if(!crowd.open)return;crowd.open=false;const good=QS[G.i][2],in_=new Set();
  for(const{p,n}of crowd.now.values())if(n===good){p.s++;p.c++;const add=PRIZES[G.i]*(1+(crowd.won.length<3?FAST:0)+(p.s>=3?HOT:0));p.p+=add;crowd.won.push({p,add});in_.add(p)}
  for(const p of crowd.all.values())if(!in_.has(p))p.s=0;
  // wrong answer: out until the next game. Two questions in a row without an answer: out too (not while the chat is down)
  for(const p of crowd.all.values()){if(p.out)continue;const a=crowd.now.get(p.id);if(a){p.miss=0;if(a.n!==good)p.out=G.i+1}else if(live()&&p.late!==G.i&&!p.id.startsWith("host:")&&++p.miss>=2)p.out=G.i+1;if(p.out)crowd.fell.push(p)}
  crowd.paid[G.i]=crowd.won;boards()}
/* the knock-out show between questions: the eliminated drop off the screen, then the survivors line up */
let koT=0,koLen=0;
function koEnd(){clearTimeout(koT);koLen=0;$("ko").hidden=true;document.body.classList.remove("ko")}
function koShow(kind,title,list,total,note){const k=$("ko"),max=innerHeight<600||+cfg.live?4:8,u=el("ul");k.className=kind;
  u.append(...list.slice(0,max).map((p,i)=>{const r=el("li");r.style.setProperty("--i",i);r.append(face2(p),el("b","",p.n));return r}));
  const more=total-Math.min(max,list.length);k.replaceChildren(el("h2","",title),el("p","",note),u);if(more>0)k.append(el("p","",`ועוד ${more}`));k.hidden=false;document.body.classList.add("ko")}
function knockout(){const out=crowd.fell,on=active(),n=on.length,go=()=>{mood("ok");koShow("on",G.i===14?"שרדתם!":"ממשיכים!",[...crowd.won.map(w=>w.p),...on.filter(p=>!crowd.won.some(w=>w.p===p))],n,n===1?"שחקן אחד נשאר במשחק":`${n} שחקנים נשארו במשחק`)};
  koLen=0;if(out.length){koLen=n?5600:4000;koShow("off","הודחת!",out,out.length,out.length===1?"שחקן אחד יוצא מהמשחק":`${out.length} שחקנים יוצאים מהמשחק`);if(n)koT=setTimeout(go,3000)}else if(n){koLen=4000;go()}}
/* a new game brings everyone back, eliminated players too, and refills every wallet. Whoever has been silent for ten minutes is dropped */
function crowdReset(empty){walletCursor=walletAt=0;if(empty){crowd.all.clear();crowd.joined=[]}for(const[k,p]of crowd.all){if(Date.now()-p.seen>6e5)crowd.all.delete(k);p.p=START;p.s=p.c=p.miss=p.out=0;p.late=-1}crowd.first=null;crowd.fell=[];crowd.paid=[];crowd.now.clear();crowd.won=[];crowd.open=false;boards()}
let dirty=0;function later(){if(!dirty)dirty=setTimeout(()=>{dirty=0;boards()},200)}
let walletCursor=0,walletAt=0;
function rotateWallets(){
  if(performance.now()<walletAt||G.shown||!+cfg.board)return;
  walletAt=performance.now()+3000;
  const n=active().length;
  if(n>3){walletCursor=(walletCursor+1)%n;boards()}
}
function boards(){
  const on=+cfg.board&&(G.phase==="play"||G.phase==="done");body.classList.toggle("boards",!!on);
  const over=G.phase==="done"&&crowd.all.size>0,fell=crowd.fell;$("lh").textContent=over?"הודחו":"TOP 3";$("ln").textContent=over?fell.length:"";$("lead").classList.toggle("out",over);$("cup").style.display=over?"none":"";
  const top=ranked(),t=$("top");if(over)t.replaceChildren(...(fell.length?fell.slice(0,3).map(p=>{const r=el("li");r.append(face2(p),el("b","",p.n));return r}):[el("li","note","אף אחד")]));
  else t.replaceChildren(...[0,1,2].map(k=>{const p=top[k],r=el("li",p?"":"empty");if(!p){r.append(el("i","md m"+(k+1),k+1),el("b","","מחכה לכם"));return r}
    const x=el("span","tx");x.append(el("b","",p.n),purse(p));r.append(face2(p,k+1),x);return r}));
  const players=active(),done=G.shown,w=crowd.won,list=done?w.slice(0,3).map(x=>[x.p,"+"+cash(x.add)]):players.slice(0,3).map((_,i)=>[players[(walletCursor+i)%players.length],""]);
  $("who").classList.toggle("wallets",!done);$("ph").textContent=done?"ממשיכים":"קופות";$("pn").textContent=done?active().length:crowd.now.size+"/"+active().length;$("who").classList.toggle("won",done);
  $("in").replaceChildren(...(list.length?list.map(([p,a])=>{const r=el("li");const x=el("span","tx");x.append(el("b","",p.n),a?el("em","",a):purse(p));r.append(face2(p),x);return r}):[el("li","note",done?"אף אחד לא צדק":"מי ראשון?")]));
  const s=Math.max(0,...[...crowd.all.values()].map(p=>p.s));$("streak").textContent="×"+s;$("sk").classList.toggle("off",s<2);
  $("tag").textContent=crowd.demo?"הדגמה":crowd.state==="on"?"LIVE":"";$("tag").className=crowd.demo?"demo":"";$("tag").hidden=over||!live();
  room();if($("table").open)table()}
/* the lobby fills up live, before the first question */
function room(){const o=$("answers").querySelector(".room");if(G.phase!=="lobby"||!+cfg.board){if(o)o.remove();return}
  const r=el("div","room"),n=crowd.all.size,l=[...crowd.all.values()].slice(+cfg.live?-4:-6).reverse(),u=el("ul");r.append(el("h2","",n?`${n===1?"שחקן אחד":n+" שחקנים"} במשחק`:"הכניסה פתוחה"),el("p","",!live()?"השאלות ייפתחו לאחר זיהוי השידור":`${money(START)} וירטואליים לכל שחקן · חסרים? כתבו ״אני״`));
  u.append(...l.map(p=>{const i=el("li");i.append(face2(p),el("b","",p.n),purse(p));return i}));r.append(u);o?o.replaceWith(r):$("answers").append(r)}
function row(p,k){const r=el("li");r.append(el("i","md"+(k<3?" m"+(k+1):""),k+1),face2(p),el("b","",p.n));const c=el("span","",p.out?"הודח בשאלה "+p.out:p.c===0?"":p.c===1?"תשובה אחת":p.c+" תשובות"),s=purse(p,1);r.append(c,s);if(p.out)r.className="gone";return r}
function table(){const a=ranked();$("tn").textContent=a.length?`${active().length} במשחק, ${a.length-active().length} הודחו. כסף וירטואלי, למשחק בלבד`:"הטבלה תתמלא כשצופים יכתבו בצ׳אט";$("full").replaceChildren(...a.map(row))}
function podium(){if(!+cfg.board)return;const a=ranked().slice(0,+cfg.live?3:5);if(!a.length)return;const o=el("ol","rank");o.append(...a.map(row));$("answers").append(o);champion(a[0]);$("qno").textContent=crowd.all.size+" שחקנים השתתפו";$("q").textContent=stands(a[0])?`${a[0].n} במקום הראשון עם ${money(a[0].p)}`:`אף אחד לא שרד. הכי רחוק: ${a[0].n}`}

/* the winner's own TikTok photo fills the medallion; without one, the first letter of the name */
function champion(p){face([...p.n][0]||"?",stands(p)?"מקום ראשון":"הכי רחוק",1);$("num").style.fontSize="110px";$("num").setAttribute("y",190);
  const N="http://www.w3.org/2000/svg",g=$("champ"),mk=(t,o)=>{const e=document.createElementNS(N,t);for(const k in o)e.setAttribute(k,o[k]);return e},put=src=>{const i=mk("image",{x:52,y:52,width:216,height:216,preserveAspectRatio:"xMidYMid slice","clip-path":"url(#round)",href:src});i.onerror=()=>{i.remove();if(src!==p.a&&p.a)put(p.a)};g.prepend(i)};
  if(/^https:\/\//.test(p.big||""))put(p.big);
  g.append(mk("path",{d:"M106 62L96 14l34 22 30-34 30 34 34-22-10 48z",fill:"url(#gt)",stroke:"#5a3608","stroke-width":3,"stroke-linejoin":"round"}))}

/* connection: Euler Stream works straight from the phone, TikFinity from a computer that runs it */
const link=(s,t)=>{if(s==="on"&&crowd.state!=="on")crowd.since=performance.now();crowd.state=s;
  if(s!=="on"&&!crowd.demo){
    G.startAt=G.count=0;
    if(G.phase==="play"&&!G.paused){pause(true);crowd.resume=true}
  }else if(crowd.resume&&!document.hidden&&!$("panel").open){crowd.resume=false;pause(false)}
  if(G.phase==="lobby")$("q").textContent=t;
  paint();$("cs").textContent=t;$("con").textContent=crowd.want?"ניתוק":"חיבור לצ׳אט";boards()};
const pic=o=>{if(!o)return"";if(typeof o==="string")return o;const l=o.urlList||o.urls||o.url||[];return typeof l==="string"?l:l.find(u=>/^https:/.test(u)&&!/heic/.test(u))||l[0]||""};
function message(j){
  if(["chat","member","join"].includes(j.event)&&j.data){const d=j.data;return heard(String(d.uniqueId||d.userId||""),d.nickname,d.profilePictureUrl,j.event==="chat"?d.comment:"")}
  const old=performance.now()-crowd.since<1500;   // the first batch is chat history: those viewers join, their old messages are not answers
  for(const m of j.messages||[j])if(m&&["WebcastChatMessage","WebcastMemberMessage"].includes(m.type)&&m.data){const d=m.data,u=d.user||d.userInfo||{};
    heard(String(u.uniqueId||u.displayId||u.userId||u.id||u.idStr||""),u.nickname||u.nickName,pic(u.avatarThumb)||pic(u.profilePicture)||pic(u.profilePictureUrl)||pic(u.avatarMedium)||pic(u.avatarLarge),old||m.type!=="WebcastChatMessage"?"":d.comment??d.content,pic(u.avatarLarge)||pic(u.avatarMedium))}
    }
// One owner per browser. Release the lock on hide, channel change or socket close.
let generation=0,releaseOwner,heartbeat,hiddenTimer;
function releaseLive(){
  generation++;clearTimeout(crowd.wait);clearTimeout(heartbeat);clearTimeout(hiddenTimer);
  const w=crowd.ws;crowd.ws=null;
  if(w){w.onopen=w.onmessage=w.onclose=null;w.close()}
  if(releaseOwner){releaseOwner();releaseOwner=null}
}
function suspendLive(){
  if(!crowd.want)return;
  releaseLive();link("try","החיבור יתחדש בחזרה למשחק");
}
// The provider shares one quota across all four channels. Respect its reset time across reloads.
// Namespace the cached reset by credential generation, never by secret value.
const resetStorageKey="millionaire.liveReset.v2";
function quotaWait(reason){
  if(cfg.src==="pc")return false;
  try{reason=reason||localStorage[resetStorageKey]}catch{}
  const match=/^(day|hour|minute):(\d{13})$/.exec(reason||"");
  if(!match)return false;
  const reset=Number(match[2])+5000,delay=reset-Date.now();
  if(delay<=0||delay>90000000)return false;
  try{localStorage[resetStorageKey]=reason}catch{}
  const label={day:"היומית",hour:"השעתית",minute:"לדקה"}[match[1]];
  const time=new Date(reset).toLocaleTimeString("he-IL",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
  link("try","מכסת הלייב "+label+" נוצלה · ניסיון אוטומטי ב־"+time+" שעון ישראל");
  crowd.wait=setTimeout(connect,delay);
  return true
}
function connect(){
  releaseLive();
  if(!crowd.want)return link("off","לא מחובר");
  if(document.hidden)return suspendLive();
  if(quotaWait())return;
  const current=generation;
  if(!navigator.locks?.request||cfg.src==="pc")return openLive();
  navigator.locks.request("millionaire-live",{ifAvailable:true},lock=>{
    if(generation!==current)return;
    if(!lock){link("try","המשחק מחובר בלשונית אחרת · ממתינים לחיבור פנוי");crowd.wait=setTimeout(connect,5000);return}
    const held=new Promise(resolve=>releaseOwner=resolve);
    openLive();return held
  }).catch(()=>{if(current===generation&&!crowd.ws)openLive()})
}
function openLive(){
  const pc=cfg.src==="pc",user=(cfg.user||"").trim().replace(/^.*@/,"").replace(/[/?].*$/,"");
  // Isolate the display label from RTL punctuation. Keep the wire identifier unchanged.
  const handle=String.fromCodePoint(0x2066)+"@"+user+String.fromCodePoint(0x2069);
  const shared=!pc&&channels.includes(user);
  if(!pc&&!shared){crowd.want=false;releaseLive();return link("off","יש לבחור חשבון מהרשימה")}
  if(crowd.demo)demo(0);link("try","בודק אם הלייב פעיל · "+handle);let w;try{w=crowd.ws=new WebSocket(pc?"ws://localhost:21213/":"wss://millionaire-live-chat.yanayiphone.workers.dev/live?channel="+encodeURIComponent(user))}catch(e){crowd.want=false;releaseLive();return link("off","החיבור נחסם בדפדפן הזה")}
  w.onopen=()=>{
    if(w!==crowd.ws)return;
    link("try","ממתינים ללייב · "+handle);
    function ping(){
      if(w!==crowd.ws||w.readyState!==1)return;
      try{w.send("ping")}catch{return w.close()}
      heartbeat=setTimeout(ping,15000)
    }
    if(shared)ping()
  };
  w.onmessage=e=>{
    let j;try{j=JSON.parse(e.data)}catch{return}
    if(!j||crowd.ws!==w)return;
    const events=Array.isArray(j.messages)?j.messages:[j];
    const confirmed=events.some(m=>m?.type==="room.status"&&m.data?.state==="connected"&&(!shared||m.data.channel===user));
    const direct=!shared&&events.some(m=>pc?m?.event==="chat"&&m.data:m?.type==="WebcastChatMessage"&&m.data||m?.type==="tiktok.connect"&&!m.data?.error);
    if(crowd.state!=="on"&&(confirmed||direct)){crowd.retry=0;link("on","הלייב זוהה · "+handle)}
    if(crowd.state==="on")message(j)
  };
  w.onclose=e=>{if(w!==crowd.ws)return;crowd.ws=null;releaseLive();if(document.hidden)return suspendLive();const stop={4401:"המפתח לא תקין",4403:"למפתח אין הרשאה ללייב הזה",4400:"שם המשתמש לא תקין"}[e.code];
    if(stop){crowd.want=false;return link("off",stop)}
    if(e.code===4429&&quotaWait(e.reason))return;
    const s=e.code===4429?Math.min(300,60*2**crowd.retry++):e.code===4404||e.code===4005?Math.min(180,30*2**crowd.retry++):Math.min(180,5*2**crowd.retry++);
    link("try",(e.code===4404?"הלייב לא פעיל · "+handle:e.code===4005?"טרם זוהה לייב · "+handle:e.code===4429?"מגבלת חיבורים אצל ספק הלייב · "+handle:pc?"TikFinity לא נמצא במחשב הזה":"החיבור נפל")+`, מנסה שוב בעוד ${s} שניות`);crowd.wait=setTimeout(connect,s*1000)}}
function demo(on){if(crowd.demo){clearInterval(crowd.demo);crowd.demo=0;crowdReset(1)}
  if(on){const N="דניאל נועה יואב מאיה איתי שירה עומר תמר רון ליאן אדם יעל גיא הילה נדב אורי".split(" ");crowdReset(1);if(G.phase==="play")crowd.open=true;
    crowd.demo=setInterval(()=>{const k=Math.floor(Math.random()*N.length);if(G.i<0||G.phase==="final")return heard("demo"+k,N[k],"","אני");const g=QS[G.i][2];heard("demo"+k,N[k],"","אבגד"[Math.random()<.45+.5*(k<4)?g:Math.floor(Math.random()*4)])},650)}
  $("dm").textContent=on?"עצירת הדגמה":"הדגמת קהל";boards()}
$("con").onclick=()=>{crowd.want=!crowd.want;if(crowd.want&&cfg.src!=="pc")try{localStorage.removeItem(resetStorageKey)}catch{}cfg.on=+crowd.want;save();crowd.retry=0;connect()};$("dm").onclick=()=>{if(crowd.want){crowd.want=false;connect()}demo(!crowd.demo);lobby();if(!crowd.demo){crowd.want=true;connect()}};
$("c_user").value=cfg.user;
$("c_user").onchange=()=>{
  const selected=$("c_user").value;
  if(!channels.includes(selected)||selected===cfg.user)return;
  if(crowd.demo)demo(0);
  cfg.user=selected;cfg.src="ios";cfg.on=1;save();
  $("tt").classList.remove("pc");
  $("src").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v==="ios"));
  crowd.want=true;crowd.retry=0;crowd.resume=false;G.auto=0;
  clearTimeout(greeting);greeting=0;$("join").hidden=true;
  crowdReset(true);lobby();connect();
};
$("add").onsubmit=e=>{e.preventDefault();const n=$("c_name").value.trim();if(!n)return;const old=crowd.all.has("host:"+n),p=person("host:"+n,n),win=e.submitter&&e.submitter.id==="pay";
  if(win){p.out=0;p.p+=PRIZES[Math.max(0,G.i)];p.c++}$("added").textContent=`${n}: ${money(p.p)} בארנק`+(old&&!win?", כבר במשחק":"");$("c_name").value="";boards()};
for(const b of document.querySelectorAll(".board"))b.onclick=()=>{table();$("table").showModal()};
$("tclose").onclick=()=>$("table").close();$("table").onclick=e=>{if(e.target===$("table"))$("table").close()};
function resumeLive(){
  clearTimeout(hiddenTimer);
  if(!document.hidden&&crowd.want&&(!crowd.ws||crowd.ws.readyState>1))connect()
}
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)return resumeLive();
  clearTimeout(crowd.wait);clearTimeout(hiddenTimer);
  if(crowd.want)hiddenTimer=setTimeout(()=>{if(document.hidden)suspendLive()},5000)
});
window.addEventListener?.("pagehide",suspendLive);
window.addEventListener?.("pageshow",e=>{if(e.persisted)resumeLive()});
