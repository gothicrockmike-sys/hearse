# Draws the Hearse mark at every size Windows asks for. Small sizes drop detail and get thicker lines, so they stay readable.
import struct,io
from playwright.sync_api import sync_playwright
from PIL import Image
def svg(n):
 small=n<=24;sw=15 if small else 11 if n<=48 else 8.5
 c='M43 6H85L118 46 99 122H29L10 46Z'
 inner='' if small else '<path d="M49.5 18.5H78.5L104 49.5 89.5 110H38.5L24 49.5Z" fill="none" stroke="#f9a8c4" stroke-opacity=".32" stroke-width="2"/>'
 cy=60 if small else 53;r=29 if small else 25
 clock=f'<circle cx="64" cy="{cy}" r="{r}" fill="#fff"/><path d="M64 {cy}V{cy-r}A{r} {r} 0 0 1 {64+r*.866:.2f} {cy+r*.5:.2f}Z" fill="#ffc83d"/><path d="M64 {cy-r*.68:.1f}V{cy}L{64+r*.52:.1f} {cy+r*.3:.1f}" fill="none" stroke="#1d1130" stroke-width="{8 if small else 5.6}" stroke-linecap="round" stroke-linejoin="round"/>'
 cross='' if small else '<path d="M60.5 86H67.5V91.5H73V98H67.5V108H60.5V98H55V91.5H60.5Z" fill="#f9a8c4"/>'
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="{n}" height="{n}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1c5c"/><stop offset="1" stop-color="#130a22"/></linearGradient><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc3d8"/><stop offset="1" stop-color="#ee7fa8"/></linearGradient></defs><path d="{c}" fill="url(#g)" stroke="url(#e)" stroke-width="{sw}" stroke-linejoin="round"/>{inner}{clock}{cross}</svg>'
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
 open('hearse.ico','wb').write(out+b''.join(blobs));open('hearse.svg','w').write(svg(128))
 W=Image.new('RGB',(860,280),(32,32,38));x=8
 for n in S[::-1]:W.paste(ims[n],(x,8),ims[n]);x+=n+10
 x=280
 for n in (16,20,24,32):
  j=ims[n].resize((n*4,n*4),Image.NEAREST);W.paste(j,(x,146),j);x+=n*4+12
 W.save('icon-sizes.png');chk=Image.open('hearse.ico');print(sorted(chk.info['sizes']),len(out)+sum(map(len,blobs)));[chk.ico.getimage(s).load() for s in chk.info['sizes']]
