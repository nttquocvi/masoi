from pathlib import Path
p=Path('index.html')
s=p.read_text(encoding='utf-8')
needle='document.body.appendChild(f);'
if s.count(needle)!=1:
    raise SystemExit(f'expected exactly one iframe append marker, got {s.count(needle)}')
inject = """\nf.addEventListener('load',function(){try{var d=f.contentDocument;if(!d||d.getElementById('ms-animation-sync-loader'))return;var x=d.createElement('script');x.id='ms-animation-sync-loader';x.src=new URL('animation-sync.js',location.href).href;d.head.appendChild(x)}catch(e){console.error('Animation sync loader',e)}});"""
s=s.replace(needle, needle + inject, 1)
p.write_text(s,encoding='utf-8')
print('Injected animation-sync loader into srcdoc iframe')
