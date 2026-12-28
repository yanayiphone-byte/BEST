/* ---------- the crowd: TikTok chat in, winners and participants out ---------- */
const PTS=10, FAST=5, HOT=5;   // correct answer, three fastest, streak of three or more
const crowd={all:new Map(),now:new Map(),open:false,won:[],state:"off",demo:0,ws:null,want:false,wait:0,retry:0};
const el=(t,c,x)=>{const n=document.createElement(t);if(t==="b")n.dir="auto";if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
const STAR='<svg viewBox="0 0 20 20"><path fill="#ffd45e" d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8z"/></svg>',FLAME='<svg viewBox="0 0 20 20"><path fill="#ff8a3c" d="M10.500 1c.6 3.500 5 5.300 5 10.300A5.600 5.600 0 0 1 10 17.500a5.600 5.600 0 0 1-5.500-6c0-2.200 1.100-3.600 2.200-4.700.2 1.500.8 2.200 1.500 2.500C8 6 8.700 3.300 10.500 1z"/><path fill="#ffe08a" d="M10.200 9.500c.3 1.700 2.100 2.300 2.100 4.300a2.300 2.300 0 0 1-4.600 0c0-1.600 1.300-2.400 2.500-4.300z"/></svg>';
function face2(p,rank){const a=el("span","av");a.textContent=[...p.n][0]||"?";a.style.background=`hsl(${p.h} 55% 38%)`;
  if(/^https:\/\//.test(p.a||"")){const i=new Image();i.referrerPolicy="no-referrer";i.alt="";i.onerror=()=>i.remove();i.src=p.a;a.append(i)}
  if(rank)a.append(el("i","md m"+rank,rank));return a}
const ranked=()=>[...crowd.all.values()].filter(p=>p.p>0).sort((a,b)=>b.p-a.p||b.c-a.c||a.o-b.o);
function person(id,n,a){let p=crowd.all.get(id);if(!p){crowd.all.set(id,p={id,h:(crowd.all.size*137+215)%360,p:0,s:0,c:0,o:crowd.all.size})}
  p.n=String(n||id).replace(/[\u202a-\u202e\u2066-\u2069\n]/g,"").trim().slice(0,30)||"צופה";if(a)p.a=a;return p}
/* א-ד, 1-4, or the answer itself */
function readAnswer(t){t=String(t||"").trim().replace(/[.!?,"'׳״()\s]+$/,"").replace(/^(תשובה|אופציה)\s+/,"");
  const k=t.length===1?Math.max("אבגד".indexOf(t),"1234".indexOf(t)):-1;if(k>=0)return k;
  const f=s=>s.replace(/[׳'״"\s]/g,"").toLowerCase();return t&&G.i>=0?QS[G.i][1].findIndex(a=>f(a)===f(t)):-1}
function heard(id,name,avatar,text){if(!id||!crowd.open||G.phase!=="play"||G.paused||G.shown||crowd.now.has(id))return;
  const n=readAnswer(text);if(n<0)return;crowd.now.set(id,{p:person(id,name,avatar),n});later()}   // first answer counts
function crowdAsk(){crowd.now.clear();crowd.won=[];crowd.open=true;boards()}
function crowdScore(){if(!crowd.open)return;crowd.open=false;const good=QS[G.i][2],in_=new Set();
  for(const{p,n}of crowd.now.values())if(n===good){p.s++;p.c++;const add=PTS+(crowd.won.length<3?FAST:0)+(p.s>=3?HOT:0);p.p+=add;crowd.won.push({p,add});in_.add(p)}
  for(const p of crowd.all.values())if(!in_.has(p))p.s=0;boards()}
function crowdReset(){crowd.all.clear();crowd.now.clear();crowd.won=[];crowd.open=false;boards()}
let dirty=0;function later(){if(!dirty)dirty=setTimeout(()=>{dirty=0;boards()},200)}
function boards(){
  const on=+cfg.board&&(G.phase==="play"||G.phase==="done");body.classList.toggle("boards",!!on);
  const top=ranked(),t=$("top");t.replaceChildren(...[0,1,2].map(k=>{const p=top[k],r=el("li",p?"":"empty");if(!p){r.append(el("i","md m"+(k+1),k+1),el("b","","מחכה לכם"));return r}
    const x=el("span","tx");x.append(el("b","",p.n));const s=el("small","");s.innerHTML=STAR;s.append(p.p);x.append(s);r.append(face2(p,k+1),x);return r}));
  const done=G.shown,w=crowd.won,list=done?w.slice(0,3).map(x=>[x.p,"+"+x.add]):[...crowd.now.values()].slice(-3).reverse().map(x=>[x.p,""]);
  $("ph").textContent=done?"ענו נכון":"משתתפים";$("pn").textContent=(done?w.length:crowd.now.size).toLocaleString("en-US");$("who").classList.toggle("won",done);
  $("in").replaceChildren(...(list.length?list.map(([p,a])=>{const r=el("li");r.append(face2(p),el("b","",p.n));if(a)r.append(el("em","",a));return r}):[el("li","note",done?"אף אחד הפעם":"מי ראשון?")]));
  const s=Math.max(0,...[...crowd.all.values()].map(p=>p.s));$("streak").textContent="×"+s;$("sk").classList.toggle("off",s<2);
  $("tag").textContent=crowd.demo?"הדגמה":crowd.state==="on"?"LIVE":"";$("tag").className=crowd.demo?"demo":"";$("tag").hidden=!crowd.demo&&crowd.state!=="on";
  if($("table").open)table()}
function row(p,k){const r=el("li");r.append(el("i","md"+(k<3?" m"+(k+1):""),k+1),face2(p),el("b","",p.n));const c=el("span","",p.c===1?"תשובה אחת":p.c+" תשובות"),s=el("small");s.innerHTML=STAR;s.append(p.p);r.append(c,s);return r}
function table(){const a=ranked();$("tn").textContent=a.length?`${a.length} צברו נקודות, מתוך ${crowd.all.size} שהשתתפו`:"הטבלה תתמלא כשצופים יענו נכון";$("full").replaceChildren(...a.slice(0,50).map(row))}
function podium(){if(!+cfg.board)return;const a=ranked().slice(0,+cfg.live?3:5);if(!a.length)return;const o=el("ol","rank");o.append(...a.map(row));$("answers").append(o);$("q").textContent=`${a[0].n} במקום הראשון!`}

/* connection: Euler Stream works straight from the phone, TikFinity from a computer that runs it */
const link=(s,t)=>{crowd.state=s;$("cs").textContent=t;$("con").textContent=crowd.want?"ניתוק":"חיבור לצ׳אט";boards()};
const pic=o=>{if(!o)return"";if(typeof o==="string")return o;const l=o.urlList||o.urls||o.url||[];return typeof l==="string"?l:l.find(u=>/^https:/.test(u)&&!/heic/.test(u))||l[0]||""};
function message(j){
  if(j.event==="chat"&&j.data){const d=j.data;return heard(d.uniqueId||d.userId,d.nickname,d.profilePictureUrl,d.comment)}
  for(const m of j.messages||[j])if(m&&m.type==="WebcastChatMessage"&&m.data){const d=m.data,u=d.user||d.userInfo||{};
    heard(String(u.uniqueId||u.displayId||u.userId||u.id||u.idStr||""),u.nickname||u.nickName,pic(u.avatarThumb)||pic(u.profilePicture)||pic(u.profilePictureUrl)||pic(u.avatarMedium)||pic(u.avatarLarge),d.comment??d.content)}
    else if(m&&m.type==="room.status"&&m.data&&m.data.state==="connected")link("on","מחובר, התגובות נכנסות")}
function connect(){
  clearTimeout(crowd.wait);if(crowd.ws){crowd.ws.onclose=null;crowd.ws.close();crowd.ws=null}if(!crowd.want)return link("off","לא מחובר");
  const pc=cfg.src==="pc",user=(cfg.user||"").trim().replace(/^.*@/,"").replace(/[/?].*$/,"");
  if(!pc&&(!user||!cfg.key)){crowd.want=false;return link("off","צריך שם משתמש ומפתח כדי להתחבר")}
  demo(0);link("try","מתחבר...");let w;try{w=crowd.ws=new WebSocket(pc?"ws://localhost:21213/":"wss://ws.eulerstream.com?"+new URLSearchParams({uniqueId:user,apiKey:cfg.key.trim(),"features.bundleEvents":"true"}))}catch(e){crowd.want=false;return link("off","החיבור נחסם בדפדפן הזה")}
  w.onopen=()=>{if(pc){crowd.retry=0;link("on","מחובר, התגובות נכנסות")}else link("try","מחובר לשירות, מחכה ללייב...")};
  w.onmessage=e=>{let j;try{j=JSON.parse(e.data)}catch(x){return}if(crowd.state!=="on"&&(j.messages||[j]).some(m=>/^Webcast|roomInfo|tiktok.connect/.test(m&&m.type||""))){crowd.retry=0;link("on","מחובר, התגובות נכנסות")}message(j)};
  w.onclose=e=>{crowd.ws=null;const stop={4401:"המפתח לא תקין",4403:"למפתח אין הרשאה ללייב הזה",4400:"שם המשתמש לא תקין"}[e.code];
    if(stop){crowd.want=false;return link("off",stop)}
    const s=e.code===4404||e.code===4429?30:Math.min(60,3*2**crowd.retry++);
    link("try",(e.code===4404||e.code===4005?"הלייב לא פעיל כרגע":e.code===4429?"יותר מדי חיבורים פתוחים":pc?"TikFinity לא נמצא במחשב הזה":"החיבור נפל")+`, מנסה שוב בעוד ${s} שניות`);crowd.wait=setTimeout(connect,s*1000)}}
function demo(on){if(crowd.demo){clearInterval(crowd.demo);crowd.demo=0;crowdReset()}
  if(on){const N="דניאל נועה יואב מאיה איתי שירה עומר תמר רון ליאן אדם יעל גיא הילה נדב אורי".split(" ");crowdReset();if(G.phase==="play")crowd.open=true;
    crowd.demo=setInterval(()=>{if(!crowd.open)return;const k=Math.floor(Math.random()*N.length),g=QS[G.i][2];heard("demo"+k,N[k],"","אבגד"[Math.random()<.45+.5*(k<4)?g:Math.floor(Math.random()*4)])},650)}
  $("dm").textContent=on?"עצירת הדגמה":"הדגמת קהל";boards()}
$("con").onclick=()=>{crowd.want=!crowd.want;crowd.retry=0;connect()};$("dm").onclick=()=>{if(crowd.want){crowd.want=false;connect()}demo(!crowd.demo)};
for(const k of["user","key"]){$("c_"+k).value=cfg[k]||"";$("c_"+k).oninput=e=>{cfg[k]=e.target.value;save()}}
$("add").onsubmit=e=>{e.preventDefault();const n=$("c_name").value.trim();if(!n)return;const p=person("host:"+n,n);p.p+=PTS;p.c++;$("c_name").value="";$("added").textContent=`${n}: ${p.p} נקודות`;boards()};
for(const b of document.querySelectorAll(".board"))b.onclick=()=>{table();$("table").showModal()};
$("tclose").onclick=()=>$("table").close();$("table").onclick=e=>{if(e.target===$("table"))$("table").close()};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&crowd.want&&(!crowd.ws||crowd.ws.readyState>1))connect()});
