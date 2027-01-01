# Ghép src/ + assets/ thành 1 file HTML. Chạy: python build.py
import re,os,json,base64
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read=lambda p:open(p,encoding='utf8',newline='').read()
MIME={'jpg':'image/jpeg','svg':'image/svg+xml','mp3':'audio/mpeg'}
def data(m):
    n=m[1];e=n.rsplit('.',1)[1]
    t=MIME.get(e) or ('audio/' if e in('ogg','wav') else 'font/' if e.startswith('woff') else 'image/')+e
    return 'data:'+t+';base64,'+base64.b64encode(open('assets/'+n,'rb').read()).decode()
fill=lambda t:re.sub(r'@@A:([\w.]+)@@',data,re.sub(r'@@F:([\w.]+)@@',lambda m:read('src/'+m[1]),t))
game=json.dumps(fill(read('src/trang_game.html')),ensure_ascii=False).replace('</','<\\/')
out=fill(read('src/vo_ngoai.html')).replace('@@GAME@@',game)
open('MA_SOI_NHAP_VAI.html','w',encoding='utf8',newline='').write(out)
print('Xong: MA_SOI_NHAP_VAI.html')
