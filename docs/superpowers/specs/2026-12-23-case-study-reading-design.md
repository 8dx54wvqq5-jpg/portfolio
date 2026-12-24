# Case studies: easier to read, move through and use

Abhikant asked for a Turtleneck review of the case studies, then a redesign of how they read, flow and respond. He approved building and pushing it in the same request.

## What the review found
DWS was reviewed on screen at 1440 and 375 px. The other ten were read as text.

| Severity | Finding |
| --- | --- |
| Major | No way to move between sections at 1180 px and below. DWS on a phone was about 14 screens long. |
| Major | No short path. The longest studies run about 2,500 words, and the cover summary did not link to the sections that back it up. |
| Major | The Move and Comment tools were fake, "100% ▾" did nothing, and the section rows could not be reached by keyboard. |
| Minor | Three section trackers competed on wide screens. Some headings only named the section ("Project overview", "My role"). |

Kept: headlines that state the result, the honest limits, the five-row cover summary, the lifecycle rail, the AI intake walkthrough, the audio overview and the next-study card.

## Approaches
1. **One shared reading layer on all 11 studies (chosen).** The full text stays and every study improves the same way.
2. Rewrite the older studies into the newer short shape. Reads best, but cuts content and needs a fact check per study.
3. Collapse every section by default. Quick to scan, but hides the work from people who want the detail.

## What was built (`assets/story.js`)
| Piece | Job |
| --- | --- |
| Short version / Full story switch, with reading times | A recruiter can read a study in one or two minutes. Full stays the default. `?view=short` links to the short one, and the choice lasts for the visit. |
| One written takeaway per section, with "Read this part" | The short version still leads to the detail |
| Chapter bar with previous, next and a list | Works at every width, including phones |
| Links in the cover summary | Each claim points to its section |
| "Your call" question in ten studies | The reader makes a real decision from the project, then sees what Abhikant did and why. No scoring. AI intake already has its walkthrough. |
| Working Move and Comment tools | Shared with the About and Work pages (`assets/about.js`) |
| 20 generic headings rewritten | The headings now carry the story when skimmed |

The chapter bar replaces the tick rail (`assets/section-rail.js`) on the case studies.

## Editing later
The words live in each page: `.st-take`, `.st-call`, `.st-go`. When a section's facts change, update its takeaway too.

Every number in the new text was checked against the page it came from.
