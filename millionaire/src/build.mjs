// node src/build.mjs  →  worker.js (everything inside) + index.html (static hosting)
import fs from "fs";import path from "path";import {fileURLToPath} from "url";
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),".."),rd=f=>fs.readFileSync(path.join(R,f)),b64=f=>rd(f).toString("base64");
const face=(n,f,w,u)=>`@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b64("fonts/"+f)}) format("woff2");font-weight:${w};unicode-range:${u}}`;
const HE="U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F",LA="U+0000-00FF,U+2000-206F,U+2212";
const fonts=[face("Heebo","heebo-hebrew-wght-normal.woff2","100 900",HE),face("Heebo","heebo-latin-wght-normal.woff2","100 900",LA),face("Suez One","suez-one-hebrew-400-normal.woff2","400",HE)].join("\n");
const audio=Object.fromEntries(fs.readdirSync(path.join(R,"audio")).filter(f=>f.endsWith(".mp3")).map(f=>[f.slice(0,-4),b64("audio/"+f)]));
const html=rd("src/index.html").toString().replace("/*FONTS*/",()=>fonts).replace("/*QUESTIONS*/",()=>rd("src/questions.js").toString().trim()).replace("/*CROWD*/",()=>rd("src/crowd.js").toString().trim()).replace("/*AUDIO*/{}",()=>JSON.stringify(audio));
fs.writeFileSync(path.join(R,"index.html"),html);
const icon=fs.existsSync(path.join(R,"src/icon.png"))?b64("src/icon.png"):"";
fs.writeFileSync(path.join(R,"worker.js"),`const HTML=${JSON.stringify(html)};
const ICON="${icon}";
export default {async fetch(request){
  const p=new URL(request.url).pathname;
  if(p==="/health")return new Response("ok");
  if(p==="/icon.png"||p==="/favicon.ico")return new Response(Uint8Array.from(atob(ICON),c=>c.charCodeAt(0)),{headers:{"content-type":"image/png","cache-control":"public,max-age=86400"}});
  return new Response(HTML,{headers:{"content-type":"text/html;charset=UTF-8","cache-control":"no-cache"}});
}};
`);
console.log("worker.js",(fs.statSync(path.join(R,"worker.js")).size/1e6).toFixed(2)+"MB");
