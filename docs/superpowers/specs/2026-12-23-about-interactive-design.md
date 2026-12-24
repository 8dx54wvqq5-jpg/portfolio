# About page: working Figma file

Abhikant asked for the About page to match the new home page: more Figma, more motion, more to touch. He asked for it to be built and pushed without a review step.

## What the audit found
- The page looked like Figma but did nothing. The Comment tool said its pins were decorative, "100% ▾" was a dead control, and the Layers rows could not be reached by keyboard.
- Motion was one fade-up repeated on every block, plus an endless tools marquee that listed every tool twice.
- The home page stickers and avatar were missing, so the two pages did not feel related.
- "What I bring" listed twelve skills with no link to proof.
- The portrait was a 2.7 MB file.

## What changed, and the job of each piece
| Piece | Job |
| --- | --- |
| Selection box on every frame | Shows this is a design file; also lights up from the Layers panel |
| Photo / Cartoon variant, with stickers to drop on it | Personality, shared with home |
| Brand stickers that peel (`vinyl.js`), each on the role it belongs to | Hiring managers see the names next to the work |
| Career timeline with a playhead (removed the same day) | Abhikant found it not relevant; the rows already show the years |
| Layer slider and "Send it" button | Shows the rule: nothing prints until he says so |
| Skills link to case studies | Turns claims into proof |
| Tools in an auto layout frame with live CSS | Shows he works in both design and code |
| Working comment tool | Gives visitors a way to write to him |

## AI setup section
Abhikant asked for text that shows he can run AI tools on his own. A tool list would not show that, so the section covers three things: a rule visitors can try, what each tool is allowed to do, and two times it went wrong. Every line comes from his real setup.

Surveys point the same way. Resume Genius (2026, reported by Built In) found that 60% of hiring managers want to test or see proof of AI skills. Built In also lists a caught AI mistake as good evidence. Bryce Watson's About page links its claims to public sources, and that is the model used here.

Left out: numbers without a source, and any claim about how accurate Jev is.

## Rejected
- Turning About into a pan and zoom canvas: it is a reading page, and home already does that.
- A bookshelf of tools: still needs his own text for each tool.
- Tabs for the AI section: they would hide content.
- Physics or animation libraries: the site has no build step.

## Rules
All text stays visible. Every control works by keyboard and touch. Reduced motion removes movement but keeps every feature. Code is in `assets/about.js`.
