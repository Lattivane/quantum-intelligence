from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
import os

def publish(out,rows):
    for name,suffix in [('Body',''),('Bold','-Bold')]:
        pdfmetrics.registerFont(TTFont(name,os.path.join(os.getenv('LV_FONTS','/usr/share/fonts/truetype/dejavu'),'DejaVuSans'+suffix+'.ttf')))
    for lang in ['en','ru']:
        def t(en,ru):return ru if lang=='ru' else en
        pdf=Canvas(str(out/(lang+'.pdf')),pagesize=(595,842),invariant=True)
        pdf.setTitle('LATTIVANE · '+t('Account signing','Подпись транзакций'))
        def line(x,y,txt,size=11,b=False,color='#10263e'):
            pdf.setFillColor(HexColor(color));pdf.setFont('Bold' if b else 'Body',size)
            assert x+pdfmetrics.stringWidth(txt,'Bold' if b else 'Body',size)<591,txt
            pdf.drawString(x,y,txt)
        def block(y,txt):
            for part in simpleSplit(txt,'Body',11,480):
                line(46,y,part);y-=17
            return y
        def start(i,title):
            pdf.setFillColor(HexColor('#08162a'));pdf.rect(0,698,595,144,fill=1,stroke=0)
            line(46,795,'L A T T I V A N E    /    RESEARCH     +     2026.12',11,True,'#85ecdb')
            line(46,736,title,24,True,'#ffffff')
            line(46,34,'lattivane.com/expansion/'+lang+'.html',10,False,'#226984')
            pdf.linkURL('https://lattivane.com/expansion/'+lang+'.html',(44,28,370,52))
            line(493,34,str(i)+' / 2',10)
        start(1,t('Account signing','Подпись транзакций'))
        line(46,658,t('Index snapshot  ·  18 December 2026','Срез индекса  ·  18 декабря 2026'),14,True)
        block(625,t('The index records public documentation about post-quantum account signing. One network counts once regardless of market size or activity.','Индекс отражает публичные сведения о постквантовой подписи транзакций. У каждой сети одинаковый вес независимо от размера и активности.'))
        for i,(count,title) in enumerate([(53,t('Classified','Есть оценка')),(47,t('Open questions','Открытые вопросы')),(6,t('Mainnet stage','Этап основной сети'))]):
            x=46+171*i;line(x,528,str(count),30,True,'#08786f');line(x,505,title,10,True)
        for i,n in enumerate([1,2,3,4,None]):
            num=sum(r['stage']==n for r in rows);y=450-i*39
            line(46,y,t(['Proposal','Testing','Mainnet option','Mainnet default','Unclassified'][i],['Предложение','Тестирование','Опция основной сети','По умолчанию','Нет оценки'][i]))
            pdf.setFillColor(HexColor('#0a8685'));pdf.rect(236,y-1,num*5,10,stroke=0,fill=1);line(500,y,str(num),11,True)
        line(46,226,t('Reading the denominator','Как читать доли'),15,True)
        block(197,t('Six of the 53 classified records (11.3%) carry a mainnet stage. Across the entire sample the same six represent 6%. The 47 open records cannot be counted as negative results. Neither figure measures adoption by individual users.','Из 53 сетей с оценкой у шести указан этап основной сети (11,3%). От всей выборки это 6%. Оставшиеся 47 записей нельзя считать отрицательным результатом. Ни одна из этих долей не измеряет использование технологии людьми.'))
        line(46,80,t('AI-assisted research. No independent audit or security certification.','Исследование с ИИ. Независимый аудит и сертификация не проводились.'),10)
        pdf.showPage()
        start(2,t('Evidence review','Проверка оснований'))
        block(657,t('21 December 2026 · Selected references for the six historical mainnet labels. Open a ticker to inspect its sources. The assessment concerns only the selected document.','21 декабря 2026 · Проверка выбранных документов для шести исторических оценок. Нажмите на тикер для перехода к источникам. Вывод касается только выбранного документа.'))
        y=572
        for r in rows:
            if (r['stage'] or 0)<3:continue
            n=r['review'];line(46,y,r['ticker']+'   /   '+(t('Direct statement','Прямое указание') if n['kind']=='direct' else t('Further evidence needed','Нужен дополнительный источник')),12,True,'#08786f')
            pdf.linkURL(n['url'],(44,y-5,518,y+15))
            y=block(y-20,n[lang])-19
        assert y>50,y
        pdf.showPage();pdf.save()
