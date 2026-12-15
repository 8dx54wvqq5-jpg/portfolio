# 3D Printing With Claude Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "How I 3D print with Claude" section (six text steps, no photos) to `About.dc.html`.

**Architecture:** Static markup in the existing x-dc page, styled in the existing `<helmet>` style block. It reuses the page's `data-reveal` and `data-text-focus` behavior, so no new JS.

**Tech Stack:** Plain HTML and CSS in `About.dc.html` (rendered by `support.js`). No test runner exists; checks run in the preview server.

**Spec:** `docs/superpowers/specs/2026-12-14-built-with-ai-design.md`

## Global Constraints

- No photos or print-plate images anywhere in the section.
- No em dashes in copy. Facts only from the spec; copy drafted with the `abhikant-voice` skill and approved by Abhikant before commit.
- No tokens, Wi-Fi details, IPs, serials, or invented numbers.
- Reuse existing motion: `data-reveal` (0.62s `cubic-bezier(0.16,1,0.3,1)`, 90ms stagger), `[data-text-focus]`. Hover effects stay inside `@media (hover: hover) and (pointer: fine)`. Reduced motion already covers these attributes.
- Preserve `assets/` structure. Pull before editing. Ask before committing, then push to `main`.

## Review Focus

- Mobile under 880px: one column, no horizontal scroll.
- Layers panel: new row highlights when scrolled to the section, and later rows keep working.
- Scroll-spy: section ids stay unique after the new section.
- Reduced motion: no transitions on the new elements.

---

### Task 1: Section skeleton with placeholder copy

**Files:**
- Modify: `About.dc.html` (new `<section id="s1b" data-frame="s1b" data-screen-label="About / 3D printing">` after the Experience section ends near line 226; a `data-nav="s1b"` row after the `s1` row near line 120)

**Interfaces:**
- Produces: section id `s1b`; step rows carry `data-reveal` 1 to 6 and `data-text-focus`. Task 2 fills the approved copy.

- [ ] **Step 1: Add the section markup**: Fraunces `h2` "How I 3D print with Claude" (same style as the "Experience" `h2`), a one-line intro, then six step rows as a grid (`grid-template-columns: 56px 1fr`; mono number, then name, sentence, and example chip using the `[data-tool-chip]` look), matching the Experience row borders (`1px solid #ECEDF1`). Step 5 gets a `#155DFC` accent on its number and a `#EFF6FF` background. Use the six steps from the spec, with placeholder text.
- [ ] **Step 3: Add the Layers row** `data-nav="s1b"` after the `s1` row, copying that row's markup.
- [ ] **Step 4: Verify** in preview at 1440 and 375 widths: section renders, steps reveal staggered, hover effects work, nav row highlights on scroll, console has no errors. Expected: all true.

### Task 2: Approved copy

**Files:**
- Modify: `About.dc.html` (section `s1b`)

**Interfaces:**
- Consumes: Task 1 markup.

- [ ] **Step 1: Draft the intro and six step texts** with the `abhikant-voice` skill from the spec facts only. Show Abhikant the draft and wait for approval.
- [ ] **Step 2: Insert the approved copy** into section `s1b`.

### Task 3: Final check and ship

- [ ] **Step 1: Run the repo checks** from `AGENTS.md`: internal links resolve, `git status` shows only `About.dc.html` and `docs/`.
- [ ] **Step 2: Check mobile and reduced motion** (emulate `prefers-reduced-motion: reduce`): no transitions, layout intact.
- [ ] **Step 3: Ask Abhikant to approve**, then commit and push to `main`, and append to the Portfolio changelog in Notion.
