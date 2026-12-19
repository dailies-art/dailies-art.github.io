// Walk-through test for guided lessons: plays every scene step by step and records, per step heading,
// its gesture icon, whether a progress list shows, how fast the next thing glows, and what covers it.
// Run in WebKit through the page's __ca.ev hook: ?tag=NAME; screenshots go to D. Report with the rules in SKILL.md.
const wait=ms=>new Promise(r=>setTimeout(r,ms)), log=m=>webkit.messageHandlers.q.postMessage(String(m)), E=__ca.ev, Q=new URLSearchParams(location.search), TAG=Q.get('tag'), D=(Q.get('out')||'shots/wt/')+TAG+'-';
const errs=[]; window.addEventListener('error',e=>{errs.push(e.message+' @'+e.lineno); log('ERR '+e.message+' @'+e.lineno);});
const $=s=>document.querySelector(s), vis=el=>{ if(!el) return false; const r=el.getBoundingClientRect(), cs=getComputedStyle(el); return r.width>2&&r.height>2&&cs.visibility!=='hidden'&&+cs.opacity>.15&&cs.display!=='none'; };
const rect=s=>{ const el=$(s); return el&&vis(el)?el.getBoundingClientRect():null; };
const within=(p,r,pad=0)=>r&&p[0]>r.left-pad&&p[0]<r.right+pad&&p[1]>r.top-pad&&p[1]<r.bottom+pad;
const glowAt=()=>{ for (const s of ['#goal','#dot']) { const el=$(s); if (el && el.classList.contains('on') && +getComputedStyle(el).opacity>.2) { const r=el.getBoundingClientRect(); return [Math.round(r.left+r.width/2), Math.round(r.top+r.height/2), s]; } } return null; };
const head=()=>{ const h=$('#say h2'); return h? h.textContent.trim() : ''; };
await wait(3000); E("say = (o => function (...a) { KSP = false; return o.apply(this, a); })(say)"); document.body.classList.add('started'); const N=E('SC.length'); const out=[], won={}; let shot=0;
for (let i=0;i<N;i++) {
  E('KSP=false'); E('go('+i+')'); await wait(2600); let last='', t0=performance.now(), seen=0, glowT=null, rec=null; const tEnd=performance.now()+50000; log('scene '+i);
  while (performance.now()<tEnd) {
    if (E('ST.i')!==i || E('!!ST.win')) break;
    const h=head(), goB=$('#bGo'), goVis=goB&&!goB.hidden&&vis(goB);
    if (h!==last) { if (rec) { out.push(rec); log('H '+JSON.stringify(rec)); } last=h; t0=performance.now(); glowT=null; E('KSP=false');
      const say=$('#say'); rec={ i, h, g: say?say.dataset.g||'':'', todo: vis($('#todo')), glow:null, under:[], btn: goVis?goB.textContent.trim():'' };
      if (shot<40) { log('!snap '+D+(shot++)+'.png'); await wait(250); } }
    const g=glowAt(); const el=performance.now()-t0;
    if (g && rec.glow===null) { rec.glow=Math.round(el); const sr=rect('#say'); const ctl=['#cL','#cP','#cW','#cR','#bMenu','#hud','#brand'].map(rect);
      if (within(g,sr,4)) rec.under.push('words'); ctl.forEach((r,k)=>{ if(within(g,r,4)) rec.under.push(['left controls','pace','watch','right controls','menu','stars','brand'][k]); });
      if (g[0]<12||g[1]<12||g[0]>innerWidth-12||g[1]>innerHeight-12) rec.under.push('off screen'); }
    if (goVis) { if (!rec.btn) rec.btn=goB.textContent.trim(); if (el>900) { goB.click(); await wait(500); continue; } }
    else if (el>2300 && (rec.glow!==null || el>4500)) E('KSP=true');
    await wait(150);
  }
  // a scene is done when it is won, or, for scenes that end without the big star (Heart's Beat and Round trip), when its star is kept
  if (rec) out.push(rec); won[i]=E('!!ST.win || !!(typeof J !== "undefined" && J.stars && SC['+i+'] && J.stars[SC['+i+'].id])'); E('KSP=false');
}
log('RES '+JSON.stringify({out, errs, won})); const nd=Object.keys(won).filter(k=>!won[k]); log(nd.length?'NOT DONE '+nd.join(','):'ALL DONE'); return 'ok';
