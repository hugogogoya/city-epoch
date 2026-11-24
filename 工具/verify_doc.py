# -*- coding: utf-8 -*-
import glob
from docx import Document

path = glob.glob(r"C:\Users\77822\Desktop\*v0.1*.docx")[0]
print("FILE:", path)
d = Document(path)
print("paragraphs:", len(d.paragraphs))
print("tables:", len(d.tables))
heads = [p.text for p in d.paragraphs if p.style.name.startswith("Heading")]
print("headings:", len(heads))
for h in heads:
    print("  -", h)

chars = sum(len(p.text) for p in d.paragraphs) + sum(
    len(c.text) for t in d.tables for r in t.rows for c in r.cells
)
print("total chars:", chars)

# sanity: no placeholder leftovers
bad = [s for s in ["TODO", "Lorem", "XXX"] if any(s in p.text for p in d.paragraphs)]
print("bad tokens:", bad)
