---
name: gmail-clean-links
description: Send Gmail drafts with clean links. Drafts made or sent through the Gmail API/MCP get every link rewritten to https://www.google.com/url?q=...&ust=... (it expires after about a day and then shows a redirect notice). Use this when the user wants drafts sent with the original URLs, or asks to "fix the google links" in Gmail drafts. Needs a browser-automation tool (for example Claude in Chrome) with the user's Gmail open.
---

# Gmail: send drafts with clean links

## Why

When a draft is created (or a message is sent) through the Gmail API or a Gmail MCP
connector, Gmail rewrites every link to `https://www.google.com/url?q=<real URL>&source=gmail&ust=<time>&sa=E`.
This happens at save time, so writing your own `<a href>`, using plain text, or sending
directly all end up the same. The wrapped link expires after about a day, and after that
the reader sees Google's "redirect notice" page.

The only reliable fix is to change the links in the Gmail web editor and send from there.

## Steps

1. **List the drafts** with the Gmail connector (`list_drafts`). Keep only the drafts the
   user asked for. For each, note `draftId` (like `r-123...`) and `messageId` (hex).
   Show the user how many there are and to whom, and get a clear OK before sending:
   sending email cannot be undone.
2. **Pick a subject pattern** that every one of these drafts matches and no other draft
   does. The script refuses to send a draft whose subject does not match.
3. **Open Gmail in the browser tool** (the user's own signed-in tab).
4. **Load the script**: run the contents of `scripts/send-drafts.js` in the page. It defines
   `window.gclSendDrafts`.
5. **Run it**:
   ```js
   gclSendDrafts({ drafts: [{draftId:'r-...', messageId:'1a27...'}], subject: /your pattern/ })
   ```
   Run it only after the user has already said yes in the chat. (`confirm: true` adds a
   browser confirm dialog, which blocks browser-automation tools: do not use it there.)
   It opens each draft, fixes the links, checks that no wrapped link is left, clicks Send,
   and returns `{ sent, skipped }`.
6. **Check the result**: report `sent` and `skipped` to the user. Read one sent message back
   with the Gmail connector (full content) and confirm the `href`s are the original URLs.

To fix links in a single open draft without sending (for example when the user wants to
send it by hand), run `scripts/fix-links.js` in the page.

## Notes

- Do not use the Gmail connector's `send_message`/`reply` for these messages: it wraps the
  links again.
- Do not read a draft back with `get_draft` and write that content into a new draft: the
  wrapped links would become permanent.
- The body is the editor with `g_editable="true"`. The compose window has other
  `role="textbox"` fields (Gemini "help me write"); using one of those sends the draft
  with its links still wrapped.
- Gmail's page layout can change. If a draft cannot be opened or the Send button is not
  found, the script skips it and says why; nothing is sent by guess.
