# GoMitra Project Guidelines

## Typography Standard (Mandatory for All UI Changes)
Always use the **Ultra + Slabo 27px** font pairing (Figma pairing #11) across GoMitra for English/Latin text:

- **Headings (`h1`, `h2`, brand wordmarks, `.font-serif`, `.font-display`):** `Ultra` at `font-weight: 400` (it is natively ultra-bold; do **not** apply faux bold `font-weight: 700–900` on `Ultra`).
- **Subheadings (`h3`, `h4`, `h5`, `h6`, `.font-subheading`):** `Slabo 27px` at `font-weight: 700` (bold).
- **Body text (`body`, paragraphs, controls, inputs, `.font-sans`):** `Slabo 27px` at `font-weight: 400`.
- **Multilingual scripts:** Preserve `'Noto Sans Telugu'` for Telugu (`te`) and `'Tiro Devanagari Hindi'` for Hindi (`hi`) so non-Latin scripts render crisply and offline-safely.
- **Base language font-size offsets:** Preserve `--lang-font-offset` in `src/app/globals.css` (`te`: `3px`, `hi`: `3px`, `en`: `2px`) and the `A-` / `A` / `A+` scale controller.
- **Do not reintroduce** `'Comic Relief'` for new components or styles.
