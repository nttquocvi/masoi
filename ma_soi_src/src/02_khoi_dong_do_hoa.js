(function(){var ok=new WeakSet(),count=0,step=0,el=null;
window.msWarm=function(sc,hid){var all=sc.children.filter(function(o){return !o.isLight&&o.visible}),wait=all.filter(function(o){return !ok.has(o)});
var ld=document.getElementById('load');if(!step)step=Math.max(4,Math.ceil(wait.length/40));
if(!ld&&!el){el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#1c1648;color:#ffd36b;font:800 18px system-ui';document.body.appendChild(el);el.style.setProperty('visibility','visible','important')}
wait.slice(0,step).forEach(function(o){ok.add(o);count++});
var rest=wait.slice(step);rest.forEach(function(o){o.visible=false;hid.push(o)});
var pct=Math.floor(count/Math.max(1,count+rest.length)*100);if(ld){ld.dataset.real=1;ld.querySelector('i').style.width=pct+'%';ld.querySelector('b').textContent=pct+'%'}else if(el)el.textContent='Đang tải đồ họa '+pct+'%';
if(!rest.length&&(window.msDraws||0)>6){if(el)el.remove();window.msWarm=null}}})();