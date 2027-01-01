(function(){var seen={};
function show(e){var t=String(e&&(e.stack||e.message)||e).slice(0,600);if(seen[t])return;seen[t]=1;var d=document.createElement('pre');d.style.cssText='position:fixed;left:8px;right:8px;top:8px;max-height:60vh;overflow:auto;z-index:100000;background:#222;color:#ffd36b;padding:10px;border-radius:10px;font:12px monospace;white-space:pre-wrap;word-break:break-all';d.textContent='CHI TIẾT LỖI (chụp màn hình gửi lại, chạm để đóng)\n'+t;d.onclick=function(){d.remove()};(document.body||document.documentElement).appendChild(d)}
var map=new WeakMap();function wrap(f){if(typeof f!=='function')return f;var w=map.get(f);if(!w){w=function(){try{return f.apply(this,arguments)}catch(e){show(e)}};map.set(f,w)}return w}
['setTimeout','setInterval','requestAnimationFrame'].forEach(function(n){var o=window[n];window[n]=function(f){var a=[].slice.call(arguments);a[0]=wrap(f);return o.apply(window,a)}});
var P=EventTarget.prototype,add=P.addEventListener,rm=P.removeEventListener;
P.addEventListener=function(t,f,o){return add.call(this,t,t==='error'?f:wrap(f),o)};
P.removeEventListener=function(t,f,o){return rm.call(this,t,typeof f==='function'&&map.get(f)||f,o)};
['onclick','onpointerdown','onpointerup'].forEach(function(n){var d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,n);if(!d)return;var raw=new WeakMap();Object.defineProperty(HTMLElement.prototype,n,{configurable:true,get:function(){return raw.get(this)||d.get.call(this)},set:function(f){raw.set(this,f);d.set.call(this,wrap(f))}})});
})()