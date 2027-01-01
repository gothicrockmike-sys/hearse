# Draws the Paceline mark at every size Windows asks for. Small sizes drop detail and get thicker lines, so they stay readable.
import struct,io
from playwright.sync_api import sync_playwright
from PIL import Image
def svg(n):
 small=n<=24;sw=13 if small else 9.5 if n<=48 else 8
 cy=70;r=46 if small else 47;ri=r-sw/2-(4 if small else 7)
 top='<path d="M50 6H78V17H70V25H58V17H50Z" fill="#e8edf5"/>'+('' if small else '<path d="M99 24 108 33" stroke="#e8edf5" stroke-width="9" stroke-linecap="round"/>')
 a=f'<circle cx="64" cy="{cy}" r="{r}" fill="#101318" stroke="url(#e)" stroke-width="{sw}"/>'
 w=f'<path d="M64 {cy}V{cy-ri:.1f}A{ri:.1f} {ri:.1f} 0 0 1 {64+ri*.866:.2f} {cy+ri*.5:.2f}Z" fill="#ffc83d"/>'
 h=f'<path d="M64 {cy-ri*.78:.1f}V{cy}L{64+ri*.6:.1f} {cy+ri*.346:.1f}" fill="none" stroke="#fff" stroke-width="{10 if small else 7}" stroke-linecap="round" stroke-linejoin="round"/>'
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="{n}" height="{n}"><defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa9ff"/><stop offset="1" stop-color="#2468d6"/></linearGradient></defs>{top}{a}{w}{h}</svg>'
S=[16,20,24,32,40,48,64,96,128,256]
if __name__=='__main__':
 ims={}
 with sync_playwright() as p:
  b=p.chromium.launch()
  for n in S:
   g=b.new_page(viewport=dict(width=n,height=n));g.set_content('<body style="margin:0;background:transparent"><style>svg{display:block}</style>'+svg(n));ims[n]=Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA');g.close()
 def bmp(im):
  n=im.width;px=im.transpose(Image.FLIP_TOP_BOTTOM).tobytes('raw','BGRA');row=((n+31)//32)*4;a=im.transpose(Image.FLIP_TOP_BOTTOM).getchannel('A').load();m=bytearray(row*n)
  for y in range(n):
   for x in range(n):
    if a[x,y]==0:m[y*row+x//8]|=128>>(x%8)
  return struct.pack('<IiiHHIIiiII',40,n,2*n,1,32,0,len(px)+len(m),0,0,0,0)+px+bytes(m)
 blobs=[]
 for n in S:
  if n==256:
   o=io.BytesIO();ims[n].save(o,'PNG');blobs.append(o.getvalue())
  else:blobs.append(bmp(ims[n]))
 out=struct.pack('<HHH',0,1,len(S));off=6+16*len(S)
 for n,d in zip(S,blobs):out+=struct.pack('<BBBBHHII',n%256,n%256,0,0,1,32,len(d),off);off+=len(d)
 open('paceline.ico','wb').write(out+b''.join(blobs));open('paceline.svg','w').write(svg(128))
 W=Image.new('RGB',(860,280),(32,32,38));x=8
 for n in S[::-1]:W.paste(ims[n],(x,8),ims[n]);x+=n+10
 x=280
 for n in (16,20,24,32):
  j=ims[n].resize((n*4,n*4),Image.NEAREST);W.paste(j,(x,146),j);x+=n*4+12
 W.save('icon-sizes.png');chk=Image.open('paceline.ico');print(sorted(chk.info['sizes']),len(out)+sum(map(len,blobs)));[chk.ico.getimage(s).load() for s in chk.info['sizes']]
