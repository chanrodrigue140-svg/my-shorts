"""Thumbnail for the katok video: title on top, an arrow at the smiling neighbour, a question at the bottom."""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
import math
im=Image.open('out/katok_thumb-ref.png').convert('RGB')
im=ImageEnhance.Color(im).enhance(1.35); im=ImageEnhance.Contrast(im).enhance(1.12)
v=Image.new('L',(720,1280),0); vd=ImageDraw.Draw(v); vd.ellipse((-200,150,920,1500),fill=255); v=v.filter(ImageFilter.GaussianBlur(120))
dark=Image.new('RGB',(720,1280),(20,10,30)); im=Image.composite(im,dark,v.point(lambda x: int(90+x*165/255)))
ov=Image.new('RGBA',(720,480),(0,0,0,0)); od=ImageDraw.Draw(ov)
for i in range(480): od.line([(0,i),(720,i)],fill=(15,5,30,int(225*(1-i/330)**1.1) if i<330 else 0))
im.paste(ov,(0,0),ov)
d=ImageDraw.Draw(im); F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def line(t,y,size,fill,stroke='black',sw=None):
    f=ImageFont.truetype(F,size)
    while d.textlength(t,font=f)>690: size-=2; f=ImageFont.truetype(F,size)
    sw=sw or max(5,size//10); x=(720-d.textlength(t,font=f))/2
    d.text((x+5,y+6),t,font=f,fill='#000000',stroke_width=sw,stroke_fill='#000000')
    d.text((x,y),t,font=f,fill=fill,stroke_width=sw,stroke_fill=stroke)
line('BAWAL SUMAGOT PAG KUMATOK NG',28,52,'white')
line('ALAS TRES',88,150,'#F2C230',stroke='#3A2A10',sw=11)
line('KAHIT BOSES NG NANAY MO!',250,60,'white')
tail=(175,360); tip=(110,500)
ang=math.atan2(tip[1]-tail[1],tip[0]-tail[0]); L=math.dist(tail,tip)
rot=lambda px,py:(tail[0]+px*math.cos(ang)-py*math.sin(ang), tail[1]+px*math.sin(ang)+py*math.cos(ang))
pts=[rot(*p) for p in [(0,-15),(L-50,-15),(L-50,-38),(L,0),(L-50,38),(L-50,15),(0,15)]]
d.polygon([(x+4,y+5) for x,y in pts],fill='#000000'); d.polygon(pts,fill='#E8261E',outline='#000000',width=5)
f=ImageFont.truetype(F,36); t='SINO ANG KUMAKATOK?'; f=ImageFont.truetype(F,46)
w=d.textlength(t,font=f); x=(720-w)/2; y=1125
d.rounded_rectangle((x-22,y-14,x+w+22,y+62),radius=18,fill='#E8261E',outline='#000000',width=5)
d.text((x,y),t,font=f,fill='white',stroke_width=4,stroke_fill='black')
im.save('out/katok-thumbnail.png')
