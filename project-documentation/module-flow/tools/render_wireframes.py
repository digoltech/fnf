"""Regenerate the documented flow diagrams and functional wireframes from editable JSON."""
import json
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
FONT_DIR=Path('C:/Windows/Fonts')
def font(size, bold=False):
    candidates=[FONT_DIR/('arialbd.ttf' if bold else 'arial.ttf'),Path('/usr/share/fonts/truetype/dejavu')/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate),size)
    return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf',size)
INK='#223343'; MUTED='#56697a'; TEAL='#087e77'; RULE='#c9d6dc'; BG='#f2f6f7'; PAPER='#ffffff'
def wrap_px(d,text,ft,max_width):
    lines=[]; current=''
    for word in text.split():
        trial=(current+' '+word).strip()
        if d.textlength(trial,font=ft)>max_width and current:
            lines.append(current); current=word
        else: current=trial
    if current: lines.append(current)
    return lines
def write_wrapped(d,point,text,ft,color,width,maximum=None,line_height=None):
    x,y=point; lines=wrap_px(d,text,ft,width)
    if maximum and len(lines)>maximum:
        lines=lines[:maximum]
        while d.textlength(lines[-1]+'…',font=ft)>width: lines[-1]=lines[-1][:-1]
        lines[-1]+='…'
    lh=line_height or ft.size+6
    for line in lines:
        d.text((x,y),line,font=ft,fill=color); y+=lh
    return y
def box(d,xy,fill=PAPER,outline=RULE,radius=10):
    d.rounded_rectangle(xy,radius,fill=fill,outline=outline,width=2)
def arrow(d,x0,y0,x1,y1):
    d.line((x0,y0,x1,y1),fill=TEAL,width=4)
    d.polygon([(x1,y1),(x1-12,y1-8),(x1-12,y1+8)],fill=TEAL)

def screen_items(text):
    parts=re.split(r',\s*|\s*→\s*|\s*/\s*',text)
    if len(parts)==1: parts=re.split(r'\s+and\s+',text,maxsplit=2)
    return [p.strip().capitalize() if p.islower() else p.strip() for p in parts if p.strip()]

def draw_asset(flow,module_number,dest):
    img=Image.new('RGB',(1440,820),PAPER)
    d=ImageDraw.Draw(img)
    d.text((32,22),f'{flow["id"]}  {flow["title"]}',font=font(31,True),fill=INK)
    d.text((32,66),'User journey — successful path',font=font(21,True),fill=MUTED)
    anchors=[]
    # Four steps drawn as cards and explicit arrows. Step captions remain short and readable.
    for j,(screen,action,system) in enumerate(flow['steps']):
        x=32+j*350
        box(d,(x,103,x+318,231),fill=BG)
        d.text((x+13,116),f'{j+1:02}',font=font(20,True),fill=TEAL)
        write_wrapped(d,(x+52,115),screen,font(19,True),INK,250,2)
        write_wrapped(d,(x+13,167),action,font(17),MUTED,292,3)
        anchors.append(x)
        if j<len(flow['steps'])-1: arrow(d,x+321,167,x+346,167)
    box(d,(32,245,1400,303),fill='#edf6f3',outline='#9ccac2')
    d.text((46,261),'Exception path',font=font(18,True),fill=TEAL)
    write_wrapped(d,(190,261),flow['exception'][0]+' → '+flow['exception'][1],font(17),INK,1190,2)
    d.text((32,324),'Proposed screen wireframe — primary workspace',font=font(21,True),fill=MUTED)
    outer=(32,362,1400,792)
    box(d,outer,fill=BG)
    d.rectangle((34,365,1398,413),fill='#e2e9ec')
    d.text((52,377),'fnF   /   '+flow['steps'][0][0]+'   /   '+flow['steps'][1][0],font=font(20,True),fill=INK)
    d.text((1198,378),'Workspace v',font=font(18),fill=MUTED)
    # Left navigation, center working area, right inspector. The labels are flow-specific.
    sidebar=(48,429,314,719); center=(328,429,973,719); right=(987,429,1384,719)
    for xy in (sidebar,center,right): box(d,xy,fill=PAPER,radius=7)
    d.text((63,443),'Navigation',font=font(19,True),fill=INK)
    d.text((345,443),'Working area',font=font(19,True),fill=INK)
    d.text((1003,443),'Details and status',font=font(19,True),fill=INK)
    groups=flow['wireframe']
    for (x0,y0,x1,y1), group in [(sidebar,groups[0]),(center,groups[1]),(right,groups[2])]:
        parts=screen_items(group)
        y=479
        # Compact navigation rows keep longer menus visible in the same screen.
        compact_font=font(16)
        if len(parts)>4 and len(parts)<=9 and all(d.textlength(item,font=compact_font)<=x1-x0-45 for item in parts):
            for i,item in enumerate(parts):
                box(d,(x0+13,y,x1-13,y+22),fill=('#def2ed' if i==0 else BG),outline=RULE,radius=4)
                d.text((x0+22,y+3),item,font=font(16,i==0),fill=INK)
                y+=26
            continue
        for i,item in enumerate(parts):
            if y>=y1-32: break
            lines=wrap_px(d,item,font(19, i==0),x1-x0-45)
            space=min(3,len(lines))*24+17
            if y+space>y1-11: space=y1-11-y
            if space<31: break
            box(d,(x0+13,y,x1-13,y+space),fill=('#def2ed' if i==0 else BG),outline=RULE,radius=5)
            write_wrapped(d,(x0+22,y+8),item,font(19,i==0),INK,x1-x0-45,min(3,max(1,(space-10)//24)),24)
            y+=space+10
    d.line((48,734,1384,734),fill=RULE,width=2)
    d.text((52,751),'Actions',font=font(18,True),fill=MUTED)
    x=219
    for i,action in enumerate(groups[3].split(' · ')):
        w=int(d.textlength(action,font=font(17,True)))+36
        if x+w>1370: break
        box(d,(x,744,x+w,778),fill=TEAL if i==len(groups[3].split(' · '))-1 else PAPER,outline=TEAL)
        d.text((x+18,751),action,font=font(17,True),fill=PAPER if i==len(groups[3].split(' · '))-1 else TEAL)
        x+=w+11
    img.save(dest,optimize=True)


if __name__=='__main__':
    source=json.loads((ROOT/'tools'/'wireframe-source.json').read_text(encoding='utf-8'))
    target=ROOT/'assets'
    target.mkdir(exist_ok=True)
    for filename,flow in source.items():
        draw_asset(flow,0,target/filename)
    print(f'Rendered {len(source)} flow/wireframe images.')
