#!/usr/bin/env python3
"""
Generates location-<slug>.html pages for new cities from scripts/locations_registry.json,
using location-seattle.html as the literal template and doing targeted string
replacements (title, meta, canonical/hreflang/og URLs, JSON-LD breadcrumb/
localbusiness/FAQ schema, hero copy, market-snapshot chips, student section,
FAQ answers, visa-support paragraph adapted per country).

Safe to re-run: it will overwrite location-<slug>.html for every entry in the
registry. It does not touch any existing hand-authored page that isn't in the
registry (Seattle, Atlanta, Toronto, etc. are not in the registry).

Run from repo root: python3 scripts/gen_locations.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE_PATH = os.path.join(ROOT, "location-seattle.html")
REGISTRY_PATH = os.path.join(ROOT, "scripts", "locations_registry.json")

with open(TEMPLATE_PATH, encoding="utf-8") as f:
    TEMPLATE = f.read()

with open(REGISTRY_PATH, encoding="utf-8") as f:
    REGISTRY = json.load(f)

SEATTLE_NAME = "Seattle"
SEATTLE_LABEL = "Seattle, WA"
SEATTLE_SLUG = "seattle"
SEATTLE_STATE = "Washington"
SEATTLE_ABBR = "WA"

VISA_US = 'Our process includes support for OPT, CPT and H-1B-track candidates on timelines and next steps. <a href="/opt-clock">Check your OPT clock</a>.'
VISA_CA = 'Our process includes support for candidates on a Post-Graduation Work Permit (PGWP) or other Canadian work authorization, with guidance on timelines and next steps.'
VISA_AU = 'Our process includes support for candidates on a post-study (485) visa or other Australian work authorization, with guidance on timelines and next steps.'

FAQ_INDUSTRY_Q = "What industries hire IT and tech talent in {label}?"
FAQ_OFFICE_Q = "Does Growx Tech IT have an office in {label}?"
FAQ_OFFICE_A_REMOTE = (
    "No. Growx works with {label}-area candidates remotely from its U.S. and India teams; "
    "the entire process (consultation, resume and LinkedIn work, recruiter-led marketing, "
    "training, interview prep) happens over video call, phone, and WhatsApp, so location "
    "never blocks the process."
)

def chip(text):
    return (
        '<span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px; '
        'padding: 12px 16px; font-weight: 700">' + text + "</span>"
    )


def industry_chips_html(industries):
    return "".join(chip(i) for i in industries)


def worth_knowing(entry):
    return entry["blurb"]


def build_page(entry):
    html = TEMPLATE
    label = f"{entry['city']}, {entry['abbr']}"
    slug = entry["slug"]
    city = entry["city"]
    abbr = entry["abbr"]
    region = entry["region"]
    country = entry["country"]
    blurb = entry["blurb"]
    industries = entry["industries"]

    # --- visa / legal phrasing, country-specific ---
    if country == "USA":
        visa_html = VISA_US
    elif country == "Canada":
        visa_html = VISA_CA
    else:
        visa_html = VISA_AU

    # 1. Title / meta description / og
    html = html.replace(
        "IT &amp; Tech Job Placement in Seattle, WA | Growx Tech IT",
        f"IT &amp; Tech Job Placement in {label} | Growx Tech IT",
    )
    html = html.replace(
        "IT & Tech Job Placement in Seattle, WA | Growx Tech IT",
        f"IT & Tech Job Placement in {label} | Growx Tech IT",
    )
    html = html.replace(
        'Growx Tech IT helps IT pros land jobs in Seattle: '
        'resume and LinkedIn makeovers, recruiter marketing, training and interview prep, fully remote.',
        (f"Growx Tech IT helps IT pros land jobs in {label}: "
         f"resume and LinkedIn makeovers, recruiter marketing, training and interview prep, fully remote."
         if len(label) <= 22 else
         f"Growx Tech IT helps IT pros land jobs in {label}: "
         f"resume, LinkedIn, recruiter marketing, training and interview prep, fully remote."),
    )
    html = html.replace(
        'IT and tech career placement for the Seattle, WA market: remote process, no local office needed.',
        f"IT and tech career placement for the {label} market: remote process, no local office needed.",
    )

    # 2. canonical / hreflang / og:url -> swap slug
    html = html.replace(f"location-{SEATTLE_SLUG}", f"location-{slug}")

    # 3. JSON-LD breadcrumb + Service + FAQ
    html = html.replace('"Seattle, WA"', f'"{label}"')
    html = html.replace(
        '"name":"IT and tech career placement for Seattle, WA candidates"',
        f'"name":"IT and tech career placement for {label} candidates"',
    )
    html = html.replace(
        "Does Growx Tech IT have an office in Seattle, WA?",
        FAQ_OFFICE_Q.format(label=label),
    )
    html = html.replace(
        "No. Growx works with Seattle, WA-area candidates remotely from its U.S. and India teams; "
        "the entire process (consultation, resume and LinkedIn work, recruiter-led marketing, "
        "training, interview prep) happens over video call, phone, and WhatsApp, so location "
        "never blocks the process.",
        FAQ_OFFICE_A_REMOTE.format(label=label),
    )
    html = html.replace(
        "What industries hire IT and tech talent in Seattle, WA?",
        FAQ_INDUSTRY_Q.format(label=label),
    )
    html = html.replace(
        "Seattle is the country's leading cloud-computing and e-commerce hub, home to Amazon "
        "and Microsoft, with a strong secondary base in enterprise software, digital travel, "
        "and real-estate tech.",
        blurb,
    )
    html = html.replace(
        "How much does Growx Tech IT cost for Seattle, WA candidates?",
        f"How much does Growx Tech IT cost for {label} candidates?",
    )

    # 4. Visible body copy: breadcrumb, badge, hero heading/paragraph
    html = html.replace(
        '<span style="color: #0B1640; font-weight: 600">Seattle, WA</span>',
        f'<span style="color: #0B1640; font-weight: 600">{label}</span>',
    )
    html = html.replace(
        "Remote-friendly placement · Washington",
        f"Remote-friendly placement · {region}",
    )
    html = html.replace(
        "Land your next IT role in Seattle’s cloud and enterprise market.",
        f"Land your next IT role in {city}’s tech market.",
    )
    html = html.replace(
        "Seattle is one of the largest concentrations of cloud, enterprise-software and "
        "e-commerce employers in the country. Growx runs the same recruiter-led placement "
        "process for Seattle-area candidates as everywhere else: remotely, with no local "
        "office required.",
        f"{blurb} Growx runs the same recruiter-led placement process for {city}-area "
        f"candidates as everywhere else: remotely, with no local office required.",
    )

    # 5. Market snapshot card
    html = html.replace("SEATTLE, WA · MARKET SNAPSHOT", f"{label.upper()} · MARKET SNAPSHOT")
    old_chip_row = (
        '<div style="display: flex; flex-wrap: wrap; gap: 8px"><span style="background: #FFFFFF; '
        'border: 1px solid #ECE4D6; border-radius: 14px; padding: 12px 16px; font-weight: 700">Amazon</span>'
        '<span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px; padding: 12px 16px; '
        'font-weight: 700">Microsoft</span><span style="background: #FFFFFF; border: 1px solid #ECE4D6; '
        'border-radius: 14px; padding: 12px 16px; font-weight: 700">T-Mobile</span><span style="background: '
        '#FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px; padding: 12px 16px; font-weight: 700">Expedia '
        'Group</span><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 14px; '
        'padding: 12px 16px; font-weight: 700">Zillow</span><span style="background: #FFFFFF; border: 1px solid '
        '#ECE4D6; border-radius: 14px; padding: 12px 16px; font-weight: 700">F5</span></div>'
    )
    new_chip_row = (
        '<div style="display: flex; flex-wrap: wrap; gap: 8px">' + industry_chips_html(industries) + "</div>"
    )
    assert old_chip_row in html, "chip row not found in template"
    html = html.replace(old_chip_row, new_chip_row)

    html = html.replace(
        "<b style=\"color: #0B1640\">Worth knowing:</b> Seattle is home to two of the world's largest cloud "
        "and enterprise employers, Amazon (AWS) and Microsoft (Azure), which has built a dense surrounding "
        "ecosystem of cloud-native and enterprise-software companies in the metro.",
        f'<b style="color: #0B1640">Worth knowing:</b> {blurb}',
    )

    # 6. Students / recent grads section: remove the specific-university chip row
    # (replaced with a generic, honest line rather than guessed local institutions)
    old_uni_row = (
        '<div style="display: flex; flex-wrap: wrap; gap: 8px"><span style="background: #FFFFFF; border: '
        '1px solid #ECE4D6; border-radius: 999px; padding: 10px 16px; font-weight: 600">University of '
        'Washington</span><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 999px; '
        'padding: 10px 16px; font-weight: 600">Seattle University</span><span style="background: #FFFFFF; '
        'border: 1px solid #ECE4D6; border-radius: 999px; padding: 10px 16px; font-weight: 600">Seattle Pacific '
        'University</span><span style="background: #FFFFFF; border: 1px solid #ECE4D6; border-radius: 999px; '
        'padding: 10px 16px; font-weight: 600">Bellevue College</span></div>'
    )
    new_uni_row = (
        '<div style="display: flex; flex-wrap: wrap; gap: 8px"><span style="background: #FFFFFF; border: '
        '1px solid #ECE4D6; border-radius: 999px; padding: 10px 16px; font-weight: 600">Local colleges and '
        'universities</span></div>'
    )
    assert old_uni_row in html, "university chip row not found in template"
    html = html.replace(old_uni_row, new_uni_row)
    html = html.replace("Studying, or just graduated, near Seattle?", f"Studying, or just graduated, near {city}?")
    html = html.replace(VISA_US, visa_html)

    # 7. "How it works" section - recruiter-led marketing copy
    html = html.replace(
        "Outreach to Seattle employers and staffing partners.",
        f"Outreach to {city} employers and staffing partners.",
    )

    # 8. FAQ heading + remaining FAQ visible copy
    html = html.replace("Seattle questions, answered", f"{city} questions, answered")
    html = html.replace(
        f"Does Growx Tech IT have an office in {label}?</span>",
        f"Does Growx Tech IT have an office in {label}?</span>",
    )
    html = html.replace(
        "No. Growx works with Seattle, WA-area candidates remotely from its U.S. and India "
        "teams; the entire process happens over video call, phone, and WhatsApp, so location "
        "never blocks the process.",
        f"No. Growx works with {label}-area candidates remotely from its U.S. and India "
        f"teams; the entire process happens over video call, phone, and WhatsApp, so location "
        f"never blocks the process.",
    )
    html = html.replace(
        "Seattle is the country's leading cloud-computing and e-commerce hub, home to Amazon "
        "and Microsoft, with a strong secondary base in enterprise software, digital travel, "
        "and real-estate tech.",
        blurb,
    )
    html = html.replace(
        f"How much does Growx Tech IT cost for {label} candidates?</span>",
        f"How much does Growx Tech IT cost for {label} candidates?</span>",
    )

    # 9. Closing CTA section
    html = html.replace(
        "Targeting Seattle, WA? Let's build the plan.",
        f"Targeting {label}? Let's build the plan.",
    )

    # Final sanity: no leftover literal "Seattle" / "Washington" / "WA" labels
    # (ignore generic site chrome like the WA area code etc. - checked by caller)
    return html


def main():
    written = []
    for entry in REGISTRY:
        html = build_page(entry)
        out_path = os.path.join(ROOT, f"location-{entry['slug']}.html")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)
        written.append(out_path)
    print(f"wrote {len(written)} location pages")


if __name__ == "__main__":
    main()
