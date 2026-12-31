import{scena}from"./scena.js?v=2"
import{pjesma,STIHOVI,KORAK,TAKT,TRAJANJE}from"./pjesma.js?v=2"
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,mob=()=>innerWidth<900
root.classList.add("js")
const secs=$$("section"),links=$$("nav a"),dva=n=>String(n).padStart(2,"0")
/* brojevi se odbroje kad dio dođe na ekran */
/* brojčanik: znamenke su stalni elementi koji se samo pomiču, pa se i usred okretanja nastavi s mjesta na kojem su. Pravi broj ostaje u tekstu, kotačić crta CSS */
const kotac=(e,html,odNule)=>{const zn=html.match(/<.+?<\/i>|./g),st=[...e.childNodes],okreni=[]
if(!st.every(n=>n.nodeType==1)||odNule)e.replaceChildren()
const im=[...e.children];while(im.length>zn.length)im.shift().remove()
zn.reverse().forEach((z,i)=>{let k=im[im.length-1-i];const br=/\d/.test(z)&&z.length==1;if(!k||k.classList.contains("ko")!=br){const n=document.createElement("span");if(br){n.className="ko nova";n.style.setProperty("--d",0)}else n.innerHTML=z;k?k.replaceWith(n):e.prepend(n);k=n}
if(!br){if(k.innerHTML!=z)k.innerHTML=z;return}
const s=+k.style.getPropertyValue("--d");k.textContent=z;k.style.setProperty("--k",i);if(s==10){k.classList.add("odmah");k.style.setProperty("--d",0)}okreni.push([k,s%10==9&&z==0?10:+z])})
e.offsetWidth;for(const[k,d]of okreni){k.classList.remove("odmah","nova");k.style.setProperty("--d",d)}}
const broji=(b,odNule)=>{const n=+b.dataset.n;kotac(b,"min"in b.dataset?`${n/60|0}<i>h</i>${n%60}<i>min</i>`:b.dataset.n,odNule)}
/* riječi na gumbu: sve su stalno u stranici, slovo po slovo, pa se pri promjeni ništa ne slaže iznova i gumb ne mijenja širinu */
const KVAKA='<svg class="ik" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7"/></svg>'
const valjak=(e,...rijeci)=>{e.innerHTML='<span class="hid"></span>'+rijeci.map(r=>`<span class="rj" aria-hidden="true">${[...r].map((c,i)=>`<span style="--i:${i}">${c=="✓"?KVAKA:c==" "?"&nbsp;":c}</span>`).join("")}</span>`).join("")
const r=[...e.querySelectorAll(".rj")],na=n=>{e.firstChild.textContent=rijeci[n].replace("✓","");r.forEach((x,i)=>{x.classList.toggle("gore",i<n);x.classList.toggle("dolje",i>n)})};na(0);return na}
const io=new IntersectionObserver(e=>e.forEach(({target:s,isIntersecting:v})=>{if(v&&!s.classList.contains("in"))s.querySelectorAll("[data-n]").forEach(b=>broji(b,true));s.classList.toggle("in",v)}),{rootMargin:"-22% 0px -22% 0px"});secs.forEach(s=>io.observe(s))
/* stihovi se slažu iz pjesme; redak zna koliko je daleko od onoga koji se pjeva, a riječ se upali kad joj dođe nota */
const pj=pjesma(),popisi=$$(".stihovi").map(e=>{e.innerHTML=STIHOVI.map(r=>`<p>${r.map(w=>`<span>${w[0]}</span>`).join(" ")}</p>`).join("");return{e,dio:e.closest("section"),p:[...e.children]}})
let red_=-1,rijec=-1
const stihovi=()=>{const k=pj.mjesto()/KORAK,r=(k/16|0)%8,n=STIHOVI[r].filter(w=>w[1]<=k%16).length;if(r==red_&&n==rijec)return
const novi=r!=red_;red_=r;rijec=n;for(const{e,p}of popisi){const v=e.classList.contains("veliki");p.forEach((x,j)=>{if(novi){const o=(j-r+10)%8-2;x.classList.toggle("preko",Math.abs(o-x.style.getPropertyValue("--o"))>2);x.style.setProperty("--o",o);x.style.setProperty("--m",o?v?.72:.62:1);x.style.setProperty("--p",o==0?1:o<-1||o>4?0:o<0?.55:[0,.8,.55,.35,.2][o])}
if(novi||j==r)[...x.children].forEach((w,i)=>w.classList.toggle("sung",j==r&&i<n))})}}
stihovi()
/* dodir na stih prebaci pjesmu na njega, kao u aplikaciji */
const naStih=j=>{const t=pj.mjesto(),osam=TAKT*8;pj.skoci((t-t%osam+j*TAKT+.001)%TRAJANJE);zuj(8)}
$(".veliki").onclick=e=>{const x=e.target.closest("p");if(x)naStih([...x.parentNode.children].indexOf(x))}
$(".win").onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:7}[e.key];if(s){e.preventDefault();naStih((red_+s)%8)}}
const sat=t=>`${t/60|0}:${dva(t%60|0)}`
let sek=-1,cuo="0:00";const vrijeme=()=>{const t=pj.mjesto();if((t*4|0)==sek)return;sek=t*4|0;$$(".np-bar i").forEach(x=>x.style.setProperty("--s",(t/TRAJANJE).toFixed(4)));$$(".poz").forEach(x=>x.textContent=sat(t));$$(".ost").forEach(x=>x.textContent="-"+sat(TRAJANJE-t));const c=sat(pj.slusano());if(c!=cuo)kotac($("#slusano"),cuo=c)}
const naCopy=valjak($("#copy .vlj"),"Copy","✓Copied","Selected");let cop
$("#copy").onclick=async()=>{const a=$(".adresa"),c=$("#copy");clearTimeout(cop);try{await navigator.clipboard.writeText(a.textContent);naCopy(1);c.classList.add("ok")}catch{getSelection().selectAllChildren(a);naCopy(2)}cop=setTimeout(()=>{naCopy(0);c.classList.remove("ok")},1600)}
/* mjesto na stranici kao broj od 0 do 6; dok dio stoji, broj miruje, a stoj ide od 0 do 1.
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
let prije=-1;const oznaci=v=>{const n=Math.round(v);if(n==prije)return;prije=n;$(".broj b").textContent=dva(n);links.forEach(a=>a.hash=="#"+(dij[n].dataset.u??dij[n].id)?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"));$(".dolje-r").classList.toggle("vidi",n>0);const t=$$(".tabs a"),k=t.findIndex(a=>a.hash=="#"+(dij[n].dataset.u??dij[n].id));$(".tabs .istak").style.opacity=k<0?0:1;if(k>=0)rastegni($(".tabs .istak"),k,5)}
mjeri();new ResizeObserver(mjeri).observe(document.body);addEventListener("resize",mjeri)
const PAL=$$(".chip").map(c=>{const b=[...c.querySelectorAll("i")].map(x=>x.style.backgroundColor);return{dark:b[0],main:b[1],light:b[2],accent:b[3]}})
let sc=scena($(".scena"),mob());const mrak=$(".nebo i");if(!sc)root.classList.add("bez3d")
const tema=t=>{root.dataset.t=t;sc?.boje(PAL[t])}
$$(".chip input").forEach((c,n)=>{c.checked=n==root.dataset.t;c.onchange=()=>{try{localStorage.tema=n}catch{}tema(n)}})
tema(root.dataset.t)
sc?.velicina();
let sir=innerWidth;addEventListener("resize",()=>{if(innerWidth!=sir||!mob()){sir=innerWidth;sc?.velicina()}})
let mx=0,my=0,cx=0,cy=0;if(matchMedia("(hover:hover)").matches)addEventListener("pointermove",e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1})
/* jedan zvuk za cijelu stranicu: prekidač, gumb u prozoru i gumb na telefonu rade isto */
/* trokut i dvije crte isti su lik s 12 točaka, pa se jedan pretvori u drugi */
$$(".sviraj").forEach(b=>b.innerHTML='<i class="lik" aria-hidden="true"></i>')
const valovi=b=>{for(let k=0;k<3;k++){const v=document.createElement("i");v.className="val";b.append(v);v.animate([{transform:"none",opacity:.8},{transform:"scale(2.6,3)",opacity:0}],{duration:1100,delay:k*160,easing:"cubic-bezier(.1,.6,.3,1)",fill:"both"}).onfinish=()=>v.remove()}}
const zvuk=async()=>{const v=!pj.svira;root.classList.add("dirnuto");$$("#zvuk,button.sviraj").forEach(b=>b.setAttribute("aria-pressed",v));$(".prek").setAttribute("aria-checked",v);$(".zv i").textContent=v?"on":"off";root.classList.toggle("svira",v)
$$("button.sviraj").forEach(b=>b.setAttribute("aria-label",v?"Pause City Lights":"Play City Lights"));v?await pj.pali():pj.gasi()}
$("#zvuk").onclick=zvuk;$$("button.sviraj").forEach(b=>b.onclick=()=>{zuj(10);if(!pj.svira)valovi(b);zvuk()})
let secs2=0;new ResizeObserver(()=>secs2=secs[2].offsetHeight).observe(secs[2])
let zad=0,t=0,uvod=0,glas=0,tama=-1,ima=false,modro=-1;sc?.spremno.then(()=>ima=true)
const petlja=n=>{const dt=Math.min((n-zad)/1000,.25),v=gdje();zad=n;t+=dt;if(ima)uvod=Math.min(1,uvod+dt/1.6);oznaci(v);stihovi();vrijeme();glas+=((pj.svira?pj.razina()*6:0)-glas)*.3;cx+=(mx-cx)*Math.min(1,dt*4);cy+=(my-cy)*Math.min(1,dt*4)
const m=Math.round(Math.min(1,v)*50)/100;if(m!=tama){mrak.style.opacity=tama=m;$("header").classList.toggle("dolje",m>.06)}
const w=Math.max(0,Math.min(1,v-4,7-v)),b=Math.round(w*50)/50;if(b!=modro){$(".nebo b").style.opacity=modro=b;b>.5?root.dataset.app="m":delete root.dataset.app}
if(sc)sc.pomak=v>=2&&v<3?Math.max(Math.min(0,innerHeight-secs2),vrh[2]-scrollY):0 // visok dio se na malom ekranu odskrola, a kutijica ide sa stupcem
sc?.crtaj(t,dt,v,stoj,cx,cy,uvod,glas,w);requestAnimationFrame(petlja)}
/* ---- gumbi i izbornici iz videa ---- */
const zuj=n=>navigator.vibrate?.(n)
/* istaknuta podloga: prvo se rastegne preko puta, pa se skupi na novo mjesto */
function rastegni(el,k,n){const p=el.k??k,o=(a,b)=>`inset(0 ${100-(b+1)*100/n}% 0 ${a*100/n}% round 999px)`;el.k=k;el.animate([{clipPath:o(p,p)},{clipPath:o(Math.min(p,k),Math.max(p,k)),offset:.45},{clipPath:o(k,k)}],{duration:p==k?1:420,easing:"ease-out",fill:"forwards"})}
const PERIOD=[["week",533,114,16,[["M",64],["T",48],["W",95],["T",71],["F",88],["S",112],["S",55]]],["month",2318,486,71,[["1st",498],["2nd",612],["3rd",574],["4th",634]]]]
const naRazd=valjak($("#razd"),"week","month")
const puni=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],hm=v=>v<60?v+"m":`${v/60|0}h ${v%60}m`
const naStupac=()=>{const b=$('.graf [aria-pressed="true"]');if(!b)return;const g=$(".graf"),i=b.querySelector("i");sc?.naStupac(g.offsetLeft+b.offsetLeft+b.offsetWidth/2,g.offsetTop+b.offsetTop+i.offsetTop,Math.min(b.offsetWidth*(mob()?2:2.1),mob()?110:260))}
const graf=k=>{const g=$(".graf"),d=PERIOD[k][4],n=Math.max(...d.map(x=>x[1]));g.innerHTML=d.map(([a,v],j)=>`<button type="button" aria-pressed="${v==n}" aria-label="${k?a+" week":puni[j]}, ${hm(v)}" style="--j:${j}"><i style="--v:${v/n*100}%"><b>${hm(v).replace(" ","<br>")}</b></i><span>${a}</span></button>`).join("");g.setAttribute("aria-label","Listening by "+(k?"week":"day"));naStupac()}
$(".graf").onclick=e=>{const b=e.target.closest("button");if(!b)return;$$(".graf button").forEach(x=>x.setAttribute("aria-pressed",x==b));naStupac();zuj(6)};graf(0);new ResizeObserver(naStupac).observe($(".s-stats"))
$$(".seg button").forEach((b,k,sv)=>b.onclick=()=>{sv.forEach(x=>x.setAttribute("aria-pressed",x==b));rastegni($(".seg .istak"),k,2);const p=PERIOD[k];naRazd(k);graf(k);$$(".s-stats [data-n]").forEach((e,j)=>{e.dataset.n=p[j+1];broji(e)});zuj(8)})
rastegni($(".seg .istak"),0,2)
$(".srce").onclick=e=>{const b=e.currentTarget,on=b.getAttribute("aria-pressed")!="true";b.setAttribute("aria-pressed",on);if(!on)return;zuj([12,40,18]);for(let k=0;k<9;k++){const c=document.createElement("b"),u=k/9*6.283;c.style.cssText=`--dx:${Math.cos(u)*40}px;--dy:${Math.sin(u)*40}px`;b.append(c);c.onanimationend=()=>c.remove()}}
/* boje: drži za iznenađenje, reset kaže zašto je siv */
const boja=n=>$("#t"+n).click(),iznenadi=()=>{const s=+root.dataset.t;boja((s+1+Math.floor(Math.random()*5))%6);zuj(25)},sivo=()=>$("#vrati").setAttribute("aria-disabled",root.dataset.t==0)
$("fieldset").addEventListener("change",sivo);sivo()
let drz;const dr=$("#drzi"),pocni=()=>{if(dr.classList.contains("pun"))return;dr.classList.add("pun");drz=setTimeout(()=>{dr.classList.remove("pun");iznenadi()},800)},pusti=()=>{clearTimeout(drz);dr.classList.remove("pun")}
dr.onpointerdown=pocni;for(const e of["pointerup","pointerleave","pointercancel","blur"])dr.addEventListener(e,pusti)
dr.onkeydown=e=>{if((e.key==" "||e.key=="Enter")&&!e.repeat){e.preventDefault();pocni()}};dr.onkeyup=pusti;dr.oncontextmenu=e=>e.preventDefault();dr.onclick=e=>{if(!e.detail)iznenadi()}
let zas;$("#vrati").onclick=e=>{const b=e.currentTarget;if(b.getAttribute("aria-disabled")!="true")return boja(0);b.classList.remove("zasto");b.offsetWidth;b.classList.add("zasto");zuj([20,30,20]);clearTimeout(zas);zas=setTimeout(()=>b.classList.remove("zasto"),1600)}
/* gumb naraste preko ekrana pa otvori Nightwave; otvaranje u novoj kartici ostaje pregledniku */
const naraste=(x,y)=>{const r=$(".rasti");r.style.cssText=`--rx:${x}px;--ry:${y}px;--rs:${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/10+1}`;r.offsetWidth;r.classList.add("ide")},smanji=()=>$(".rasti").classList.remove("ide")
$$('.cta[href^="https://"]').forEach(a=>a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;const q=a.getBoundingClientRect();naraste(e.detail?e.clientX:q.x+q.width/2,e.detail?e.clientY:q.y+q.height/2);if(a.target)return setTimeout(smanji,900);e.preventDefault();setTimeout(()=>location.href=a.href,480)}))
const kl=$(".klizac"),kraj_=()=>kl.offsetWidth-64;let vuk=null
const naKliz=valjak($(".klizac .opis"),"Slide to open","Opening","Ready")
const vrati=()=>{kl.classList.remove("ceka","ok","vuce");kl.style.setProperty("--x","0px");naKliz(0)}
addEventListener("pageshow",()=>{smanji();vrati()})
kl.ondragstart=e=>e.preventDefault()
kl.onpointerdown=e=>{if(e.button||kl.classList.contains("ceka")||kl.classList.contains("ok"))return;vuk={x:e.clientX,d:0};kl.setPointerCapture(e.pointerId);kl.classList.add("vuce")}
kl.onpointermove=e=>{if(!vuk)return;vuk.d=Math.max(0,Math.min(kraj_(),e.clientX-vuk.x));kl.style.setProperty("--x",vuk.d+"px")}
kl.onpointerup=kl.onpointercancel=e=>{if(!vuk)return;const d=vuk.d;vuk=null;kl.classList.remove("vuce");if(d<kraj_()*.85||e.type=="pointercancel"){vrati();if(d<6){kl.classList.remove("hint");kl.offsetWidth;kl.classList.add("hint")}return}
kl.style.setProperty("--x",kraj_()+"px");kl.classList.add("ceka");naKliz(1);zuj(15);setTimeout(()=>{kl.classList.replace("ceka","ok");naKliz(2);zuj(25);setTimeout(()=>{if(kl.target){const a=document.createElement("a");a.href=kl.href;a.target="_blank";a.rel="noopener";a.click();setTimeout(vrati,900)}else location.href=kl.href},850)},900)}
kl.onclick=e=>{if(e.detail)e.preventDefault()} // tipkovnica i čitač ekrana otvaraju odmah
/* traka se savije ondje gdje je prst */
const tb=$(".tabs");tb.onpointerdown=e=>{const q=tb.getBoundingClientRect();tb.style.setProperty("--px",e.clientX-q.x+"px");tb.classList.add("pritisak");e.target.closest("a")?.classList.add("dig");zuj(6)}
for(const e of["pointerup","pointercancel"])addEventListener(e,()=>{tb.classList.remove("pritisak");tb.querySelector(".dig")?.classList.remove("dig")})
const plus=v=>{$("#plus").setAttribute("aria-expanded",v);$("#akcije").classList.toggle("vidi",v)}
$("#plus").onclick=()=>{plus($("#plus").getAttribute("aria-expanded")!="true");zuj(8)}
addEventListener("click",e=>{if(e.isTrusted&&!e.target.closest(".plus"))plus(false)});addEventListener("keydown",e=>{if(e.key=="Escape")plus(false)})
$("#akcije").onclick=e=>{if(e.target.closest("a"))plus(false)}
$(".prek").onclick=zvuk
/* u pozadini preglednik uspori tajmere pa bi glazba štucala; zato stane kad odeš s kartice */
document.addEventListener("visibilitychange",()=>{if(document.hidden&&pj.svira)zvuk()})
/* ---- globus: povuci ga da se okrene, dodirni državu da je označiš ---- */
const ku=$(".kugla"),ime=$(".ime-d"),moje=[];let hv=null
ku.onpointerdown=e=>{if(e.button||!sc?.naKugli(e.clientX,e.clientY))return;hv={x:e.clientX,y:e.clientY,put:0,t:e.timeStamp};sc.drzi(true);ku.setPointerCapture(e.pointerId);ku.classList.add("vuce")}
ku.onpointermove=e=>{if(!hv)return;const dx=e.clientX-hv.x,dy=e.clientY-hv.y;hv.put+=Math.hypot(dx,dy);sc.vuci(dx,e.pointerType=="touch"?0:dy,(e.timeStamp-hv.t)/1000);hv={...hv,x:e.clientX,y:e.clientY,t:e.timeStamp}}
ku.onpointercancel=()=>{hv=null;sc.drzi(false);ku.classList.remove("vuce")}
ku.onpointerup=e=>{if(!hv)return;const klik=hv.put<8;ku.onpointercancel();if(klik)oznaciDrzavu(e.clientX,e.clientY)}
const oznaciDrzavu=(x,y)=>{const d=sc.dodir(x,y);if(!d)return;zuj(d.bio?[10,30,14]:8);const k=moje.indexOf(d.ime);d.bio?moje.unshift(d.ime):k>=0&&moje.splice(k,1)
ime.textContent=d.bio?d.ime:`${d.ime}, removed`;const w=ime.offsetWidth/2,l=Math.max(w+8,Math.min(innerWidth-w-8,x));ime.animate([{transform:`translate(${l-w}px,${y-34}px) scale(.7)`,opacity:0},{transform:`translate(${l-w}px,${y-62}px)`,opacity:1,offset:.14},{transform:`translate(${l-w}px,${y-62}px)`,opacity:1,offset:.8},{transform:`translate(${l-w}px,${y-74}px)`,opacity:0}],{duration:1700,easing:"ease-out"})
d.bio?leti(x,y,$("#brojBio"),zbroji):zbroji()}
/* avion odleti u luku od države do brojača, iza njega ostaje trag, a broj se promijeni kad sleti */
const leti=(x,y,cilj,gotovo)=>{const q=cilj.getBoundingClientRect(),a=q.x+q.width/2,b=q.y+q.height/2,vx=(x+a)/2+(a<x?50:-50),vy=Math.min(y,b)-Math.max(90,Math.abs(a-x)*.3)
const put=Array.from({length:31},(_,i)=>{const n=i/30,k=n*n*(3-2*n),m=1-k,X=m*m*x+2*m*k*vx+k*k*a,Y=m*m*y+2*m*k*vy+k*k*b,r=Math.atan2(m*(vy-y)+k*(b-vy),m*(vx-x)+k*(a-vx))*180/Math.PI;return[`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`,r]})
for(let j=0;j<7;j++){const t=document.createElement("i");t.className=j?"trag":"avion";if(!j)t.innerHTML='<svg viewBox="0 0 24 24"><path d="M22 12c0-1-1-1.600-2.200-1.600H15L9.500 2.500H7.300L9.800 10.400H5.200L3.300 8H1.700l1.100 4-1.100 4h1.600l1.900-2.400h4.600L7.300 21.500h2.200L15 13.600h4.800C21 13.600 22 13 22 12z"/></svg>';document.body.append(t)
t.animate(put.map(([p,r],i)=>({transform:j?`${p} scale(${1-j*.12})`:`${p} rotate(${r.toFixed(1)}deg) scale(${(.5+Math.sin(Math.PI*i/30)*.9).toFixed(2)})`,opacity:i==0?0:j?i==30?0:.75-j*.09:1})),{duration:850,delay:j*50,fill:"both"}).onfinish=()=>{t.remove();if(!j)gotovo()}}}
const zbroji=()=>{kotac($("#brojBio"),""+moje.length);$("#rijecBio").textContent=moje.length==1?"country so far":"countries so far";$("#popisBio").textContent=moje.length?moje.join(", "):"Turn the globe and tap one you’ve visited.";const b=$(".bio");b.classList.remove("puk");b.offsetWidth;b.classList.add("puk")}
/* ---- ekrani Mytripsa: sami se izmjenjuju dok ne odabereš ---- */
let ekr=1,sam=true;const ekran=n=>{ekr=n;$$(".biraj button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.e==n));for(const g of[".ek-p",".ek-f"])$$(g+" img").forEach((x,k)=>x.classList.toggle("vidi",k==n-1))}
$$(".biraj button").forEach(b=>b.onclick=()=>{sam=false;ekran(+b.dataset.e);zuj(8)});ekran(1)
setInterval(()=>{if(sam&&!document.hidden&&$(".s-map").classList.contains("in"))ekran(ekr%3+1)},4200)
/* mobitel zna oduzeti grafičku memoriju stranici u pozadini; kad je vrati, scena se složi iznova s istim državama */
$(".scena").addEventListener("webglcontextlost",e=>e.preventDefault())
$(".scena").addEventListener("webglcontextrestored",()=>{sc=scena($(".scena"),mob(),sc.bio);tema(root.dataset.t);sc.velicina();naStupac()})
/* globus s tipkovnice: strelice okreću, Enter označi državu ispod nišana */
if(sc){ku.tabIndex=0;ku.setAttribute("role","application");ku.setAttribute("aria-label","Globe. Arrow keys turn it, Enter marks the country in the middle.")
const nisan=()=>{const[x,y]=sc.sredina(),q=ku.getBoundingClientRect();ku.style.setProperty("--nx",x-q.x+"px");ku.style.setProperty("--ny",y-q.y+"px")}
ku.onfocus=()=>{if(ku.matches(":focus-visible"))sc.drzi(true)};ku.onblur=()=>sc.drzi(false)
ku.onkeydown=e=>{const s={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key],[x,y,r]=sc.sredina();if(!s&&e.key!="Enter"&&e.key!=" ")return;e.preventDefault();nisan();ku.classList.add("tipke");s?sc.vuci(s[0]*r*.09,s[1]*r*.09,1):e.repeat||oznaciDrzavu(x,y)}}
requestAnimationFrame(n=>{zad=n;petlja(n)})
