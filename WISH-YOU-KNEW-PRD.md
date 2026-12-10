# WISH YOU KNEW — One-Page PRD

**Product:** a human-made library of things people wish they had known before a meaningful life moment. **Promise:** find a short, honest perspective from someone who has already been there. This offers lived experience, not authoritative advice, diagnosis or AI-generated answers.

## Audience and experience

**Readers:** people approaching a transition—starting a job, moving, becoming a parent, beginning a creative project—who want candid perspective. **Contributors:** people willing to leave a note for the next person. The payoff is recognition and one useful thought: “I’m not the only one, and now I know something I didn’t.”

**Core loop:** choose a moment → read real first-person notes → leave one → see new notes arrive. Each note answers: *What do you wish you’d known before this moment?* Keep it brief and specific. Label the moment, show the real contribution count, and never invent stories or imply a small sample represents everyone.

**Event MVP:** launch one collection, **“Before your first hackathon,”** so attendees can contribute from firsthand experience. Read notes, submit anonymously, and watch a new note appear live. Broader life moments are the product vision, not event scope. Exclude AI, accounts, search, profiles, comments, private messaging, uploads and recommendations.

## Site and visual direction

One responsive page with three states: **Welcome** (purpose, “Read the notes” primary action, “Leave one” secondary); **Collection** (prompt, count, readable note stream, live status); **Contribute** (one text field, optional broad tag, privacy reminder, submit and success state). Design empty, loading, error and reconnect states. Keep navigation to title, “How it works” and return-to-top.

Use Active Theory as inspiration for a dark immersive canvas and restrained navigation, with an original editorial identity. In my inspection the reference showed a dark animated canvas and minimal Work/Contact/audio controls; richer detail did not render reliably. Do not copy its assets or branding. Use near-black, warm ivory, one coral/amber accent and a quiet line motif connecting arriving notes. Pair expressive display type with highly readable body text; let real stories carry the page. Avoid stock gradients, glass cards, filler copy, meaningless 3D blobs and repetitive AI-template tiles. Motion stays subtle, optional and nonessential; no autoplay sound, scroll hijacking or flashing. Support keyboard use, screen readers, reduced motion and strong contrast. [Active Theory](https://activetheory.net/) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Functional and Supabase requirements

Supabase is the full application backend. Keep the data model to **Moments** (title, slug, prompt, active state) and **Notes** (moment, body, optional category, creation time, moderation state). Validate required text and a short maximum length in both interface and database; display submissions as plain text. Reactions can wait.

Use **Database** to persist/retrieve notes and **Realtime** to show newly published notes without refresh; both must be visible in the actual experience. Subscribe only to relevant collection changes, show connection status, and reload current notes after reconnect. Enable RLS on exposed tables; allow only intended public reads and contribution writes. Never put a secret/service key in browser code. Ask for no names, emails or sensitive details; remind contributors not to include identifying information. [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes) · [API keys](https://supabase.com/docs/guides/getting-started/api-keys).

**After the event:** add ownership/deletion, abuse throttling, moderation/reporting, retention policy and privacy notice before broad public use. Do not add anonymous Auth merely to meet the Supabase feature requirement: its documented default IP rate limit is 30 sign-ins/hour and could constrain a room event. [Anonymous Auth limits](https://supabase.com/docs/guides/auth/auth-anonymous).

## Ready-to-demo criteria and risks

Ready when a first-time visitor understands the purpose in seconds; a real note persists after refresh; a second session receives a live update; empty/error/reconnect states explain themselves; mobile text is readable; RLS is enabled; and the public URL and repository work. Track real submissions, live updates and failures—not vanity counts.

**Risks and response:** generic quote-board feel → use moment-specific prompts and human editorial voice; empty feed → invite real attendees to contribute; identifying or unsafe content → prompt boundaries, length limits, reporting/moderation before production; broken Realtime → visible status plus refresh fallback; visual effects overpower writing → make content the focal point. Build the complete read/submit/live-update loop, then refine the first screen. Builder Day requires a live URL, public GitHub repo and genuine use of at least two Supabase features. Submission captures a one-time preview, so submit only when the main interaction works and the page explains itself. [Official rules](https://supabase.com/builderday/rules) · [FAQ](https://supabase.com/builderday/faq).
