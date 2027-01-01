// MyDays: rečenica se pretvori u upis, a podsjetnik se ponavlja dok ga ne potvrdiš. Svi upisi su izmišljeni.
import{$,$$,valjak,zuj}from"./zajednicko.js?v=43"
const UPISI=[["Dentist",["When","Tuesday at 17:00"],["Reminds me","1 hour before"],["Repeats","Just once"]],["Drink water",["When","8:00 to 22:00"],["Reminds me","On time"],["Repeats","Every 2 hours"]],["Take vitamins",["When","9:00"],["Reminds me","Every 10 minutes until done"],["Repeats","Every day"]]]
/* sva tri upisa su stalno u stranici, mijenjaju se samo mjesta */
const mj=$(".upisi");mj.innerHTML=UPISI.map(([n,...r])=>`<div class="upis staklo"><p class="br">Saved by Claude</p><h3>${n}</h3><dl>${r.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div>`).join("")
const g=$$("#recenice button"),biraj=n=>{g.forEach((b,k)=>b.setAttribute("aria-pressed",k==n));[...mj.children].forEach((u,k)=>{u.classList.toggle("vidi",k==n);u.classList.toggle("prije",k<n);u.setAttribute("aria-hidden",k!=n)})}
let sam=true,i=0;g.forEach((b,k)=>b.onclick=()=>{sam=false;biraj(k);zuj(8)});biraj(0)
setInterval(()=>{if(sam&&!document.hidden&&$(".s-say").classList.contains("in"))biraj(i=(i+1)%3)},4200)
/* hrpa obavijesti: najnovija je naprijed, starije se povlače; gumb ih sve zatvori */
const SATI=["9:00","9:10","9:20","9:30"],hr=$(".hrpa");hr.innerHTML=SATI.map(s=>`<div class="obav staklo"><svg class="ik"><use href="#i-nag"/></svg><p><b>Take vitamins</b><span>${s}</span></p></div>`).join("")+`<div class="kraj"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.500 12.300l3.200 3.200L16.500 9"/></svg></div>`
const naGumb=valjak($("#gotovo .vlj"),"Done","Start again");let n=0,gotovo=false
const slozi=()=>{[...hr.children].slice(0,4).forEach((o,k)=>{const d=n-1-k;o.style.setProperty("--d",Math.max(0,d));o.classList.toggle("vidi",!gotovo&&d>=0)});hr.classList.toggle("gotovo",gotovo);naGumb(gotovo?1:0)}
slozi();setInterval(()=>{if(gotovo||n>3||document.hidden||!$(".s-nag").classList.contains("in"))return;n++;slozi()},1300)
$("#gotovo").onclick=()=>{gotovo=!gotovo;if(!gotovo)n=0;slozi();zuj(gotovo?[10,30,14]:8)}
