"""Update shared HTML in the pages that are ready to publish."""
import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
COMPONENTS = ROOT / "_includes"
MARKER = re.compile(
    r"(<!-- component:([a-z-]+) -->)\n.*?\n(<!-- /component:\2 -->)",
    re.DOTALL,
)

def render(match, page):
    name = match[2]
    directory = page.parent
    prefix = "../" * len(directory.parts)
    theme = "dark" if directory.as_posix() == "about" else "light"
    values = {
        "root": prefix,
        "footer_class": " is-dark" if theme == "dark" else "",
        "footer_theme": theme,
        "footer_brand": "brand_w.svg" if theme == "dark" else "brand.webp",
        "footer_company": "logo_w.svg" if theme == "dark" else "company_logo.png",
    }
    for route in ("about", "guide", "notices", "faq", "contact", "login"):
        values["current_" + route] = ' aria-current="page"' if directory.as_posix() == route else ""
    fragment = (COMPONENTS / f"{name}.html").read_text(encoding="utf-8").strip()
    rendered = re.sub(r"\{\{([a-z_]+)\}\}", lambda token: values[token[1]], fragment)
    return f"{match[1]}\n{rendered}\n{match[3]}"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check for outdated HTML without writing.")
    args = parser.parse_args()
    outdated = []
    count = 0
    for path in sorted(ROOT.rglob("index.html")):
        page = path.relative_to(ROOT)
        if any(part.startswith((".", "_")) for part in page.parts):
            continue
        source = path.read_text(encoding="utf-8")
        result, markers = MARKER.subn(lambda match: render(match, page), source)
        if not markers:
            continue
        count += 1
        if source != result:
            if args.check:
                outdated.append(page.as_posix())
            else:
                path.write_text(result, encoding="utf-8", newline="\n")
    if outdated:
        parser.exit(1, "Outdated HTML: " + ", ".join(outdated) + "\n")
    print(f"{count} pages checked" if args.check else f"{count} pages ready")

if __name__ == "__main__":
    main()
