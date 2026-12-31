'use strict';
// Three quiet sounds, each at one moment you can see. Nothing goes on by itself, and nothing gets louder when you hurry.
// touch: your tap lands on the mushroom (a hand patting cloth) · veil: the veil lets go of the cap (an orange being peeled) · bell: you've found all eight (After Rain's own, worked out here, not a recording)
const sound=(()=>{
const FILES={touch:['touch-1','touch-2','touch-3'],veil:['veil-1','veil-2']},LEVEL={touch:.8,veil:1,bell:1};
const Au={A:null,out:null,got:{},on:true,last:{},veil:{n:0,t:-9,armed:true},now:null},quietPage=/[?&](clean|embed)\b/.test(location.search);
try{Au.on=localStorage.getItem('dailies-sound')!=='off'}catch{}
const db=x=>10**(x/20),live=new Set(),drop=(p,c=.04)=>{const t=Au.A.currentTime;live.delete(p);if(Au.now===p)Au.now=null;p.g.gain.cancelScheduledValues(t);p.g.gain.setTargetAtTime(0,t,c);try{p.s.stop(t+c*7)}catch{}},still=()=>Au.now&&drop(Au.now);
const nap=()=>{const A=Au.A;if(!A)return;for(const p of live){try{p.s.stop()}catch{}}live.clear();Au.now=null;A.suspend().then(()=>{if(Au.A===A)sndWake()}).catch(()=>{})};
function go(what,b,g,wait){const A=Au.A;if(live.size>1){const p=[...live].find(p=>p.what!=='bell');if(p)drop(p,.015)}const s=A.createBufferSource(),q=A.createGain(),p={s,g:q,what};s.buffer=b;q.gain.value=g*LEVEL[what];s.connect(q).connect(Au.out);s.start(A.currentTime+wait);live.add(p);s.onended=()=>{q.disconnect();live.delete(p);if(Au.now===p)Au.now=null};if(what==='veil')Au.now=p;return true}
function play(what,i,g,wait=0){const A=Au.A,b=Au.got[what]?.[i];if(quietPage||!Au.on||!A||!b||document.hidden)return false;if(A.state==='running')return go(what,b,g,wait);if(what==='veil')return false;const t0=performance.now();A.resume().then(()=>{if(Au.A===A&&Au.on&&!document.hidden&&performance.now()-t0<400)go(what,b,g,wait)}).catch(()=>{});return true}
// a tap: the recordings take turns. Quick taps get softer, and very quick ones stay silent
function sndTap(what){const t=performance.now()/1000,p=Au.last[what]||{t:-9,i:-1},gap=t-p.t;if(gap<.15)return;const l=(Au.got[what]||[]).map((b,i)=>i).filter(()=>true),i=l.find(i=>i>p.i)??l[0];if(play(what,i,gap<1?db(-6):1))Au.last[what]={t,i}}
// the card's own sound. You can't hear a spore, and the threads are in the ground, not on the mushroom: both stay silent
function sndCard(id,all){if(all){play('bell',0,1,.3);return}if(id!=='spores'&&id!=='threads')sndTap('touch')}
// the veil lets go once, as the slider passes that moment on the way to old age. Back and forth again, it gets softer
function sndLife(from,to,dt,card){const V=Au.veil;if(to<.36)V.armed=true;if(from>=.40&&to<.40)still();if(!(from<.41&&to>=.41)||!V.armed||!Au.A)return;const t=Au.A.currentTime;if(V.n&&t-V.t<3)return;V.armed=false;/* the second file is the short, softer one */const fast=(to-from)/Math.max(dt,.008)>.35;if(play('veil',fast?1:0,db((card?-6:0)-Math.min(8,V.n*4)))){V.n++;V.t=t}}
function sndMake(){const C=window.AudioContext||window.webkitAudioContext;if(quietPage||!C||Au.A)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}/* before the engine is made, or the iPhone's silent switch mutes the page */
 const A=Au.A=new C;Au.out=A.createGain();Au.out.gain.value=Au.on?1:0;Au.out.connect(A.destination);for(const k in FILES)FILES[k].forEach((f,i)=>fetch('snd/'+f+'.m4a?v=1').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>A.decodeAudioData(b)).then(b=>(Au.got[k]||=[])[i]=b).catch(()=>{}));Au.got.bell=[bowl(A)]}// without a file, that moment is silent
// After Rain's lowest bell: a soft tine over a small singing bowl, the same three notes and the same way of dying away
function bowl(A){const r=22050,n=r*4.2|0,b=A.createBuffer(1,n,r),x=b.getChannelData(0);for(const[f,v,a,d]of[[196,.03,.01,4.2],[541,.011,.006,2.2],[1058,.0035,.006,.9],[284,.016,.006,.05]]){const m=d*r|0,k=Math.log(.0004/v)/(d-a);for(let i=0;i<m;i++){const t=i/r;x[i]+=Math.sin(6.28319*f*t)*(t<a?v*t/a:v*Math.exp(k*(t-a)))}}return b}
function sndWake(){const A=Au.A;if(!A||!Au.on||document.hidden)return;clearTimeout(Au.k);const t=A.currentTime;Au.out.gain.cancelScheduledValues(t);Au.out.gain.setTargetAtTime(1,t,.03);if(A.state!=='running')A.resume().catch(()=>{})}
function sndOff(){const A=Au.A;if(!A)return;const t=A.currentTime;Au.out.gain.cancelScheduledValues(t);Au.out.gain.setTargetAtTime(0,t,.03);clearTimeout(Au.k);Au.k=setTimeout(()=>{if(!Au.on)nap()},250)}// a short fade: cutting off would click
function sndEnd(now){clearTimeout(Au.k);const A=Au.A;Au.A=null;Au.got={};Au.now=null;live.clear();if(!A)return;if(now)return void A.close().catch(()=>{});const t=A.currentTime;Au.out.gain.cancelScheduledValues(t);Au.out.gain.setTargetAtTime(0,t,.015);setTimeout(()=>A.close().catch(()=>{}),70)}
if(!quietPage){for(const e of['touchend','pointerup','click','keydown'])addEventListener(e,sndWake,{capture:true,passive:true});// never on finger-down: the iPhone doesn't count that
 document.addEventListener('visibilitychange',()=>{document.hidden?nap():sndWake()});
 const b=document.getElementById('bSound'),face=()=>{b.setAttribute('aria-pressed',Au.on);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${Au.on?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`};
 b.hidden=!(window.AudioContext||window.webkitAudioContext);face();b.onclick=()=>{Au.on=!Au.on;try{localStorage.setItem('dailies-sound',Au.on?'on':'off')}catch{}Au.on?sndWake():sndOff();face()}}
return{card:sndCard,life:sndLife,make:sndMake,end:sndEnd,flip:()=>document.getElementById('bSound').click(),get state(){return Au}}})();
