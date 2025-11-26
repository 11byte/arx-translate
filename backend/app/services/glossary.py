# services/glossary.py
import sqlite3
from pathlib import Path
from typing import List, Dict
import logging

logger = logging.getLogger("glossary")

class GlossaryManager:
    def __init__(self, db_path: Path):
        self.db_path = Path(db_path)
        self._ensure_schema()
        self.cache = {}  # simple in-memory mapping src->tgt

    def _ensure_schema(self):
        conn = sqlite3.connect(str(self.db_path))
        cur = conn.cursor()
        cur.execute("""
        CREATE TABLE IF NOT EXISTS glossary (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            src TEXT NOT NULL,
            tgt TEXT NOT NULL,
            scope TEXT DEFAULT 'global'
        );
        """)
        conn.commit()
        conn.close()

    def add(self, src: str, tgt: str, scope: str = "global"):
        conn = sqlite3.connect(str(self.db_path))
        cur = conn.cursor()
        cur.execute("INSERT INTO glossary (src, tgt, scope) VALUES (?, ?, ?)", (src, tgt, scope))
        conn.commit()
        conn.close()
        self.reload_cache()

    def list_all(self) -> List[Dict]:
        conn = sqlite3.connect(str(self.db_path))
        cur = conn.cursor()
        cur.execute("SELECT id, src, tgt, scope FROM glossary ORDER BY id DESC")
        rows = cur.fetchall()
        conn.close()
        return [{"id": r[0], "src": r[1], "tgt": r[2], "scope": r[3]} for r in rows]

    def reload_cache(self):
        conn = sqlite3.connect(str(self.db_path))
        cur = conn.cursor()
        cur.execute("SELECT src, tgt FROM glossary")
        rows = cur.fetchall()
        conn.close()
        self.cache = {r[0]: r[1] for r in rows}
        logger.info(f"Loaded {len(self.cache)} glossary entries")

    def reload_into_cache(self, cache_manager):
        # also populate redis or provided cache
        self.reload_cache()
        if hasattr(cache_manager, "set"):
            # push all to cache as simple mapping
            for k, v in self.cache.items():
                try:
                    cache_manager.set(f"glossary:{k}", v)
                except Exception:
                    pass

    def apply_pre(self, text: str) -> str:
        # replace exact matches with placeholders - simple approach
        # you can expand to regex/word-boundary matching
        out = text
        for src in self.cache:
            if src in out:
                placeholder = f"__G_{hash(src) & 0xffffffff:x}__"
                out = out.replace(src, placeholder)
        return out

    def apply_post(self, original_src: str, translated_text: str) -> str:
        # replace placeholders back with target forms
        out = translated_text
        for src, tgt in self.cache.items():
            placeholder = f"__G_{hash(src) & 0xffffffff:x}__"
            if placeholder in out:
                out = out.replace(placeholder, tgt)
        return out
