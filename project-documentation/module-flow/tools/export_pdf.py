from pathlib import Path
from html import escape
from hashlib import sha256
import re
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, Preformatted, PageBreak, KeepTogether
import pymupdf

ROOT=Path(__file__).resolve().parents[1]
WINDOWS_FONTS=Path('C:/Windows/Fonts')
LINUX_FONTS=Path('/usr/share/fonts/truetype/dejavu')
font_paths={'Arial':('arial.ttf','DejaVuSans.ttf'),'ArialBold':('arialbd.ttf','DejaVuSans-Bold.ttf'),'ArialItalic':('ariali.ttf','DejaVuSans-Oblique.ttf'),'Consolas':('consola.ttf','DejaVuSansMono.ttf')}
for family,(windows,linux) in font_paths.items():
    candidate=WINDOWS_FONTS/windows if (WINDOWS_FONTS/windows).exists() else LINUX_FONTS/linux
    pdfmetrics.registerFont(TTFont(family,str(candidate)))
pdfmetrics.registerFontFamily('Arial',normal='Arial',bold='ArialBold',italic='ArialItalic',boldItalic='ArialBold')
W,H=A4
MARGIN=38
CONTENT=W-2*MARGIN
INK=colors.HexColor('#223343')
TEAL=colors.HexColor('#087e77')
MUTED=colors.HexColor('#526575')
RULE=colors.HexColor('#c9d6dc')
ROW=colors.HexColor('#f3f6f8')
LITE=colors.HexColor('#e2f2ef')
STYLES={
 'title':ParagraphStyle('DocTitle',fontName='ArialBold',fontSize=24,leading=28,textColor=INK,spaceAfter=13,keepWithNext=True),
 'h2':ParagraphStyle('Section',fontName='ArialBold',fontSize=16,leading=20,textColor=TEAL,spaceBefore=11,spaceAfter=9,keepWithNext=True),
 'h3':ParagraphStyle('Subsection',fontName='ArialBold',fontSize=12,leading=15,textColor=INK,spaceBefore=9,spaceAfter=6,keepWithNext=True),
 'feature':ParagraphStyle('Feature',fontName='ArialBold',fontSize=16,leading=20,textColor=TEAL,spaceBefore=3,spaceAfter=9,keepWithNext=True),
 'body':ParagraphStyle('Body',fontName='Arial',fontSize=10,leading=14,textColor=INK,spaceAfter=8,splitLongWords=True),
 'bullet':ParagraphStyle('Bullet',fontName='Arial',fontSize=10,leading=14,textColor=INK,spaceAfter=5,leftIndent=14,firstLineIndent=0,bulletIndent=1,splitLongWords=True),
 'feature_body':ParagraphStyle('FeatureBody',fontName='Arial',fontSize=9.8,leading=13,textColor=INK,spaceAfter=5,splitLongWords=True),
 'feature_bullet':ParagraphStyle('FeatureBullet',fontName='Arial',fontSize=9.8,leading=13,textColor=INK,spaceAfter=4,leftIndent=14,firstLineIndent=0,bulletIndent=1,splitLongWords=True),
 'th':ParagraphStyle('TableHead',fontName='ArialBold',fontSize=9,leading=12,textColor=colors.white,wordWrap='CJK',splitLongWords=True),
 'td':ParagraphStyle('Cell',fontName='Arial',fontSize=8.7,leading=12,textColor=INK,splitLongWords=True),
 'code':ParagraphStyle('Code',fontName='Consolas',fontSize=8.5,leading=12,textColor=INK,backColor=ROW,spaceAfter=9,borderPadding=7,allowWidows=True,allowOrphans=True),
 'caption':ParagraphStyle('Caption',fontName='ArialItalic',fontSize=8.5,leading=11,textColor=MUTED,spaceAfter=5),
}
LINK=re.compile(r'(?<!!)\[([^\]]+)\]\(([^)]+)\)')
def inline(s,md):
    chunks=[] 
    def hold(content):
        index=len(chunks); chunks.append(content); return f'QQMARK{index}QQ'
    def link(m):
        label, target=m.group(1),m.group(2)
        if target.startswith(('https://','http://')):
            url=target
        else:
            # Absolute local URI lets the doc viewer locate the file on the user's machine.
            filename, _, anchor=target.partition('#')
            path=(md.parent/filename).resolve() if filename else md.resolve()
            url=path.as_uri()+(f'#{anchor}' if anchor else '')
        return hold(f'<link href="{escape(url,quote=True)}" color="#087e77"><u>{escape(label)}</u></link>')
    s=LINK.sub(link,s)
    s=re.sub(r'`([^`]+)`',lambda m:hold(f'<font name="Consolas">{escape(m.group(1))}</font>'),s)
    s=escape(s).replace('\\|','|')
    s=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',s)
    s=re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)',r'<i>\1</i>',s)
    for i,item in enumerate(chunks): s=s.replace(f'QQMARK{i}QQ',item)
    return s

def para(s,style,md): return Paragraph(inline(s,md),STYLES[style])
def parse_row(line):
    return [x.strip() for x in re.split(r'(?<!\\)\|',line.strip()[1:-1])]
def table_widths(header):
    n=len(header); first=header[0].lower()
    if n==2:
        ratio=(.60,.40) if 'contract operation' in first or 'proposed operation' in first else (.27,.73)
    elif n==3:
        ratio=(.23,.33,.44) if 'screen' in first else (.24,.46,.30)
    elif n==4:
        ratio=(.26,.45,.11,.18) if first=='feature' else (.15,.46,.13,.26)
        if first=='module': ratio=(.44,.14,.15,.27)
    elif n==5: ratio=(.51,.11,.14,.12,.12)
    else: ratio=tuple(1/n for _ in range(n))
    return [CONTENT*x for x in ratio]

def make_table(rows,md):
    header=rows[0]; n=len(header)
    data=[[para(cell,'th' if i==0 else 'td',md) for cell in row] for i,row in enumerate(rows)]
    assert all(len(row)==n for row in data),(md,header)
    t=Table(data,colWidths=table_widths(header),repeatRows=1,hAlign='LEFT',splitByRow=True,splitInRow=True)
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),TEAL),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,ROW]),
        ('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),6),
        ('BOTTOMPADDING',(0,0),(-1,-1),6),('LEFTPADDING',(0,0),(-1,-1),7),
        ('RIGHTPADDING',(0,0),(-1,-1),7),('LINEBELOW',(0,0),(-1,0),1,TEAL),
        ('LINEBELOW',(0,1),(-1,-1),.3,RULE),
    ]))
    return t

def build(md):
    lines=md.read_text(encoding='utf-8-sig').splitlines()
    title=next((x[2:] for x in lines if x.startswith('# ')),md.stem)
    story=[]
    i=0
    def add_picture(target,alt,max_height=None):
        path=(md.parent/target).resolve()
        assert path.exists(),(md,path)
        p=Image(str(path))
        if max_height=='feature':
            max_height=min(385,max(305,p.imageHeight/4))
        elif max_height=='module':
            max_height=min(610,max(315,p.imageHeight/4))
        width=CONTENT*0.995
        height=p.imageHeight*width/p.imageWidth
        if max_height is not None and height>max_height:
            width*=max_height/height
            height=max_height
        p.drawWidth=width; p.drawHeight=height
        p.hAlign='CENTER'
        story.append(p);story.append(Spacer(1,7))
    in_feature=False
    first_feature=False
    first_supporting_flow=False
    while i<len(lines):
        line=lines[i].strip()
        if not line:
            i+=1; continue
        if line.startswith(('```','~~~')):
            marker=line[:3]
            end=i+1
            while end<len(lines) and not lines[end].strip().startswith(marker):end+=1
            code='\n'.join(lines[i+1:end])
            if line[3:].strip().lower()=='mermaid':
                key=sha256(code.strip().encode('utf-8')).hexdigest()[:20]
                rendered=ROOT/'assets'/'mermaid'/f'{key}.png'
                assert rendered.exists(),f'Missing rendered Mermaid diagram {key} in {md}'
                add_picture(str(rendered),'Mermaid flow diagram',max_height='feature' if in_feature else 'module')
            else:
                story.append(Preformatted(code,STYLES['code'],maxLineLength=95,splitChars=' /'))
            i=end+1;continue
        if re.fullmatch(r'<a\s+(?:id|name)="[^"]+"\s*></a>',line):
            i+=1;continue
        if line.startswith('|') and i+1<len(lines) and re.match(r'^\|?\s*[-:]+\s*\|',lines[i+1].strip()):
            rows=[parse_row(line)]
            j=i+2
            while j<len(lines) and lines[j].strip().startswith('|'):
                rows.append(parse_row(lines[j]));j+=1
            story.append(make_table(rows,md));story.append(Spacer(1,9));i=j;continue
        match=re.match(r'^!\[([^\]]*)\]\(([^)]+)\)$',line)
        if match:
            add_picture(match.group(2),match.group(1));i+=1;continue
        if line.startswith('# '):
            story.append(para(line[2:],'title',md));i+=1;continue
        if line.startswith('## '):
            in_feature=False
            heading=line[3:]
            if (heading.startswith('Flow ') and not first_supporting_flow) or heading in ('Complete module user journey','Individual feature flows','Supporting grouped journeys and technical handoffs'):
                story.append(PageBreak())
            if heading.startswith('Flow '): first_supporting_flow=False
            if heading=='Supporting grouped journeys and technical handoffs': first_supporting_flow=True
            if heading=='Individual feature flows':
                first_feature=True
            story.append(para(heading,'h2',md));i+=1;continue
        if line.startswith('### '):
            heading=line[4:]
            if heading.startswith('Feature '):
                in_feature=True
                if not first_feature: story.append(PageBreak())
                first_feature=False
                story.append(para(heading,'feature',md))
            else:
                story.append(para(heading,'h3',md))
            i+=1;continue
        if line.startswith('- '):
            style='feature_bullet' if in_feature else 'bullet'
            story.append(Paragraph(inline(line[2:],md),STYLES[style],bulletText='•'));i+=1;continue
        if re.match(r'^\d+\. ',line):
            num, rest=line.split('. ',1)
            style='feature_bullet' if in_feature else 'bullet'
            story.append(Paragraph(inline(rest,md),STYLES[style],bulletText=num+'.'));i+=1;continue
        if line=='---':
            story.append(Spacer(1,5));i+=1;continue
        paragraph=[line];i+=1
        while i<len(lines):
            l=lines[i].strip()
            if not l or l.startswith(('#','|','- ','![','```','~~~')) or re.match(r'^\d+\. ',l):break
            paragraph.append(l);i+=1
        story.append(para(' '.join(paragraph),'feature_body' if in_feature else 'body',md))
    pdf=md.with_suffix('.pdf')
    doc=SimpleDocTemplate(str(pdf),pagesize=A4,rightMargin=MARGIN,leftMargin=MARGIN,topMargin=56,bottomMargin=44,title=title,author='fnF project documentation',subject='Functional flow and wireframe specification',allowSplitting=True)
    def decorate(canvas,doc):
        canvas.saveState()
        canvas.setStrokeColor(RULE); canvas.line(MARGIN,H-36,W-MARGIN,H-36)
        canvas.setFillColor(TEAL);canvas.setFont('ArialBold',11);canvas.drawString(MARGIN,H-27,'fnF  /  Module flow documentation')
        canvas.setFillColor(MUTED);canvas.setFont('Arial',8.5);canvas.drawRightString(W-MARGIN,H-27,'FUNCTIONAL DESIGN')
        canvas.line(MARGIN,31,W-MARGIN,31)
        canvas.setFillColor(MUTED);canvas.setFont('Arial',8)
        short=title if len(title)<77 else title[:76]+'…'
        canvas.drawString(MARGIN,18,short);canvas.drawRightString(W-MARGIN,18,f'Page {doc.page}')
        canvas.restoreState()
    doc.build(story,onFirstPage=decorate,onLaterPages=decorate)
    with pymupdf.open(pdf) as d:
        assert len(d)>0 and d[0].get_text().strip(), pdf
        return len(d)
if __name__=='__main__':
    mds=sorted(ROOT.rglob('*.md'))
    total=0
    for md in mds:
        pages=build(md);total+=pages
        print(str(md.relative_to(ROOT)),pages,flush=True)
    print(f'Exported {len(mds)} matching PDF documents, {total} pages.',flush=True)

