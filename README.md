# gmail-clean-links: a Claude Skill

A small [Claude Skill](https://docs.claude.com/en/docs/claude-code/skills) for [Claude Code](https://docs.claude.com/en/docs/claude-code/overview), plus two browser scripts, for one annoying problem:
when you make or send Gmail messages through the Gmail API or a Gmail MCP connector,
Gmail rewrites every link to `https://www.google.com/url?q=...&ust=...`.
After about a day, readers who click see Google's "redirect notice" page.

- `scripts/fix-links.js`: run in the Gmail tab to turn the links in open drafts back into the original URLs.
- `scripts/send-drafts.js`: defines `gclSendDrafts({drafts, subject})`, which opens the given drafts one by one, fixes the links, checks the subject, and sends.
- `SKILL.md`: the skill itself, instructions for Claude Code (use it with a browser tool such as [Claude in Chrome](https://docs.claude.com/en/docs/claude-code/chrome)).

## Install the skill

```
git clone https://github.com/satoru-net/gmail-clean-links ~/.claude/skills/gmail-clean-links
```

Then ask Claude Code something like "send my drafts with clean links". Mirror: https://git.satoru.net/gmail-clean-links/source/

Status: experimental. Gmail's page layout can change at any time.

License: MIT.
