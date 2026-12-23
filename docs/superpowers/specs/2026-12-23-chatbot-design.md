# Chatbot: one content file and a friendlier panel (short design)

Date: 2026-12-23. Status: Abhikant asked for brainstorm, build and push in one request, so this records the choices rather than waiting for approval.

## Intent
Visitors (mostly recruiters) get a chat that feels like him, and he can change what it knows by editing one file.

## What was wrong
- Facts lived in `api/chat.js`, suggested questions in `assets/chatbot.js`. They drifted: the bot said it did not know Engage, and GEA-Spin and Studytable were missing.
- One model with no backup. When Groq retired it in August, every message failed.
- `**bold**` showed as asterisks, and following a case study link lost the conversation.
- A black panel with initials, on a site whose hero is a cartoon of him.

## Approaches: managing it
1. Hosted chatbot platform. Easy dashboard, but monthly cost, their widget look, and another copy of his facts.
2. Notion as the source. Editable from a phone, but every answer depends on Notion, and private notes sit one mistake away from a public bot.
3. **One content file in the repo (picked).** Editable from GitHub on a phone, reviewed in the diff, checked by a script.

## Approaches: the look
Reference: affectUI's chat components, shared 2026-12-23. Its chat parts are paid React components, so only the ideas are used, written from scratch.
1. Keep the dark panel and add motion.
2. **Light panel hosted by the cartoon avatar (picked).** It already exists, watches the cursor and has moods.
3. Full-page chat. Too much for a portfolio.

## Behaviour
- Avatar greets, thinks while waiting, grins when the answer lands. Tap to poke.
- Header says it is the AI version and can get things wrong.
- Answers appear word by word. A case study mentioned in an answer shows as a card with its thumbnail.
- Thumbs up or down go to Clarity as events, without the message text.
- The conversation survives moving between pages in the same tab.
- On phones the panel is a bottom sheet.

## Motion
Press 120ms, rise 220ms, panel 320ms, one small overshoot on pop. Keyboard open and close are instant. Reduced motion keeps fades only.

## Not included
Streaming (answers arrive in about a second), voice, saved transcripts, rate limiting.
