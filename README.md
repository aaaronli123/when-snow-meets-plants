# When Snow Meets Plants

An interactive Grade 12 environmental science exhibition by Aaron Li.

## Open offline on Windows or Mac

1. Extract the entire ZIP into a normal folder. Do not open the HTML while it is still inside the ZIP.
2. Double-click `index.html`, or open it using a current version of Chrome, Edge, Firefox or Safari.
3. Keep `index.html`, `style.css`, `app.js`, `data.js` and the `assets` folder together.

The exhibition requires JavaScript but no installation, build, server or internet connection. Scientific reference links require internet. If a browser displays a dataset instead of downloading it, use its Save As command; the same original files are already included in this folder.

## Explore

- Five trees and all 60 individually selectable measurements, with directions, zones and IDs.
- Point-number and point-depth maps; selected-tree and complete raw-data tables.
- Group bars, interactive tree profiles, filters, highlighting and E01 sensitivity analysis.
- Two hedge photographs with a comparison slider; ten individually selectable depths.
- Vertical and horizontal conceptual simulations, with adjustable controls, pause, restart and reset.
- Seven scientific evidence panels and five ecological cross-section topics.
- Original photograph enlargement, terminology, limitations, references and dataset downloads.
- Keyboard controls, phone layouts, reduced-motion support and a global animation pause button.

In simulations, Restart clears the accumulation while retaining controls. Reset defaults restores controls for the current mode. Adjusting a control starts a fresh conceptual run. Simulations have no physical calibration.

## Scientific safeguards

All 11 original JPEGs are preserved without modification. On 9 December 2026, E01 and E02 snow depths were corrected from the researcher’s supplied screenshots. All 46 deciduous-tree and hedge depths remain unchanged. `raw-data-original.csv` preserves the initial source snapshot and contains superseded evergreen values; use `raw-data.csv`, `data.json` and `tree-summary.csv` for current readings and calculations. `raw-data.csv` adds a `distance_from_trunk_center_cm` column: 10 cm for points 1–4, 25 cm for points 5–8, 60 cm for points 9–12; hedge distances remain blank. `data.js` and `data.json` contain the corrected evergreen readings and recalculated summaries, with corrected plant names, tree-sampling distance metadata, and the display order E01, E02, D01, D02, D03. Calculations on the page derive from original reading arrays; rounding is applied only for display.

The hedge's opposite side has no numbered measurements. E01 has eight zero readings at 10 and 25 cm and four positive readings at 60 cm. The sensitivity toggle temporarily excludes E01 from comparison charts without changing the corrected source records. The researcher confirmed E01 as deodar cedar (雪松), E02 as Chinese pine (油松), both D01 and D03 as Chinese scholar tree (国槐), and D02 as ginkgo (银杏), following the correction on 9 December 2026. Hedge identification remains uncertain. All tree distances are from the trunk center. Canopy boundaries were not measured, so original zone names remain nominal. The tree maps are schematic, and hedge point order is an index rather than a surveyed transect. Photos showing different hedge views are not labeled as a temporal sequence.

CODEX_BRIEF.md remains included for source context, with plant labels revised to reflect the researcher’s corrections. Its starter-development instructions describe the earlier project and do not override this completed site's README.

## GitHub Pages

Copy the contents of this folder to a GitHub repository, keeping the relative paths intact. In repository Settings → Pages, select the branch and folder containing `index.html`. This is a static site with no build step, package dependencies, absolute asset URLs or backend. No deployment has been performed as part of this handoff.

## Verification

See `VALIDATION.txt` for the checks performed and the browser-environment limits. The supplied Desktop starter folder has not been changed; this folder is the completed version.
