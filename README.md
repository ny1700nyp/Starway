# Starway

Explore the Milky Way in 3D and switch to a sky chart with 88 constellations.

## Run

Download the repository using **Code → Download ZIP**, extract it, and open [outputs/galaxy/index.html](outputs/galaxy/index.html) in Chrome. The catalog and illustration are included. No installation is required.

Drag to pan, scroll to zoom, and Shift-drag to rotate. Use **Near the Sun** to explore the densest region of the catalog. **Enable gestures** requires camera permission and internet access to load MediaPipe Hands. Video is processed in the browser. See Help for gesture controls.

## Gesture guide

| Gesture | Action |
| --- | --- |
| Move one open hand | Pan |
| Pinch thumb and index finger on both hands | Spread hands to zoom in or bring them together to zoom out. Release either pinch to stop. |
| Hold both palms open | Bring one closer to rotate toward it. Match their sizes to stop. Tilt the hand pair to adjust the axis. |
| Point with only the index finger | Hold over a star for 0.4 seconds to select |
| Make a fist | Pause until the hand opens |
| Clap with open hands | Return to the full galaxy |

## Development

Open [outputs/galaxy/index.html](outputs/galaxy/index.html) for the editable version. Run `python3 build.py` from the repository root to rebuild the standalone HTML and ZIP using only the Python standard library.

## Data and credits

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) PSCompPars provides 4,849 host records and 6,460 planets.
- [HYG 4.1 by David Nash / Astronexus](https://github.com/astronexus/HYG-Database) supplies the stellar catalog. Original and adapted HYG data are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fields were selected and rounded. The 3D layer excludes unknown distances and cross-matches NASA records by HIP, HD or approximate position. The sky chart and 3D view overlap.
- [NASA/JPL-Caltech PIA10748](https://science.nasa.gov/photojournal/our-milky-way-gets-a-makeover-artist-concept/) is a Milky Way illustration. Disk thickness, bulge and sky background are approximate visualizations. Observed stars are concentrated near the Sun.
- [D3-Celestial by Olaf Frohn](https://github.com/ofrohn/d3-celestial) supplies constellation geometry and names. See [BSD license](D3-Celestial-LICENSE.txt).
