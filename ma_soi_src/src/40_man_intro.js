
(()=>{const i=document.getElementById('intro'),b=document.getElementById('go');
const ready=()=>{b.disabled=false;b.textContent='🐺 Vào làng'};
document.readyState==='complete'?ready():addEventListener('load',ready);
(()=>{let d=null,raf=0,block=0;
const find=t=>{for(let e=t;e&&e!==document.body;e=e.parentElement){if(e.classList.contains('avg')||e.classList.contains('cardsrv'))return;if(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e}};
addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);d=null;block=0;if(e.target.closest('input,#joy'))return;const el=find(e.target);if(!el)return;el.style.touchAction='none';el.style.scrollBehavior='auto';el.querySelectorAll('*').forEach(x=>x.style.touchAction='none');d={el,id:e.pointerId,y0:e.clientY,y:e.clientY,t:e.timeStamp,v:0,move:0}},true);
addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.move&&Math.abs(e.clientY-d.y0)<7)return;d.move=1;const dy=d.y-e.clientY;d.el.scrollTop+=dy;d.v=dy/Math.max(8,e.timeStamp-d.t);d.y=e.clientY;d.t=e.timeStamp;e.preventDefault();e.stopPropagation()},true);
const end=e=>{if(!d||e.pointerId!==d.id)return;const{el,move,t}=d;let v=e.timeStamp-t>80?0:d.v*16;d=null;if(!move)return;block=performance.now()+350;e.stopPropagation();const go=()=>{if(Math.abs(v)<.5)return;el.scrollTop+=v;v*=.94;raf=requestAnimationFrame(go)};go()};
addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
addEventListener('click',e=>{if(performance.now()<block){e.preventDefault();e.stopImmediatePropagation()}},true)})();
b.onclick=()=>{i.classList.add('open');setTimeout(()=>i.remove(),2300)}})();
