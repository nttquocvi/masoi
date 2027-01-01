(function(){
try{vol=msA.v}catch(e){}
window.msSliders=function(){return [['v','Tổng'],['m','Nhạc'],['s','Hiệu ứng']].map(function(a){return '<div class="line snd" data-a="'+a[0]+'"><span>'+a[1]+'</span><input type="range" max="100" value="'+msA[a[0]]+'"><i>'+msA[a[0]]+'</i></div>'}).join('')};
function set(row,x){var k=row.dataset.a,i=row.querySelector('input'),r=i.getBoundingClientRect(),v=Math.round(Math.max(0,Math.min(1,(x-r.left)/r.width))*100);
i.value=v;row.querySelector('i').textContent=v;msA[k]=v;if(k==='v')vol=v;
var n=(window.msBus||{})[k];if(n)n.gain.value=v/100;
try{localStorage.setItem('msA',JSON.stringify(msA))}catch(e){}}
var d=null,raf;
addEventListener('pointerdown',function(e){cancelAnimationFrame(raf);var box=e.target.closest&&e.target.closest('#mm .scr.st .paper,#ig>div');if(!box)return;
d={id:e.pointerId,box:box,row:e.target.closest('.snd'),x:e.clientX,y:e.clientY,last:e.clientY,t:e.timeStamp,v:0,mode:''}},true);
addEventListener('pointermove',function(e){if(!d||e.pointerId!==d.id)return;
if(!d.mode){var dx=Math.abs(e.clientX-d.x),dy=Math.abs(e.clientY-d.y);if(Math.max(dx,dy)<5)return;d.mode=d.row&&dx>dy?'slide':'scroll'}
if(d.mode==='slide')return set(d.row,e.clientX);
var s=d.last-e.clientY;d.box.scrollTop+=s;d.v=.6*s/Math.max(8,e.timeStamp-d.t)+.4*d.v;d.last=e.clientY;d.t=e.timeStamp},true);
function up(e){if(!d||e.pointerId!==d.id)return;var o=d;d=null;
if(e.type==='pointerup'&&!o.mode&&o.row)set(o.row,e.clientX);
if(!o.mode)return;msDragT=Date.now();if(o.mode!=='scroll'||e.timeStamp-o.t>90)return;
var v=o.v,p=performance.now(),pos=o.box.scrollTop;(function glide(n){var t=Math.max(0,Math.min(32,(n||p)-p));p=n||p;pos=Math.max(0,Math.min(o.box.scrollHeight-o.box.clientHeight,pos+v*t));o.box.scrollTop=pos;v*=Math.pow(.95,t/16);if(Math.abs(v)>.02)raf=requestAnimationFrame(glide)})()}
addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)})();