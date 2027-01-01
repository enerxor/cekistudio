// Zajedničko svim stranicama: skrolanje, izbornici, brojčanik, platno s prašinom i kartice ostalih aplikacija.
import{scena}from"./scena.js?v=43"
export const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,mob=()=>innerWidth<900
root.classList.add("js")
addEventListener("dragstart",e=>e.preventDefault()) // slike i poveznice se ne odvlače mišem
const secs=$$("section"),links=$$("nav a[href^='#']"),dva=n=>String(n).padStart(2,"0")
/* brojevi se odbroje kad dio dođe na ekran */
/* brojčanik: znamenke su stalni elementi koji se samo pomiču, pa se i usred okretanja nastavi s mjesta na kojem su. Pravi broj ostaje u tekstu, kotačić crta CSS */
export const kotac=(e,html,odNule)=>{const zn=html.match(/<.+?<\/i>|./g),st=[...e.childNodes],okreni=[]
if(!st.every(n=>n.nodeType==1)||odNule)e.replaceChildren()
const im=[...e.children];while(im.length>zn.length)im.shift().remove()
zn.reverse().forEach((z,i)=>{let k=im[im.length-1-i];const br=/\d/.test(z)&&z.length==1;if(!k||k.classList.contains("ko")!=br){const n=document.createElement("span");if(br){n.className="ko nova";n.style.setProperty("--d",0)}else n.innerHTML=z;k?k.replaceWith(n):e.prepend(n);k=n}
if(!br){if(k.innerHTML!=z)k.innerHTML=z;return}
const s=+k.style.getPropertyValue("--d");k.textContent=z;k.style.setProperty("--k",i);if(s==10){k.classList.add("odmah");k.style.setProperty("--d",0)}okreni.push([k,s%10==9&&z==0?10:+z])})
e.offsetWidth;for(const[k,d]of okreni){k.classList.remove("odmah","nova");k.style.setProperty("--d",d)}}
export const broji=(b,odNule)=>{const n=+b.dataset.n;kotac(b,"min"in b.dataset?`${n/60|0}<i>h</i>${n%60}<i>min</i>`:b.dataset.n,odNule)}
/* riječi na gumbu: sve su stalno u stranici, slovo po slovo, pa se pri promjeni ništa ne slaže iznova i gumb ne mijenja širinu */
const KVAKA='<svg class="ik" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7"/></svg>'
export const valjak=(e,...rijeci)=>{e.innerHTML='<span class="hid"></span>'+rijeci.map(r=>`<span class="rj" aria-hidden="true">${[...r].map((c,i)=>`<span style="--i:${i}">${c=="✓"?KVAKA:c==" "?"&nbsp;":c}</span>`).join("")}</span>`).join("")
const r=[...e.querySelectorAll(".rj")],na=n=>{e.firstChild.textContent=rijeci[n].replace("✓","");r.forEach((x,i)=>{x.classList.toggle("gore",i<n);x.classList.toggle("dolje",i>n)})};na(0);return na}
const io=new IntersectionObserver(e=>e.forEach(({target:s,isIntersecting:v})=>{if(v&&!s.classList.contains("in"))s.querySelectorAll("[data-n]").forEach(b=>broji(b,true));s.classList.toggle("in",v)}),{rootMargin:"-22% 0px -22% 0px"});secs.forEach(s=>io.observe(s))
/* mjesto na stranici kao broj od 0 do zadnjeg dijela; dok dio stoji, broj miruje, a stoj ide od 0 do 1.
   Mjere se čitaju samo kad se raspored promijeni. Dio viši od ekrana prvo se odskrola do kraja. */
const dij=$$(".dio");const ZAD=dij.length-1,iza=$$(".iza").map(e=>[e,dij.findIndex(d=>d.id==e.dataset.za)]);let vrh=[],kraj=[],dno=0,stoj=0
const mjeri=()=>{const h=innerHeight;dno=root.scrollHeight-h;dij.forEach((d,k)=>{const s=secs[k].offsetHeight,v=Math.min(0,h-s);secs[k].style.setProperty("--gore",v+"px");vrh[k]=Math.min(d.offsetTop,dno);kraj[k]=Math.min(vrh[k]+d.offsetHeight-s-v,dno)});for(const[e,k]of iza){e.style.top=dij[k].offsetTop+"px";e.style.height=dij[k].offsetHeight+"px"}}
const gdje=()=>{const y=Math.max(0,Math.min(scrollY,dno));let k=0;while(k<ZAD&&y>=vrh[k+1])k++;stoj=k<ZAD?Math.min(1,(y-vrh[k])/Math.max(1,kraj[k]-vrh[k])):0;return k==ZAD||y<=kraj[k]?k:k+(y-kraj[k])/(vrh[k+1]-kraj[k])}
/* ako staneš kad je idući dio već skoro cijeli na ekranu, stranica nakon kratke stanke polako dovrši put; inače te ne dira.
   CSS scroll-snap ovdje ne valja: kratak potez prstom vraća na početak dijela. */
let prosli=0,smjer=1,dodir=false,cekaj,put=0
const stani=()=>{clearTimeout(cekaj);cancelAnimationFrame(put);put=0},uskoro=()=>{clearTimeout(cekaj);cekaj=setTimeout(dovrsi,400)}
const dovrsi=()=>{if(dodir||put)return;const v=gdje(),k=Math.floor(v);if((smjer>0?v-k:k+1-v)<.65||v==k)return
const od=scrollY,razlika=(smjer>0?Math.ceil(vrh[k+1]):Math.floor(kraj[k]))-od,t0=performance.now(),korak=n=>{const x=Math.min(1,Math.max(0,(n-t0)/900));scrollTo({top:od+razlika*x*x*(3-2*x),behavior:"instant"});put=x<1?requestAnimationFrame(korak):0};put=requestAnimationFrame(korak)}
for(const e of["wheel","keydown","pointerdown"])addEventListener(e,stani,{passive:true})
for(const[e,d]of[["touchstart",true],["touchend",false],["touchcancel",false]])addEventListener(e,()=>{dodir=d;d?stani():uskoro()},{passive:true})
addEventListener("scroll",()=>{if(put)return;if(scrollY!=prosli)smjer=scrollY>prosli?1:-1;prosli=scrollY;uskoro()},{passive:true})
if($(".broj i"))$(".broj i").textContent="/ "+dva(ZAD)
let prije=-1;const oznaci=v=>{const n=Math.round(v);if(n==prije)return;prije=n;if($(".broj b"))$(".broj b").textContent=dva(n);links.forEach(a=>a.hash=="#"+(dij[n].dataset.u??dij[n].id)?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));if(!$(".tabs"))return;$(".dolje-r").classList.toggle("vidi",n>0);const t=$$(".tabs a"),k=t.findIndex(a=>a.hash=="#"+(dij[n].dataset.u??dij[n].id));$(".tabs .istak").style.opacity=k<0?0:1;if(k>=0)rastegni($(".tabs .istak"),k,t.length)}
mjeri();new ResizeObserver(mjeri).observe(document.body);addEventListener("resize",mjeri)
/* platno: koje slušalice i koji kadar globusa idu uz koji dio piše na njemu, u data-slus i data-globus */
const platno=$(".scena"),kadrovi=k=>platno.dataset[k]?.split(",").map(Number)??null,IZBOR={slus:kadrovi("slus"),globus:kadrovi("globus"),n:dij.length}
export const s={sc:scena(platno,mob(),IZBOR)},svakiKadar=[],poslijeScene=[]
if(!s.sc)root.classList.add("bez3d")
const boje=()=>{const b=getComputedStyle(root);return{main:b.getPropertyValue("--main"),accent:b.getPropertyValue("--accent"),light:b.getPropertyValue("--light")}}
let paleta=null;export const oboji=p=>{paleta=p;s.sc?.boje(p)}
s.sc?.boje(boje());s.sc?.velicina()
let sir=innerWidth;addEventListener("resize",()=>{if(innerWidth!=sir||!mob()){sir=innerWidth;s.sc?.velicina()}})
let mx=0,my=0,cx=0,cy=0;if(matchMedia("(hover:hover)").matches)addEventListener("pointermove",e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1})
const mrak=$(".nebo i");let zad=0,t=0,uvod=0,tama=-1,ima=false,spusteno=null;s.sc?.spremno.then(()=>ima=true)
const petlja=n=>{const dt=Math.min((n-zad)/1000,.25),v=gdje();zad=n;t+=dt;if(ima)uvod=Math.min(1,uvod+dt/1.6);oznaci(v);cx+=(mx-cx)*Math.min(1,dt*4);cy+=(my-cy)*Math.min(1,dt*4)
const m=Math.round(Math.min(1,v)*50)/100;if(m!=tama)mrak.style.opacity=tama=m
const d=scrollY>24;if(d!=spusteno)$("header").classList.toggle("dolje",spusteno=d)
for(const f of svakiKadar)f(v,dt,vrh)
s.sc?.crtaj(t,dt,v,stoj,cx,cy,uvod);requestAnimationFrame(petlja)}
requestAnimationFrame(n=>{zad=n;petlja(n)})
/* mobitel zna oduzeti grafičku memoriju stranici u pozadini; kad je vrati, scena se složi iznova */
platno.addEventListener("webglcontextlost",e=>e.preventDefault())
platno.addEventListener("webglcontextrestored",()=>{s.sc=scena(platno,mob(),IZBOR,s.sc?.bio);s.sc.boje(paleta??boje());s.sc.velicina();poslijeScene.forEach(f=>f())})
export const zuj=n=>navigator.vibrate?.(n)
/* istaknuta podloga: prvo se rastegne preko puta, pa se skupi na novo mjesto */
export function rastegni(el,k,n){const p=el.k??k,o=(a,b)=>`inset(0 ${100-(b+1)*100/n}% 0 ${a*100/n}% round 999px)`;el.k=k;el.animate([{clipPath:o(p,p)},{clipPath:o(Math.min(p,k),Math.max(p,k)),offset:.45},{clipPath:o(k,k)}],{duration:p==k?1:420,easing:"ease-out",fill:"forwards"})}
/* gumb naraste preko ekrana pa otvori aplikaciju; otvaranje u novoj kartici ostaje pregledniku */
const naraste=(x,y)=>{const r=$(".rasti");r.style.cssText=`--rx:${x}px;--ry:${y}px;--rs:${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/10+1}`;r.offsetWidth;r.classList.add("ide")},smanji=()=>$(".rasti").classList.remove("ide")
$$('.cta[href^="https://"]').forEach(a=>a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;const q=a.getBoundingClientRect();naraste(e.detail?e.clientX:q.x+q.width/2,e.detail?e.clientY:q.y+q.height/2);if(a.target)return setTimeout(smanji,900);e.preventDefault();setTimeout(()=>location.href=a.href,480)}))
addEventListener("pageshow",smanji)
const tb=$(".tabs"),pl=$("#plus")
/* traka se savije ondje gdje je prst */
if(tb){tb.onpointerdown=e=>{const q=tb.getBoundingClientRect();tb.style.setProperty("--px",e.clientX-q.x+"px");tb.classList.add("pritisak");e.target.closest("a")?.classList.add("dig");zuj(6)}
for(const e of["pointerup","pointercancel"])addEventListener(e,()=>{tb.classList.remove("pritisak");tb.querySelector(".dig")?.classList.remove("dig")})
const plus=v=>{pl.setAttribute("aria-expanded",v);$("#akcije").classList.toggle("vidi",v)}
pl.onclick=()=>{plus(pl.getAttribute("aria-expanded")!="true");zuj(8)}
addEventListener("click",e=>{if(e.isTrusted&&!e.target.closest(".plus"))plus(false)});addEventListener("keydown",e=>{if(e.key=="Escape")plus(false)})
$("#akcije").onclick=e=>{if(e.target.closest("a"))plus(false)}}
const naCopy=$("#copy")&&valjak($("#copy .vlj"),"Copy","✓Copied","Selected");let cop
if(naCopy)$("#copy").onclick=async()=>{const a=$(".adresa"),c=$("#copy");clearTimeout(cop);try{await navigator.clipboard.writeText(a.textContent);naCopy(1);c.classList.add("ok")}catch{a.style.userSelect=a.style.webkitUserSelect="text";getSelection().selectAllChildren(a);naCopy(2)}cop=setTimeout(()=>{naCopy(0);c.classList.remove("ok")},1600)}
/* ekrani aplikacije: sami se izmjenjuju dok ne odabereš */
if($(".biraj[data-ekrani]")){const g=$$(".biraj button");let ekr=0,sam=true;const ekran=n=>{ekr=n;g.forEach((b,k)=>b.setAttribute("aria-pressed",k==n));for(const e of[".ek-p",".ek-f"])$$(e+" img").forEach((x,k)=>x.classList.toggle("vidi",k==n))}
g.forEach((b,k)=>b.onclick=()=>{sam=false;ekran(k);zuj(8)});ekran(0)
setInterval(()=>{if(sam&&!document.hidden&&$(".s-map").classList.contains("in"))ekran((ekr+1)%g.length)},4200)}
/* ostale aplikacije: kartice se uzmu s početne, pa su zapisane samo na jednom mjestu */
const jos=$(".jos");if(jos)(async()=>{try{const u=new URL("../",location.href),d=new DOMParser().parseFromString(await(await fetch(u)).text(),"text/html")
jos.replaceChildren(...[...d.querySelectorAll(".kartica")].filter(k=>k.dataset.app!=root.dataset.app).map(k=>{const a=k.querySelector("a");k.replaceChildren(a);a.querySelector("p").hidden=true
for(const[q,n]of[["a","href"],["img","src"]])k.querySelectorAll(q).forEach(e=>{if(n=="src")e.loading="lazy";e.setAttribute(n,new URL(e.getAttribute(n),u))});return k}))}catch{}})()
