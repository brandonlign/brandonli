# Brandon Li

Open `index.html` in a browser, or run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and visit <http://127.0.0.1:8000/>. No install or build step is required. The site uses relative paths and local assets.

## Updating the portfolio

- **Writing and links:** edit `index.html`. Each project is an `article` with a matching link in the project index. Keep the IDs and the navigation in sync.
- **Interactive figures:** `interactions.js` contains the generator matrix, the two posets, and the transcript switch. The waveform is an inline SVG in `index.html`.
- **Presentation:** `style.css` controls layout, colors, and type. The cover illustration is independent of the projects: `orbital-plate.js` draws it and `orbital-plate.svg` is the static fallback. It respects reduced motion.
- **Fonts:** local subsets of Fraunces, DM Sans, and DM Mono are embedded in `fonts.css`. See `FONT-LICENSES.txt` for licensing.

## Figure sources

- [17-qubit stabilizer generators](https://github.com/brandonlign/quantum/blob/main/codes/17-5-5/verification/generators.txt). A simulated X error flips the checks with a Y or Z in the selected column.
- [Width-two counterexamples](https://github.com/brandonlign/width-two). Each diagram shows both chains and the two added comparisons, with order increasing upward.
- [Verbatim demo](https://github.com/brandonlign/verbatim/tree/main/demo). The waveform summarizes the amplitude of ASCEND sample 00190. Both displayed transcripts are model outputs, not a reference transcript. No audio is bundled.
