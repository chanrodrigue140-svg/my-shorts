"""Puts the names on the three cast sheets: out/karakter_stills/s_000{0,2,4}.jpg -> out/karakter-1..3.png"""
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
A=[('JUN',-.74,0),('ATE BEA',.74,0),('BUNSO',-.74,1),('KUYA MIGS',.74,1),('NANAY ROSA',-1.12,2),('TATAY RAMON',0,2),('MANG BERTO',1.1,2)]
B=[('LOLA MERING',-.74,0),('LOLO BEN',.74,0),('ALING NENA',-.74,1),('VICTOR',.74,1),('MAAM SANTOS',-.74,2),('DOK REYES',.74,2)]
C=[(t,(i%3-1)*1.06,i//3) for i,t in enumerate(['MASAYA','TUMATAWA','GALIT','UMIIYAK','GULAT','MAYABANG','NAG-AALALA','NAHIHIYA','KINIKILIG'])]
S=1280/6.05   # pixels per metre at the shelf front
n=1
for k,(P,num) in enumerate([(A,1),(B,1),(C,0)]):
    im=Image.open(f'out/karakter_stills/s_{k*2:04d}.jpg').convert('RGB'); d=ImageDraw.Draw(im)
    for t,x,r in P:
        s=f'{n}. {t}' if num else t; n+=num; f=ImageFont.truetype(F,19 if (len(P)==9 or r==2 and len(P)==7) else 26)
        w=d.textlength(s,font=f); X=min(max(360+x*S*1.02,w/2+14),706-w/2); Y=640+(2.75-[4,2,0][r]+.14)*S*1.0; h=f.size
        d.rounded_rectangle((X-w/2-12,Y-h/2-7,X+w/2+12,Y+h/2+9),12,fill='#1A1420'); d.text((X-w/2,Y-h/2-2),s,font=f,fill='#FFD24A')
    im.save(f'out/karakter-{k+1}.png')
