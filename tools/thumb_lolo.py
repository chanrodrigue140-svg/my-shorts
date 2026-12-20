"""Thumbnail for the lolo video: title on top, a broken heart between them, an arrow at Lolo, a question at the bottom."""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
import math
im=Image.open('out/lolo_thumb-ref.png').convert('RGB')
im=ImageEnhance.Color(im).enhance(1.35); im=ImageEnhance.Contrast(im).enhance(1.12)
v=Image.new('L',(720,1280),0); vd=ImageDraw.Draw(v); vd.ellipse((-200,150,920,1500),fill=255); v=v.filter(ImageFilter.GaussianBlur(120))
dark=Image.new('RGB',(720,1280),(20,10,30)); im=Image.composite(im,dark,v.point(lambda x: int(90+x*165/255)))
ov=Image.new('RGBA',(720,480),(0,0,0,0)); od=ImageDraw.Draw(ov)
for i in range(480): od.line([(0,i),(720,i)],fill=(15,5,30,int(225*(1-i/480)**1.1)))
im.paste(ov,(0,0),ov)
d=ImageDraw.Draw(im); F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def line(t,y,size,fill,stroke='black',sw=None):
    f=ImageFont.truetype(F,size)
    while d.textlength(t,font=f)>690: size-=2; f=ImageFont.truetype(F,size)
    sw=sw or max(5,size//10); x=(720-d.textlength(t,font=f))/2
    d.text((x+5,y+6),t,font=f,fill='#000000',stroke_width=sw,stroke_fill='#000000')
    d.text((x,y),t,font=f,fill=fill,stroke_width=sw,stroke_fill=stroke)
line('65 TAON NANG MAGKASAMA',30,54,'white')
line('PINAGHIWALAY',95,140,'#F2C230',stroke='#3A2A10',sw=11)
line('SA OSPITAL!',255,90,'white')
def heart(cx,cy,s):
    return [(cx+16*math.sin(t)**3*s, cy-(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*s) for t in [2*math.pi*i/200 for i in range(200)]]
cx,cy,s=370,640,5.2; H=heart(cx,cy,s)
d.polygon([(x+5,y+6) for x,y in H],fill='#000000'); d.polygon(H,fill='#E8261E',outline='#000000',width=6)
zig=[(cx-4,cy-60),(cx+14,cy-30),(cx-12,cy-5),(cx+12,cy+22),(cx-6,cy+48),(cx+2,cy+80)]
d.line(zig,fill='#1A0A10',width=12,joint='curve'); d.line(zig,fill='#FFFFFF',width=4,joint='curve')
d.ellipse((cx-50,cy-45,cx-30,cy-25),fill='#FF9A9A')
tail=(650,320); tip=(615,450)
ang=math.atan2(tip[1]-tail[1],tip[0]-tail[0]); L=math.dist(tail,tip)
rot=lambda px,py:(tail[0]+px*math.cos(ang)-py*math.sin(ang), tail[1]+px*math.sin(ang)+py*math.cos(ang))
pts=[rot(*p) for p in [(0,-15),(L-50,-15),(L-50,-38),(L,0),(L-50,38),(L-50,15),(0,15)]]
d.polygon([(x+4,y+5) for x,y in pts],fill='#000000'); d.polygon(pts,fill='#E8261E',outline='#000000',width=5)
f=ImageFont.truetype(F,44); t='ANO ANG GINAWA NI LOLO?'
w=d.textlength(t,font=f); x=(720-w)/2; y=1125
d.rounded_rectangle((x-22,y-14,x+w+22,y+62),radius=18,fill='#E8261E',outline='#000000',width=5)
d.text((x,y),t,font=f,fill='white',stroke_width=4,stroke_fill='black')
im.save('out/lolo-thumbnail.png')
