# QSTP Radar Demo Script

1. Open `/startups` and upload `fixtures/sample-startups.xlsx` to show portfolio intake.
2. Move to `/dashboard` and call out the metric cards and quiet-startup detection.
3. Click `Run Radar Scan` and wait for the progress text to report completion.
4. Show the new review cards created from detected signals.
5. Highlight the `Multi-Startup Opportunities` widget and create one narrative card.
6. Open a review card and click `Ask Founder`.
7. If Twilio is healthy, demonstrate the real WhatsApp flow.
8. If Twilio is unavailable, open `/agents` and use `WhatsApp Simulation Panel` with `yes confirmed`, `please edit the wording`, and `no do not post`.
9. Return to `/agents` and show the founder replies and Slack request history.
10. Open `/content-studio` and generate LinkedIn plus Instagram drafts from a ready review card.
11. Show that rejected startups are excluded and embargoed cards are blocked from generation.
12. Copy or mark a generated draft as published, then point back to the updated review card and startup timeline.

Fallback notes:

- If Fireworks is down, use the cached multi-startup response from `fixtures/ai/demo-fallback-content.json`.
- If Twilio is down, use the built-in WhatsApp simulation panel instead of the external sandbox.
- If Slack is down, show the `slack_agent_requests` records in `/agents` as the audit trail.
