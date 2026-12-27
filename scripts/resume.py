"""Generate vector previews and link positions from the approved public PDF."""
import json
import re
from pathlib import Path

import pymupdf as pdf

root = Path(__file__).resolve().parents[1]
public = root / "public"
directory = public / "resume-pages"
directory.mkdir(exist_ok=True)
pages = []

with pdf.open(public / "Gaurav_Singh_Resume.pdf") as document:
    for page in document:
        text = page.get_text().replace("\ufffd", "").strip()
        if re.search(r"\bc\s*g\s*p\s*a\b", text, re.I):
            raise ValueError("Remove the grade field from the public PDF before publishing.")
        width, height = page.rect.width, page.rect.height
        preview = directory / f"page-{page.number+1}.svg"
        # Use glyph outlines so the original typesetting survives on any device.
        svg = page.get_svg_image(text_as_path=True)
        preview.write_text(re.sub(' data-text="[^"]*"', '', svg), encoding="utf-8")
        links = []
        for link in page.get_links():
            url = link.get("uri", "").strip()
            if not url.startswith(("https://", "mailto:", "tel:")):
                continue
            box = link["from"]
            label = page.get_textbox(box).replace("\ufffd", "").strip()
            if label == "GitHub":
                label += " · " + url.rstrip("/").split("/")[-1]
            if url.startswith("tel:"):
                label = "Call Gaurav Singh"
            bounds = (box.x0/width, box.y0/height, box.width/width, box.height/height)
            links.append(dict(url=url, label=label or url, box=[round(v*100, 4) for v in bounds]))
        pages.append(dict(src="/resume-pages/"+preview.name, width=width,
                          height=height, text=text, links=links))
(root / "src/data/resume.json").write_text(
    json.dumps(pages, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
