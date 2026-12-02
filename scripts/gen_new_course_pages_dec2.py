#!/usr/bin/env python3
"""One-off: render HTML pages for this week's (2026-12-02) new courses."""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from course_template import render_course

SLUGS = [
    "course-power-platform-fundamentals",
    "course-iam-fundamentals",
    "course-soc-analyst-fundamentals",
    "course-cypress-test-automation",
    "course-wordpress-development",
    "course-databricks-lakehouse-basics",
    "course-terraform-associate-overview",
    "course-cspo-overview",
    "course-mock-interview-practice",
    "course-cross-cultural-workplace-communication",
    "course-logistics-transportation-careers",
    "course-edtech-careers",
]

with open(os.path.join(ROOT, "scripts", "courses_registry.json")) as f:
    registry = json.load(f)

by_slug = {c["slug"]: c for c in registry}

for slug in SLUGS:
    course = by_slug[slug]
    html = render_course(course)
    out_path = os.path.join(ROOT, f"{slug}.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote {slug}.html")
