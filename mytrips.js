// MyTrips: globus koji se okreće i na kojem se označavaju države
import{$,s,kotac,zuj}from"./zajednicko.js?v=42"
/* ---- globus: povuci ga da se okrene, dodirni državu da je označiš ---- */
const ku=$(".kugla"),ime=$(".ime-d"),moje=[];let hv=null
ku.onpointerdown=e=>{if(e.button||!s.sc?.naKugli(e.clientX,e.clientY))return;hv={x:e.clientX,y:e.clientY,put:0,t:e.timeStamp};s.sc.drzi(true);ku.setPointerCapture(e.pointerId);ku.classList.add("vuce")}
ku.onpointermove=e=>{if(!hv)return;const dx=e.clientX-hv.x,dy=e.clientY-hv.y;hv.put+=Math.hypot(dx,dy);s.sc.vuci(dx,e.pointerType=="touch"?0:dy,(e.timeStamp-hv.t)/1000);hv={...hv,x:e.clientX,y:e.clientY,t:e.timeStamp}}
ku.onpointercancel=()=>{hv=null;s.sc.drzi(false);ku.classList.remove("vuce")}
ku.onpointerup=e=>{if(!hv)return;const klik=hv.put<8;ku.onpointercancel();if(klik)oznaciDrzavu(e.clientX,e.clientY)}
const oznaciDrzavu=(x,y)=>{const d=s.sc.dodir(x,y);if(!d)return;zuj(d.bio?[10,30,14]:8);const k=moje.indexOf(d.ime);d.bio?moje.unshift(d.ime):k>=0&&moje.splice(k,1)
ime.textContent=d.bio?d.ime:`${d.ime}, removed`;const w=ime.offsetWidth/2,l=Math.max(w+8,Math.min(innerWidth-w-8,x));ime.animate([{transform:`translate(${l-w}px,${y-34}px) scale(.7)`,opacity:0},{transform:`translate(${l-w}px,${y-62}px)`,opacity:1,offset:.14},{transform:`translate(${l-w}px,${y-62}px)`,opacity:1,offset:.8},{transform:`translate(${l-w}px,${y-74}px)`,opacity:0}],{duration:1700,easing:"ease-out"})
d.bio?leti(x,y,$("#brojBio"),zbroji):zbroji()}
/* avion odleti u luku od države do brojača, iza njega ostaje trag, a broj se promijeni kad sleti */
const leti=(x,y,cilj,gotovo)=>{const q=cilj.getBoundingClientRect(),a=q.x+q.width/2,b=q.y+q.height/2,vx=(x+a)/2+(a<x?50:-50),vy=Math.min(y,b)-Math.max(90,Math.abs(a-x)*.3)
const put=Array.from({length:31},(_,i)=>{const n=i/30,k=n*n*(3-2*n),m=1-k,X=m*m*x+2*m*k*vx+k*k*a,Y=m*m*y+2*m*k*vy+k*k*b,r=Math.atan2(m*(vy-y)+k*(b-vy),m*(vx-x)+k*(a-vx))*180/Math.PI;return[`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`,r]})
for(let j=0;j<7;j++){const t=document.createElement("i");t.className=j?"trag":"avion";if(!j)t.innerHTML='<svg viewBox="0 0 24 24"><path d="M22 12c0-1-1-1.600-2.200-1.600H15L9.500 2.500H7.300L9.800 10.400H5.200L3.300 8H1.700l1.100 4-1.100 4h1.600l1.900-2.400h4.600L7.300 21.500h2.200L15 13.600h4.800C21 13.600 22 13 22 12z"/></svg>';document.body.append(t)
t.animate(put.map(([p,r],i)=>({transform:j?`${p} scale(${1-j*.12})`:`${p} rotate(${r.toFixed(1)}deg) scale(${(.5+Math.sin(Math.PI*i/30)*.9).toFixed(2)})`,opacity:i==0?0:j?i==30?0:.75-j*.09:1})),{duration:850,delay:j*50,fill:"both"}).onfinish=()=>{t.remove();if(!j)gotovo()}}}
const zbroji=()=>{kotac($("#brojBio"),""+moje.length);$("#rijecBio").textContent=moje.length==1?"country so far":"countries so far";$("#popisBio").textContent=moje.length?moje.join(", "):"Turn the globe and tap one you’ve visited.";const b=$(".bio");b.classList.remove("puk");b.offsetWidth;b.classList.add("puk")}
/* globus s tipkovnice: strelice okreću, Enter označi državu ispod nišana */
if(s.sc){ku.tabIndex=0;ku.setAttribute("role","application");ku.setAttribute("aria-label","Globe. Arrow keys turn it, Enter marks the country in the middle.")
const nisan=()=>{const[x,y]=s.sc.sredina(),q=ku.getBoundingClientRect();ku.style.setProperty("--nx",x-q.x+"px");ku.style.setProperty("--ny",y-q.y+"px")}
ku.onfocus=()=>{if(ku.matches(":focus-visible"))s.sc.drzi(true)};ku.onblur=()=>s.sc.drzi(false)
ku.onkeydown=e=>{const p={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key],[x,y,r]=s.sc.sredina();if(!p&&e.key!="Enter"&&e.key!=" ")return;e.preventDefault();nisan();ku.classList.add("tipke");p?s.sc.vuci(p[0]*r*.09,p[1]*r*.09,1):e.repeat||oznaciDrzavu(x,y)}}
