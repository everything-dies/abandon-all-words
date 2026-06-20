from PIL import Image, ImageOps, ImageDraw, ImageFont
from pathlib import Path
import math, re

def natural_key(p):
    m=re.search(r'page-(\d+)\.png$', p.name)
    return int(m.group(1)) if m else 0

def make_sheets(indir, prefix, cols=4, max_rows=4, thumb_w=360):
    paths=sorted(Path(indir).glob('page-*.png'), key=natural_key)
    sheets=[]
    font=ImageFont.load_default()
    per=cols*max_rows
    for si in range(math.ceil(len(paths)/per)):
        batch=paths[si*per:(si+1)*per]
        thumbs=[]
        for p in batch:
            im=Image.open(p).convert('RGB')
            scale=thumb_w/im.width
            thumb_h=int(im.height*scale)
            im=im.resize((thumb_w, thumb_h))
            canvas=Image.new('RGB',(thumb_w,thumb_h+22),'white')
            canvas.paste(im,(0,22))
            d=ImageDraw.Draw(canvas)
            d.text((4,4),p.name,fill=(0,0,0),font=font)
            thumbs.append(canvas)
        cell_w=thumb_w
        cell_h=max(t.height for t in thumbs)
        sheet=Image.new('RGB',(cols*cell_w, max_rows*cell_h),'white')
        for idx,t in enumerate(thumbs):
            x=(idx%cols)*cell_w; y=(idx//cols)*cell_h
            sheet.paste(t,(x,y))
        out=Path('/mnt/data')/f'{prefix}_{si+1}.png'
        sheet.save(out)
        sheets.append(out)
    return sheets

for indir,prefix in [('/mnt/data/render_primary_v0_9','primary_v0_9_contact'),('/mnt/data/render_dps_v0_5','dps_v0_5_contact')]:
    for s in make_sheets(indir,prefix):
        print(s)
