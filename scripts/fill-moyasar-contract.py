#!/usr/bin/env python3
"""Overlay KYC onto Moyasar flat contract PDF (same file Moyasar sent)."""
from __future__ import annotations

import io
import re
from pathlib import Path

import fitz
from PIL import Image, ImageDraw, ImageFont
from arabic_reshaper import reshape
from bidi.algorithm import get_display

SRC = Path("/Users/raddadalmajdi/Desktop/المستندات الخاصة بي/عقد ميسر PDF.pdf")
OUT_DESKTOP = Path("/Users/raddadalmajdi/Desktop/عقد ميسر - معبأ - رداد.pdf")
OUT_DOCS = Path(
    "/Users/raddadalmajdi/Desktop/المستندات الخاصة بي/عقد ميسر - معبأ - رداد.pdf"
)
FILL = Path("/Users/raddadalmajdi/Desktop/المستندات الخاصة بي/ميسر-تعبئة-جاهزة.txt")
FONT_AR = "/System/Library/Fonts/GeezaPro.ttc"
FONT_LTR = "/System/Library/Fonts/Supplemental/Arial.ttf"
INK = (13, 46, 56, 255)

# Middle data column (stop before Arabic labels ~x390)
X0, X1 = 228, 378


def ar_display(text: str) -> str:
    return get_display(reshape(text))


def after_label(raw: str, label: str) -> str:
    m = re.search(
        rf"{re.escape(label)}\s*\n+([^\n]+)",
        raw,
        flags=re.MULTILINE,
    )
    return m.group(1).strip() if m else ""


def after_address(raw: str) -> str:
    m = re.search(
        r"عنوان العمل / Business Address:\s*\n+((?:.+\n?)+?)(?=\n\s*صندوق بريد|\n──)",
        raw,
        flags=re.MULTILINE,
    )
    if not m:
        return "حي الورود، شارع الإمام أحمد بن حنبل\nحفر الباطن، المملكة العربية السعودية"
    lines: list[str] = []
    for ln in m.group(1).splitlines():
        ln = ln.strip()
        if ln and not ln.startswith("("):
            lines.append(ln)
    return "\n".join(lines) if lines else m.group(1).strip()


def load_data() -> dict[str, str]:
    raw = FILL.read_text(encoding="utf-8") if FILL.is_file() else ""
    return {
        "trade_en": after_label(raw, "الاسم التجاري (إنجليزي) / Facility Name in English:")
        or "Raddad · raddad.sa",
        "name": after_label(raw, "اسم المنشأة (كما في الوثيقة الرسمية) / Facility Name:")
        or "رداد محمد مناطح الماجدي",
        "cr": (after_label(raw, "رقم السجل التجاري / وثيقة العمل الحر:") or "FL-629703910").split()[0],
        "site": after_label(raw, "الموقع / النطاق / Website:") or "https://raddad.sa",
        "desc": after_label(raw, "وصف النشاط / Description:")
        or "تطوير برامج تطبيقات الجوال",
        "addr": after_address(raw),
        "postal": after_label(raw, "الرمز البريدي / Postal Code:") or "39821",
        "bank": after_label(raw, "اسم البنك / Bank Name:") or "بنك الراجحي",
        "iban": after_label(raw, "الآيبان / IBAN:") or "SA0680000136608016503010",
        "phone": (after_label(raw, "رقم الجوال / Contact Number:") or "0533160799").split()[0],
        "email": after_label(raw, "البريد / E-Mail:") or "raddad@raddad.sa",
        "monthly_tx": after_label(
            raw, "عدد العمليات الشهرية المتوقع / Monthly transaction number:"
        )
        or "15",
        "avg": after_label(raw, "متوسط قيمة العملية / Average Ticket Size:") or "8000 SAR",
        "daily": after_label(raw, "الحد اليومي / Daily Amount Cap:") or "50000 SAR",
        "monthly_cap": after_label(raw, "الحد الشهري / Monthly Amount Cap:") or "150000 SAR",
        "nid": after_label(raw, "رقم الهوية الوطنية / National ID:") or "1038309256",
        "dob_h": after_label(raw, "تاريخ الميلاد (هجري):") or "1400/07/01",
        "dob_g": after_label(raw, "تاريخ الميلاد (ميلادي):") or "1980/05/15",
    }


def row(y: float, h: float = 18, wide: bool = False) -> fitz.Rect:
    x1 = 555 if wide else X1
    return fitz.Rect(X0, y, x1, y + h)


def png_for_text(
    text: str,
    width: int,
    height: int,
    size: int,
    rtl: bool,
    align_left: bool = False,
    align_center: bool = False,
) -> bytes:
    if rtl:
        text = ar_display(text)
    font = ImageFont.truetype(FONT_AR if rtl else FONT_LTR, size)
    img = Image.new("RGBA", (width, height), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    y = max(0, (height - th) // 2)
    if align_center:
        x = max(0, (width - tw) // 2)
    elif align_left or not rtl:
        x = 2
    else:
        x = max(0, width - tw - 2)
    draw.text((x, y), text, font=font, fill=INK)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def put_ar_multiline(page: fitz.Page, rect: fitz.Rect, text: str, size: int = 8) -> None:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not lines:
        return
    w, h = int(rect.width), int(rect.height)
    font = ImageFont.truetype(FONT_AR, size)
    img = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    line_h = size + 4
    for i, line in enumerate(lines):
        shown = ar_display(line)
        bbox = draw.textbbox((0, 0), shown, font=font)
        tw = bbox[2] - bbox[0]
        x = max(2, (w - tw) // 2)
        y = min(h - line_h, 1 + i * line_h)
        draw.text((x, y), shown, font=font, fill=INK)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    page.insert_image(rect, stream=buf.getvalue())


def put_ar(
    page: fitz.Page,
    rect: fitz.Rect,
    text: str,
    size: int = 11,
    center: bool = False,
) -> None:
    w, h = int(rect.width), int(rect.height)
    if w < 10 or h < 8:
        return
    page.insert_image(
        rect,
        stream=png_for_text(text, w, h, size, rtl=True, align_center=center),
    )


def put_ltr(page: fitz.Page, rect: fitz.Rect, text: str, size: int = 10) -> None:
    w, h = int(rect.width), int(rect.height)
    page.insert_image(
        rect,
        stream=png_for_text(text, w, h, size, rtl=False, align_left=True),
    )


def put_check(page: fitz.Page, x: float, y: float) -> None:
    img = Image.new("RGBA", (14, 14), (255, 255, 255, 0))
    d = ImageDraw.Draw(img)
    d.line((2, 8, 5, 12), fill=INK[:3], width=2)
    d.line((5, 12, 12, 3), fill=INK[:3], width=2)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    page.insert_image(fitz.Rect(x, y, x + 14, y + 14), stream=buf.getvalue())


def fill(doc: fitz.Document, d: dict[str, str]) -> None:
    p2 = doc[1]
    put_ltr(p2, row(440, 16), d["trade_en"].replace("·", " - "), 10)
    put_ar(p2, row(463, 16), d["name"], 11)
    put_ltr(p2, row(486, 16), d["cr"], 10)
    put_ltr(p2, row(508, 16), d["site"], 9)
    # Description row is taller; keep inside middle column (wide=True pushed RTL text past the table).
    put_ar(p2, fitz.Rect(205, 533, 375, 562), d["desc"], 9, center=True)
    addr_one = "، ".join(ln.strip() for ln in d["addr"].splitlines() if ln.strip())
    put_ar(p2, fitz.Rect(196, 567, 384, 583), addr_one, 7, center=True)
    put_ltr(p2, row(610, 16), d["postal"], 10)
    put_ar(p2, row(686, 16), d["bank"], 11)
    put_ltr(p2, row(710, 18, wide=True), d["iban"], 9)

    p3 = doc[2]
    put_ltr(p3, row(108, 14), d["monthly_tx"], 10)
    put_ltr(p3, row(128, 14), d["daily"], 9)
    put_ltr(p3, row(148, 14), d["avg"], 9)
    put_ltr(p3, row(168, 14), d["monthly_cap"], 9)

    for y0 in (268, 354, 441):
        put_ar(p3, row(y0, 11), d["name"], 10)
        put_ltr(p3, row(y0 + 12, 11), d["phone"], 9)
        put_ltr(p3, row(y0 + 24, 11), d["email"], 8)

    p4 = doc[3]
    put_ar(p4, row(307, 15), d["name"], 11)
    put_ltr(p4, row(341, 14), d["nid"], 10)
    put_ltr(p4, row(364, 14), f"{d['dob_h']} هـ  /  {d['dob_g']} م", 9)
    put_ltr(p4, row(386, 14), d["phone"], 10)
    put_ltr(p4, row(431, 14), d["email"], 9)
    put_check(p4, 199, 511)


def main() -> None:
    if not SRC.is_file():
        raise SystemExit(f"Missing template: {SRC}")
    d = load_data()
    doc = fitz.open(SRC)
    fill(doc, d)
    for out in (OUT_DESKTOP, OUT_DOCS):
        doc.save(out, deflate=True)
        print(f"Saved: {out} ({out.stat().st_size} bytes)")
    doc.close()


if __name__ == "__main__":
    main()
