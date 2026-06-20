from pathlib import Path
import re
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT


def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = tcPr.find(qn('w:shd'))
    if shd is None:
        shd = OxmlElement('w:shd')
        tcPr.append(shd)
    shd.set(qn('w:fill'), fill)


def set_cell_text(cell, text, bold=False, font_size=8):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    run = p.add_run(text.strip())
    run.bold = bold
    run.font.size = Pt(font_size)


def add_hyperlinkish_run(p, text):
    # Render markdown links as "text (url)"; no actual relationship required for this living draft.
    pos = 0
    pattern = re.compile(r'\[([^\]]+)\]\(([^\)]+)\)')
    for m in pattern.finditer(text):
        before = text[pos:m.start()]
        if before:
            p.add_run(before)
        label, url = m.group(1), m.group(2)
        r = p.add_run(label)
        r.font.color.rgb = RGBColor(5, 99, 193)
        r.underline = True
        p.add_run(f' ({url})')
        pos = m.end()
    if pos < len(text):
        p.add_run(text[pos:])


def add_markdown_paragraph(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.05
    # Bold inline markdown very lightly; support only **...** segments.
    parts = re.split(r'(\*\*[^*]+\*\*)', text)
    for part in parts:
        if part.startswith('**') and part.endswith('**'):
            r = p.add_run(part[2:-2])
            r.bold = True
        else:
            add_hyperlinkish_run(p, part)
    return p


def normalize_code_line(line, max_len=120):
    if len(line) <= max_len:
        return [line]
    # Conservative wrapping at spaces, dots, slashes, commas if possible.
    out=[]
    s=line
    indent = re.match(r'\s*', s).group(0)
    while len(s) > max_len:
        cut = max(s.rfind(' ', 0, max_len), s.rfind(',',0,max_len), s.rfind('/',0,max_len), s.rfind('.',0,max_len))
        if cut < max_len//2:
            cut = max_len
        out.append(s[:cut+1].rstrip())
        s = indent + '  ' + s[cut+1:].lstrip()
    out.append(s)
    return out


def add_code_block(doc, code, lang=''):
    # Add one shaded paragraph per code block. Word wraps these reasonably if the text contains spaces.
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.0
    p.style = doc.styles['CodeBlock']
    # paragraph shading
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), 'F3F4F6')
    pPr.append(shd)
    lines=[]
    for line in code.rstrip('\n').split('\n'):
        lines.extend(normalize_code_line(line))
    r = p.add_run('\n'.join(lines) if lines else '')
    r.font.name = 'Courier New'
    r._element.rPr.rFonts.set(qn('w:eastAsia'), 'Courier New')
    r.font.size = Pt(8)
    return p


def is_table_separator(line):
    return bool(re.match(r'^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$', line))


def parse_table(lines, start):
    rows=[]
    i=start
    while i < len(lines) and '|' in lines[i] and lines[i].strip().startswith('|'):
        if not is_table_separator(lines[i]):
            raw=lines[i].strip().strip('|')
            cells=[c.strip() for c in raw.split('|')]
            rows.append(cells)
        i+=1
    return rows, i


def add_table(doc, rows):
    if not rows:
        return
    cols=max(len(r) for r in rows)
    table=doc.add_table(rows=len(rows), cols=cols)
    table.style='Table Grid'
    table.alignment=WD_TABLE_ALIGNMENT.CENTER
    for ri,row in enumerate(rows):
        for ci in range(cols):
            cell=table.cell(ri,ci)
            cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            txt=row[ci] if ci < len(row) else ''
            set_cell_text(cell, txt, bold=(ri==0), font_size=7 if cols>4 else 8)
            if ri==0:
                set_cell_shading(cell, 'E5E7EB')
    doc.add_paragraph()


def add_list_item(doc, text, ordered=False, level=0):
    style = 'List Number' if ordered else 'List Bullet'
    p = doc.add_paragraph(style=style)
    p.paragraph_format.left_indent = Inches(0.25 + 0.2*level)
    p.paragraph_format.space_after = Pt(2)
    add_hyperlinkish_run(p, text)
    return p


def build_docx(md_path, out_path):
    md = Path(md_path).read_text()
    doc = Document()
    sec=doc.sections[0]
    sec.top_margin=Inches(0.55)
    sec.bottom_margin=Inches(0.55)
    sec.left_margin=Inches(0.60)
    sec.right_margin=Inches(0.60)

    styles=doc.styles
    styles['Normal'].font.name='Arial'
    styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')
    styles['Normal'].font.size=Pt(10)
    for name,size in [('Heading 1',20),('Heading 2',16),('Heading 3',13),('Heading 4',11)]:
        st=styles[name]
        st.font.name='Arial'
        st._element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')
        st.font.size=Pt(size)
        st.font.bold=True
        st.paragraph_format.space_before=Pt(10)
        st.paragraph_format.space_after=Pt(5)
    try:
        code_style=styles.add_style('CodeBlock', 1)  # paragraph
    except Exception:
        code_style=styles['CodeBlock']
    code_style.font.name='Courier New'
    code_style._element.rPr.rFonts.set(qn('w:eastAsia'), 'Courier New')
    code_style.font.size=Pt(8)

    lines=md.splitlines()
    i=0
    in_code=False
    code_lang=''
    code_lines=[]
    while i < len(lines):
        line=lines[i]
        if in_code:
            if line.startswith('```'):
                add_code_block(doc, '\n'.join(code_lines), code_lang)
                in_code=False
                code_lines=[]
                code_lang=''
            else:
                code_lines.append(line)
            i+=1
            continue
        if line.startswith('```'):
            in_code=True
            code_lang=line[3:].strip()
            i+=1
            continue
        if not line.strip():
            i+=1
            continue
        if line.strip().startswith('|') and i+1 < len(lines) and is_table_separator(lines[i+1]):
            rows, j = parse_table(lines, i)
            add_table(doc, rows)
            i=j
            continue
        m=re.match(r'^(#{1,6})\s+(.*)$', line)
        if m:
            level=len(m.group(1))
            text=m.group(2).strip()
            if level==1:
                p=doc.add_heading(text, level=0)
                p.alignment=WD_ALIGN_PARAGRAPH.CENTER
            else:
                doc.add_heading(text, level=min(level,4))
            i+=1
            continue
        if line.startswith('>'):
            p=doc.add_paragraph()
            p.paragraph_format.left_indent=Inches(0.25)
            p.paragraph_format.space_after=Pt(6)
            r=p.add_run(line.lstrip('> ').strip())
            r.italic=True
            i+=1
            continue
        lm=re.match(r'^\s*[-*]\s+(.*)$', line)
        if lm:
            add_list_item(doc, lm.group(1), ordered=False)
            i+=1
            continue
        lm=re.match(r'^\s*\d+\.\s+(.*)$', line)
        if lm:
            add_list_item(doc, lm.group(1), ordered=True)
            i+=1
            continue
        # accumulate wrapped paragraph lines until blank or markdown construct
        para=[line.strip()]
        j=i+1
        while j < len(lines) and lines[j].strip() and not re.match(r'^(#{1,6})\s+', lines[j]) and not lines[j].startswith('```') and not lines[j].strip().startswith('|') and not re.match(r'^\s*[-*]\s+', lines[j]) and not re.match(r'^\s*\d+\.\s+', lines[j]) and not lines[j].startswith('>'):
            para.append(lines[j].strip())
            j+=1
        add_markdown_paragraph(doc, ' '.join(para))
        i=j

    # footer with page number placeholder not easy; add simple footer text
    for sec in doc.sections:
        footer = sec.footer.paragraphs[0]
        footer.text = 'Living draft - generated from GitHub-flavored Markdown'
        footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in footer.runs:
            r.font.size = Pt(8)
            r.font.color.rgb = RGBColor(107,114,128)
    doc.save(out_path)

if __name__ == '__main__':
    import sys
    build_docx(sys.argv[1], sys.argv[2])
