"""Optional build dependency: ReportLab 4. QR points to the stable EN record."""
from reportlab.graphics.barcode import qrencoder as qr
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from urllib.parse import urlsplit
from xml.sax.saxutils import escape

ink='#0B1722'
green='#D4FC73'
muted='#465C6B'


def matrix(url):
    code=qr.QRCode(5,qr.QRErrorCorrectLevel.M)
    code.addData(url)
    code.make()
    return code.modules


def svg(modules):
    n=len(modules)+8
    path=''.join(f'M{x+4} {y+4}h1v1h-1z' for y,row in enumerate(modules) for x,v in enumerate(row) if v)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="white"/><path d="{path}"/></svg>'


def text(c,x,y,v,size=11,bold=False,color=ink):
    c.setFillColor(HexColor(color))
    c.setFont('Helvetica-Bold' if bold else 'Helvetica',size)
    c.drawString(x,y,str(v))


def box(c,x,y,w,h,color):
    c.setFillColor(HexColor(color))
    c.rect(x,y,w,h,stroke=0,fill=1)


def passport(out,r):
    m=matrix(r['url'])
    (out/(r['slug']+'.svg')).write_text(svg(m),encoding='utf8')
    c=Canvas(str(out/(r['slug']+'.pdf')),pagesize=(595,842),invariant=True,pageCompression=1)
    c.setTitle('LATTIVANE | '+r['id'])
    box(c,0,622,595,220,ink)
    text(c,34,797,'L A T T I V A N E     /     QUANTUM PASSPORT',11,True,green)
    text(c,34,740,r['name'],min(29,1830/max(len(r['name']),1),345*26/max(c.stringWidth(r['name'],'Helvetica-Bold',26),1)),True,'#FFFFFF')
    text(c,34,707,r['id'],12,True,green)
    text(c,34,667,'Record date    '+r['date'],11,False,'#D6E6EB')
    box(c,419,664,135,135,'#FFFFFF')
    path=c.beginPath()
    for y,row in enumerate(m):
        for x,v in enumerate(row):
            if v:path.rect(431+x*3,784-y*3,3,3)
    c.setFillColor(HexColor('#000000'));c.drawPath(path,stroke=0,fill=1)
    c.linkURL(r['url'],(419,664,554,799))
    text(c,34,580,'01   /   ACCOUNT AUTHORIZATION',10,True,muted)
    text(c,34,548,r['label'],21,True)
    reason=r['note']
    for i,line in enumerate(simpleSplit(reason,'Helvetica',11,520)):
        text(c,34,523-15*i,line,11,False,muted)
    text(c,34,452,'02   /   RECORD HISTORY',10,True,muted)
    if not r['history']:
        text(c,34,417,'Registry candidate. No index history.',12)
    for i,a in enumerate(r['history'][-12:]):
        x=34+(i%6)*88;y=399-(i//6)*56
        box(c,x,y,83,48,'#EAF1F2')
        text(c,x+6,y+31,a['release'].split('@')[-1],9,False,muted)
        text(c,x+6,y+9,str(a['stage']) if a['stage'] is not None else '?' if a['tracked'] else '-',13,True)
    text(c,34,320,'0-4 = documented stage     ? = unclassified     - = outside coverage',10,False,muted)
    text(c,34,280,'03   /   SOURCES     Click a row to open the document',10,True,muted)
    for i,u in enumerate(r['sources']):
        y=252-i*21
        text(c,34,y,str(i+1).zfill(2)+'    '+urlsplit(u).hostname+'    /    '+urlsplit(u).path.strip('/')[:45],10,False,'#115D67')
        c.linkURL(u,(32,y-4,560,y+12))
    box(c,34,81,527,1,'#C8D9DF')
    text(c,34,58,r['url'],10,True)
    c.linkURL(r['url'],(34,54,557,73))
    text(c,34,35,'Research snapshot only. No certification, security guarantee or investment advice.',10,False,muted)
    c.showPage();c.save()


def publication(path,title,sections,slides=False):
    w,h=(960,540) if slides else (595,842)
    c=Canvas(str(path),pagesize=(w,h),invariant=True)
    c.setTitle('LATTIVANE | '+title)
    for i,(heading,paras) in enumerate(sections):
        box(c,0,0,w,h,ink)
        text(c,42,h-50,'L A T T I V A N E     /     '+title.upper(),12,True,green)
        text(c,42,h-123,heading,32 if slides else 26,True,'#FFFFFF')
        y=h-184
        for p in paras:
            for line in simpleSplit(p,'Helvetica',20 if slides else 14,w-96):
                text(c,42,y,line,20 if slides else 14,False,'#D0E0E7')
                y-=29 if slides else 21
            y-=18
        if y<45:raise ValueError(heading)
        box(c,42,61,(w-84)*(i+1)/len(sections),3,green)
        text(c,42,32,'lattivane.com   /   December 2026',11,True,green)
        text(c,w-95,32,f'{i+1} / {len(sections)}',11,True,green)
        c.showPage()
    c.save()
