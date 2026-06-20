from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
import re, math, sys

def page_num(path):
    name=path.name
    m=re.search(r'page-(\d+)\.png$', name)
    if m: return int(m.group(1))
    m=re.search(r'-(\d+)\.png$', name)
    if m: return int(m.group(1))
    return 0

def make(out_dir, prefix, per=12, cols=3, width=380):
    paths=sorted(Path(out_dir).glob('*.png'), key=page_num)
    sheets=[]
    for si in range(0,len(paths),per):
        chunk=paths[si:si+per]
        thumbs=[]
        for p in chunk:
            im=Image.open(p).convert('RGB')
            ratio=width/im.width
            im=im.resize((width, int(im.height*ratio)))
            border=ImageOps.expand(im, border=2, fill='black')
            label_h=26
            canvas=Image.new('RGB',(border.width,border.height+label_h),'white')
            canvas.paste(border,(0,label_h))
            d=ImageDraw.Draw(canvas)
            d.text((5,5),p.name,fill='black')
            thumbs.append(canvas)
        rows=math.ceil(len(thumbs)/cols)
        cell_w=max(t.width for t in thumbs)
        cell_h=max(t.height for t in thumbs)
        sheet=Image.new('RGB',(cell_w*cols, cell_h*rows),'white')
        for idx,t in enumerate(thumbs):
            x=(idx%cols)*cell_w
            y=(idx//cols)*cell_h
            sheet.paste(t,(x,y))
        out=Path('/mnt/data')/f'{prefix}_contact_{si//per+1}.png'
        sheet.save(out)
        sheets.append(out)
    print('\n'.join(str(s) for s in sheets))

make(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv)>3 else 12)
