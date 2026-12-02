#!/usr/bin/env python3
"""Собирает папки books/, covers/ и images/ из одного JSON-файла с книгами.

Использование:
    python3 tools/build_books.py source.json [--out .]

source.json — массив книг в формате:
    {"id": 1, "t": "Название", "a": "Автор", "l": "ru|kz|en", "k": "old|new",
     "y": 1900, "g": "novel", "d": "Описание", "poem": false, "src": "Источник",
     "cover": "data:image/jpeg;base64,..." (необязательно),
     "paras": ["абзац", "абзац", {"i": "data:image/..."}, ...]}

Можно также извлечь книги из старого одностраничного kitaphana.html:
    python3 tools/build_books.py kitaphana.html
"""
import base64, json, os, re, sys

PAGE_CHARS = 1500  # столько же, сколько в js/app.js (pagesOf)

EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}


def load(path):
    text = open(path, encoding="utf-8").read()
    if path.endswith(".html"):
        m = re.search(r'<script type="application/json" id="data">(.*?)</script>', text, re.S)
        text = m.group(1)
    return json.loads(text)


def save_data_url(url, folder, name):
    m = re.match(r"data:([\w/+.-]+);base64,(.*)", url, re.S)
    if not m:
        return url  # уже путь или ссылка
    ext = EXT.get(m.group(1), "bin")
    rel = f"{folder}/{name}.{ext}"
    with open(os.path.join(OUT, rel), "wb") as f:
        f.write(base64.b64decode(m.group(2)))
    return rel


def pages(paras):
    n, count, cur = 0, 0, 0
    for p in paras:
        cur += 1
        n += len(p) if isinstance(p, str) else 500
        if n > PAGE_CHARS:
            count += 1
            n, cur = 0, 0
    return count + (1 if cur else 0)


def main():
    global OUT
    args = sys.argv[1:]
    OUT = "."
    if "--out" in args:
        i = args.index("--out")
        OUT = args[i + 1]
        del args[i:i + 2]
    books = load(args[0])
    for d in ("books", "covers", "images"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    catalog = []
    for b in books:
        bid = b["id"]
        paras = []
        img = 0
        for p in b.get("paras") or []:
            if isinstance(p, dict) and "i" in p:
                img += 1
                p = {"i": save_data_url(p["i"], "images", f"{bid}-{img}")}
            paras.append(p)
        meta = {k: v for k, v in b.items() if k not in ("paras", "cover") and v not in (None, "")}
        if b.get("cover"):
            meta["cover"] = save_data_url(b["cover"], "covers", str(bid))
        meta["np"] = pages(paras)
        catalog.append(meta)
        with open(os.path.join(OUT, "books", f"{bid}.json"), "w", encoding="utf-8") as f:
            json.dump({"id": bid, "paras": paras}, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(OUT, "books", "catalog.json"), "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
    print(f"Готово: {len(catalog)} книг")


if __name__ == "__main__":
    main()
