"""Build the standalone Starway app and its downloadable archive."""
import base64
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


def bundle(source):
    html = (source / "index.html").read_text(encoding="utf-8")
    for name in ("data.js", "spectra.js", "model.js", "skydata.js", "hyg.js", "app.js"):
        tag = f"<script src={name}></script>"
        if html.count(tag) != 1:
            raise ValueError(f"Missing or duplicate script tag for {name}")
        script = (source / name).read_text(encoding="utf-8")
        html = html.replace(tag, f"<script>{script}</script>")
    image = base64.b64encode((source / "milkyway.jpg").read_bytes()).decode("ascii")
    if html.count("map.src='milkyway.jpg'") != 1:
        raise ValueError("Expected one Milky Way image reference")
    return html.replace("map.src='milkyway.jpg'", f"map.src='data:image/jpeg;base64,{image}'")


if __name__ == "__main__":
    output = Path(__file__).resolve().parent / "outputs"
    page = output / "Starway.html"
    page.write_text(bundle(output / "galaxy"), encoding="utf-8")
    with ZipFile(page.with_suffix(".zip"), "w", ZIP_DEFLATED, compresslevel=9) as archive:
        archive.write(page, page.name)
