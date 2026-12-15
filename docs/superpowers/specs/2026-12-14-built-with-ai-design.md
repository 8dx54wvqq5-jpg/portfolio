# About page: "How I 3D print with Claude" (short design)

Date: 2026-12-14. Status: approved by Abhikant (revised same day: narrowed from four project cards to one 3D printing workflow). No photos: text only (decided 2026-12-14).

## Intent
Show how Abhikant builds products with AI, using his 3D printing workflow as the proof. He stays the decision-maker; Claude does the checking and writing.

## Goals
- One new section on `About.dc.html` between Experience (`#s1`) and What I bring (`#s2`).
- Six short steps, each backed by a real example from his prints.
- Feels native: white frame on dotted canvas, Fraunces heading, Manrope body, JetBrains Mono step labels.

## Non-goals
Photos or print-plate images of any kind, Muse gadget (a later case study), project cards, collapsible toggles, new libraries, new pages, backend.

## Anti-goals
Invented numbers or claims. Tokens, Wi-Fi details, IPs, serials. Decorative motion with no purpose. Claiming Claude acts without his approval.

## Approaches
1. Four project cards (first pick, replaced once he narrowed the topic).
2. One deep case study page (later option, Muse first).
3. One workflow section: six text steps, no photos (picked).

## The six steps (facts from `AD5X-notes.md`, `bonsai-oura-holder-design.md`, `cad-work/`)
1. Design: he describes the object; Claude writes a short design doc first with goals, anti-goals and each dimension marked as a call. He approves it before anything is built. Example: Bonsai Oura holder.
2. Build: Claude makes the model files from scripts. Example: Arco lamp, laptop stand.
3. Check: before slicing, Claude reads the 3MF and reports fit on the 220 mm bed, overhangs, orientation, supports, temperatures and layers, and flags conflicts (file says 0.16 mm layers, sets 0.12 mm).
4. Slice: Claude slices with the Flashforge and OrcaSlicer tools, sets color per part, reads the loaded filament slots.
5. Gate: Claude never sends a print until he says "send it", and never touches the printer mid-print.
6. Recover and learn: the paper-towel holder froze at 79%; Claude snapshotted state read-only and saved the gcode; he power-cycled and resumed; the lesson went into his notes.
Step wording is drafted by the builder in his voice (abhikant-voice skill) and he approves it. Step 5 gets a small accent because it is the point of the section.

## Layout
Heading, one-line intro, then a vertical list of six rows (mono number, step name, one or two sentences, example chip). One column under 880px. New Layers row in the left panel; later sections renumbered.

## Motion (all reuse existing page tokens)
- Entrance: existing `data-reveal` (0.62s `cubic-bezier(0.16,1,0.3,1)`, 90ms stagger), one index per step.
- Step hover (hover-gated): reuse the `[data-text-focus]` effect (2px shift, blue bar, 150ms).
- Reduced motion: transitions off.
- Rejected: layer-scan effect, tilting cards, marquee, counting-up stats, collapsible steps, any JS beyond existing reveal.

## Left to the builder
Markup, CSS in the existing helmet style block, nav row and scroll-spy check, link checks, desktop and mobile check. No em dashes in copy.

## Open
None. The six-step list may later be trimmed if it reads too heavy for the point ("I work with 3D printers and AI").

## Revision 2026-12-14 (final shape)
Trimmed at his request: heading "I build with AI off the clock too", a short intro, three lines (Design, Check, Send it), and two generic illustrations (`assets/build-printer.svg`, `assets/build-gadget.svg`) captioned "3D PRINTING" and "MUSE GADGET". Not photos of his real prints. Nav and section label read "Beyond work". The six-step list and the photo-free rule above are superseded where they conflict. Copy is a draft for his approval.
