#!/usr/bin/env python3
"""Generate locations.js from the GeoNames cities500 SQLite mirror."""

import json
import sqlite3
import sys
from pathlib import Path


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/generate_locations.py path/to/geonamescities500.db")

    with sqlite3.connect(f"file:{Path(sys.argv[1]).resolve()}?mode=ro", uri=True) as db:
        rows = db.execute(
            """
            SELECT name, asciiname, countrycode, admincode1, latitude, longitude
            FROM place
            WHERE (population > 15000 OR featurecode IN ('PPLC', 'PPLA', 'PPLA2', 'PPLA3', 'PPLA4'))
              AND name IS NOT NULL AND latitude BETWEEN -90 AND 90
              AND longitude BETWEEN -180 AND 180
            ORDER BY population DESC, name, countrycode, admincode1, id
            """
        ).fetchall()
    rows = [[value if value is not None else "" for value in row] for row in rows]
    output = Path(__file__).resolve().parent.parent / "locations.js"
    output.write_text(
        "// Generated from GeoNames; see README.md for source and license.\n"
        "window.STREETDRIVE_LOCATIONS = "
        + json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(rows)} locations to {output}")


if __name__ == "__main__":
    main()
