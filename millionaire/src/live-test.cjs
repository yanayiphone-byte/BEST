const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const node=()=>({classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},dataset:{},append(){},prepend(){},replaceChildren(...a){this.items=a},setAttribute(){},querySelectorAll:()=>[],getBoundingClientRect(){},getContext(){},querySelector(){return null}})
const ids={},document={querySelector:()=>null,body:node(),getElementById:k=>ids[k]??=node(),createElement:node,createElementNS:node,querySelectorAll:()=>[],addEventListener(){}}
const spoken=[];const ctx={innerHeight:800,document,location:{hash:''},localStorage:{},URLSearchParams,navigator:{},Image:class{},window:{SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{getVoices:()=>[{lang:"he-IL"}],speak:u=>spoken.push(u.text),cancel(){}},OfflineAudioContext:class{decodeAudioData(_,cb){cb({})}}},performance:{now:()=>0},WebSocket:class{constructor(url){ctx.url=url;ctx.sock=this}close(){}},requestAnimationFrame(){},matchMedia:()=>({matches:true}),setTimeout:()=>1,clearTimeout(){},Uint8Array,atob,console}
vm.createContext(ctx)
const run=s=>vm.runInContext(s,ctx,{filename:'game.js',displayErrors:false})
run(fs.readFileSync('index.html','utf8').split('<script>').pop().split('</script>')[0])
assert.equal(ctx.url,'wss://millionaire-live-chat.yanayiphone.workers.dev/live?channel=eitan2135')
const send=(channel)=>ctx.sock.onmessage({data:JSON.stringify({type:"room.status",data:{state:"connected",channel}})})
ctx.sock.onopen()
send("other")
run('ask(0);frame()')
assert.equal(run('G.phase'),"lobby")
assert.equal(run('G.startAt'),0)
send('eitan2135')
run('frame()')
assert.equal(run('G.count'),20)
ctx.sock.onclose({code:4404})
assert.equal(run('G.startAt'),0)
run('connect()');send('eitan2135')
run('frame()');ctx.performance.now=()=>21000;run('frame()')
setImmediate(()=>{
assert.equal(run('G.phase'),'play')
ctx.sock.onclose({code:4404})
assert.equal(run('G.paused'),true)
run('connect()');send('eitan2135')
assert.equal(run('G.paused'),false)
for(const name of ["izhak_buznah","www.tiktok.com19481","10.flag.master","eitan2135"]){
 const old=ctx.sock,previous=run("cfg.user")
 ids.c_user.value=name;ids.c_user.onchange()
 assert.equal(old.onmessage,null)
 assert.equal(ids.q.textContent.split(" · ").pop(),String.fromCharCode(8294)+"@"+name+String.fromCharCode(8297))
 assert.equal(ids.q.textContent,ids.cs.textContent)
 if(name==="10.flag.master")assert.ok(ctx.url.endsWith("?channel=10.flag.master"))
 assert.equal(new URL(ctx.url).searchParams.get('channel'),name)
 assert.equal(JSON.parse(ctx.localStorage.millionaire).user,name)
 assert.equal(run("G.phase"),"lobby")
 send(previous);run("frame()");assert.equal(run("G.count"),0)
 send(name);run("frame()");assert.equal(run("G.count"),20)
}
assert.equal(run("new Set(BANK.flat().map(q=>q[0])).size"),175)
assert.ok(run("BANK.flat().every(q=>q.length===5&&new Set(q.slice(1)).size===4)"))
let clock=24000
ctx.performance.now=()=>clock
const tick=ms=>{clock+=ms;run("frame()")}
const join=id=>ctx.sock.onmessage({data:JSON.stringify({type:"WebcastMemberMessage",data:{user:{uniqueId:id,nickname:id}}})})
join("one");join("two");run("ask(0)")
assert.equal(run("crowd.all.get('one').p"),1000)
assert.ok(spoken.at(-1).includes(run("QS[0][0]")))
run("heard('one','one','',''+(1+QS[0][2]));heard('two','two','',''+(1+(QS[0][2]+1)%4))")
const seen=new Set()
for(let game=0;game<2;game++){
 for(let i=0;i<15;i++){
  assert.equal(run("G.i"),i)
  seen.add(run("QS[G.i][0]"))
  tick(20001)
  assert.equal(run("G.phase"),"done")
  if(!game&&!i){
   join("one");join("two")
   assert.equal(run("crowd.all.get('one').p"),1150)
   assert.equal(run("crowd.all.get('two').out"),1)
  }
  tick(7100)
 }
 assert.equal(run("G.phase"),"final")
 tick(9900);assert.equal(run("G.phase"),"final")
 tick(100);assert.equal(run("G.phase"),"play")
 assert.ok(run("active().length===2&&active().every(p=>p.p===1000)"))
}
assert.equal(seen.size,30)
console.log('PASS')
})
