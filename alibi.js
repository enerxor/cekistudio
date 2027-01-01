// Alibi: ploha na kojoj se crta ruta, a brojke idu za njom
import{$,$$,kotac,zuj,svakiKadar}from"./zajednicko.js?v=43"
const pl=$(".ploha"),ruta=$(".ruta"),sjaj=$(".sjaj"),start=$(".start"),trkac=$(".trkac"),{PI,sin,cos,hypot}=Math
/* izmišljene ulice u pozadini */
$(".ulice").innerHTML=[60,118,171,236,290,349].map((v,i)=>`<path d="M-10 ${v+i*4}Q${120+i*30} ${v-34+i*9} 410 ${v+22-i*6}"/><path d="M${v+i*3} -10Q${v+30-i*12} ${160+i*20} ${v-18+i*5} 410"/>`).join("")
const krug=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*2*PI))
const OBLICI={
srce:()=>krug(60,a=>[200+9.4*16*sin(a)**3,190-9.4*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]),
zvijezda:()=>Array.from({length:11},(_,i)=>{const r=i%2?68:160,a=i*PI/5-PI/2;return[200+r*cos(a),212+r*sin(a)]}),
osmica:()=>krug(60,a=>[200+160*cos(a)/(1+sin(a)**2),200+190*sin(a)*cos(a)/(1+sin(a)**2)])}
let tocke=[],duzina=0,put=0
const KM=.0085,TEMPO=340 // kilometara po točki plohe, sekundi po kilometru
const brojke=()=>{const km=duzina*KM,t=Math.round(km*TEMPO),h=t/3600|0,m=String((t/60|0)%60),sek=String(t%60).padStart(2,"0")
kotac($("#km"),km.toFixed(1));kotac($("#vrijeme"),h?`${h}:${m.padStart(2,"0")}:${sek}`:`${m}:${sek}`);kotac($("#kcal"),""+Math.round(km*77))}
const crtaj=()=>{let d=`M${tocke[0]}`;for(let i=1;i<tocke.length-1;i++){const[a,b]=tocke[i],[c,e]=tocke[i+1];d+=`Q${a} ${b} ${(a+c)/2} ${(b+e)/2}`}
d+=`L${tocke.at(-1)}`;ruta.setAttribute("d",d);sjaj.setAttribute("d",d);start.setAttribute("transform",`translate(${tocke[0]})`);duzina=ruta.getTotalLength()}
const oblik=o=>{tocke=OBLICI[o]();crtaj();put=0;brojke();ruta.animate([{strokeDasharray:`0 ${duzina}`},{strokeDasharray:`${duzina} 0`}],{duration:1400,easing:"ease-in-out"})
$$(".oblici button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.o==o))}
$$(".oblici button").forEach(b=>b.onclick=()=>{oblik(b.dataset.o);zuj(8)})
let crta=false
const gdje=e=>{const m=pl.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[Math.max(6,Math.min(394,p.x)),Math.max(6,Math.min(394,p.y))].map(x=>+x.toFixed(1))}
pl.onpointerdown=e=>{if(e.button)return;crta=true;pl.setPointerCapture(e.pointerId);pl.classList.add("crta");tocke=[gdje(e)];put=0;$$(".oblici button").forEach(b=>b.setAttribute("aria-pressed",false));zuj(6)}
pl.onpointermove=e=>{if(!crta)return;const p=gdje(e),z=tocke.at(-1);if(hypot(p[0]-z[0],p[1]-z[1])<7)return;tocke.push(p);crtaj();const km=(duzina*KM).toFixed(1);if(km!=pl.dataset.km){pl.dataset.km=km;brojke()}}
pl.onpointerup=pl.onpointercancel=()=>{if(!crta)return;crta=false;pl.classList.remove("crta");tocke.length<3?oblik("srce"):brojke()} // samo dodir nije ruta
oblik("srce")
/* trkač kruži po ruti */
svakiKadar.push((v,dt)=>{if(crta||Math.abs(v-1)>.9||!duzina)return;put=(put+dt*70)%duzina;const p=ruta.getPointAtLength(put);trkac.setAttribute("transform",`translate(${p.x} ${p.y})`)})
