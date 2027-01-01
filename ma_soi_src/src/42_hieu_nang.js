(function(){let o={fps:0,ms:0,ping:0,cull:1};try{Object.assign(o,JSON.parse(localStorage.getItem('msDbg')||'{}'))}catch(e){}
const N={fps:'FPS',ms:'ms',ping:'Ping',cull:'Culling'},txt=k=>N[k];window.msCull=!!o.cull;
window.msDbgBtns=()=>'<span style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">'+Object.keys(N).map(k=>'<button data-dbg="'+k+'" class="'+(o[k]?'on':'')+'">'+txt(k)+'</button>').join('')+'</span>';
const s=document.createElement('style');s.textContent='#ig>div{max-height:92%;overflow:auto}#perf{position:fixed;visibility:visible!important;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);transform:translateX(-50%);z-index:99999;pointer-events:none;background:#000b;color:#8dffb0;font:700 12px system-ui;padding:3px 10px;border-radius:8px;white-space:nowrap;display:none}';document.head.append(s);
const el=document.createElement('div');el.id='perf';el.style.setProperty('visibility','visible','important');document.body.append(el);
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dbg]');if(!b)return;e.stopPropagation();const k=b.dataset.dbg;o[k]=o[k]?0:1;b.className=o[k]?'on':'';b.textContent=txt(k);window.msCull=!!o.cull;try{localStorage.setItem('msDbg',JSON.stringify(o))}catch(e){}},true);
let drawn=0,n=0,last=performance.now(),from=last,worst=0;
(function tick(t){requestAnimationFrame(tick);t=t||performance.now();n++;worst=Math.max(worst,t-last);last=t;const d=t-from;if(d<500)return;
 const net=window.msNet,a=[];if(o.ping&&net&&net.ping)net.ping();
 if(o.fps)a.push('FPS '+Math.round(((window.msDraws||0)-drawn)*1000/d));if(o.ms)a.push((d/n).toFixed(1)+' ms (chậm nhất '+Math.round(worst)+')');
 if(o.ping)a.push(net&&net.pingMs!=null?'Ping '+net.pingMs+' ms':'Ping: chưa vào phòng');
 if((o.fps||o.ms)&&window.msStats)a.push(window.msStats[1]+' lệnh vẽ, ẩn '+(window.msCulled||0));
 drawn=window.msDraws||0;el.textContent=a.join('  |  ');el.style.display=a.length?'block':'none';n=0;from=t;worst=0})()})();