# Side panels: one icon set and a live inspector

Abhikant asked for an audit of the left menu icons and the right panel, then picked the "live inspector" direction and asked for it to be built and pushed.

## What the audit found
- Icons were very faint (1.6:1 to 1.9:1 on white), drawn at different sizes, and mixed SVGs with typed characters. Every case study had the same icon.
- Sections started about 640 px down on a case study, below all 11 studies.
- Home's Prototype and Inspect tabs did nothing. The case study panel never changed, and it repeated the audio player and next-study card that are on the page.

## Approaches
1. **Live inspector (chosen).** The right panel describes what is in view.
2. Tidy only. Less work, but the panel stays static.
3. Client stickers as menu icons. Four studies are Fiserv work, and the logos blur at 16 px.

## What it does
| Part | Where | Job |
| --- | --- | --- |
| Icon set, 16 px grid, 1.5 line | `assets/leftnav.js`, filled into any empty `[data-ico]` | Shows the kind of work: product, AI, design system, tablet, academic. The kind is `icon` in `assets/studies.js`. |
| Open study shows its sections | `data-leftnav="case"` before the section rows, `data-leftnav="rest"` after them | Sections sit under the study they belong to |
| Home tabs | `index.html` | Design: facts for the project in view. Prototype: things to try. Inspect: position, size, type, color. |
| Now reading | `[data-st-live]`, run by `assets/story.js` | Shows the current chapter's `.st-take` text, so there is no second copy to maintain. Hidden in the short version, where that text is already on the page. |

Home's project facts are in `this.meta` in `index.html`. Update them when a study's facts change.

## Left alone
About and Work have no right panel. The canvas color choice still changes only the canvas.
