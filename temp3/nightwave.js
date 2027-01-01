// Nightwave: stihovi, statistika, teme i klizač
import{$,$$,root,mob,s,svakiKadar,poslijeScene,broji,valjak,rastegni,zuj,oboji}from"./zajednicko.js?v=40"
import{pjesma,STIHOVI,KORAK,TAKT,TRAJANJE}from"./pjesma.js?v=40"
const dva=n=>String(n).padStart(2,"0")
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
let sek=-1;const vrijeme=()=>{const t=pj.mjesto();if((t*4|0)==sek)return;sek=t*4|0;$$(".np-bar i").forEach(x=>x.style.setProperty("--s",(t/TRAJANJE).toFixed(4)));$$(".poz").forEach(x=>x.textContent=sat(t));$$(".ost").forEach(x=>x.textContent="-"+sat(TRAJANJE-t))}
const PAL=$$(".chip").map(c=>{const b=[...c.querySelectorAll("i")].map(x=>x.style.backgroundColor);return{dark:b[0],main:b[1],light:b[2],accent:b[3]}})
const tema=t=>{root.dataset.t=t;oboji(PAL[t])}
$$(".chip input").forEach((c,n)=>{c.checked=n==root.dataset.t;c.onchange=()=>{try{localStorage.tema=n}catch{}tema(n)}})
tema(root.dataset.t)
const stat=$(".s-stats");let visina=0;new ResizeObserver(()=>visina=stat.offsetHeight).observe(stat)
// visok dio se na malom ekranu odskrola, a kutijica ide sa stupcem
svakiKadar.push((v,dt,vrh)=>{stihovi();vrijeme();if(s.sc)s.sc.pomak=v>=2&&v<3?Math.max(Math.min(0,innerHeight-visina),vrh[2]-scrollY):0})
const PERIOD=[["week",533,114,16,[["M",64],["T",48],["W",95],["T",71],["F",88],["S",112],["S",55]]],["month",2318,486,71,[["1st",498],["2nd",612],["3rd",574],["4th",634]]]]
const naRazd=valjak($("#razd"),"week","month")
const puni=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],hm=v=>v<60?v+"m":`${v/60|0}h ${v%60}m`
const naStupac=()=>{const b=$('.graf [aria-pressed="true"]');if(!b)return;const g=$(".graf"),i=b.querySelector("i");s.sc?.naStupac(g.offsetLeft+b.offsetLeft+b.offsetWidth/2,g.offsetTop+b.offsetTop+i.offsetTop,Math.min(b.offsetWidth*(mob()?2:2.1),mob()?110:260))}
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
poslijeScene.push(naStupac)
const kl=$(".klizac"),kraj_=()=>kl.offsetWidth-64;let vuk=null
const naKliz=valjak($(".klizac .opis"),"Slide to open","Opening","Ready")
const vrati=()=>{kl.classList.remove("ceka","ok","vuce");kl.style.setProperty("--x","0px");naKliz(0)}
addEventListener("pageshow",vrati)
kl.ondragstart=e=>e.preventDefault()
kl.onpointerdown=e=>{if(e.button||kl.classList.contains("ceka")||kl.classList.contains("ok"))return;vuk={x:e.clientX,d:0};kl.setPointerCapture(e.pointerId);kl.classList.add("vuce")}
kl.onpointermove=e=>{if(!vuk)return;vuk.d=Math.max(0,Math.min(kraj_(),e.clientX-vuk.x));kl.style.setProperty("--x",vuk.d+"px")}
kl.onpointerup=kl.onpointercancel=e=>{if(!vuk)return;const d=vuk.d;vuk=null;kl.classList.remove("vuce");if(d<kraj_()*.85||e.type=="pointercancel"){vrati();if(d<6){kl.classList.remove("hint");kl.offsetWidth;kl.classList.add("hint")}return}
kl.style.setProperty("--x",kraj_()+"px");kl.classList.add("ceka");naKliz(1);zuj(15);setTimeout(()=>{kl.classList.replace("ceka","ok");naKliz(2);zuj(25);setTimeout(()=>{if(kl.target){const a=document.createElement("a");a.href=kl.href;a.target="_blank";a.rel="noopener";a.click();setTimeout(vrati,900)}else location.href=kl.href},850)},900)}
kl.onclick=e=>{if(e.detail)e.preventDefault()} // tipkovnica i čitač ekrana otvaraju odmah
