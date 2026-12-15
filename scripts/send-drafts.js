// Gmail: open the given drafts one by one, fix google.com/url links, check the
// subject, and send. Nothing else is touched.
//
// Usage (in the Gmail tab):
//   gclSendDrafts({
//     drafts: [{ draftId: 'r-123...', messageId: '1a27a8...' }, ...], // from the Gmail API / MCP list_drafts
//     subject: /May I feature .* on example\.com\?/,                    // every subject must match
//     confirm: false                                                    // true = window.confirm() first (blocks browser-automation tools)
//   }).then(r => console.log(r));
// Returns { sent: [...subjects], skipped: [...reasons] }.
window.gclSendDrafts = async ({ drafts, subject, confirm: ask = false }) => {
  // The message body is the editor Gmail marks g_editable="true"; other role=textbox
  // fields in the compose window (Gemini "help me write" prompt) must not be used.
  const BODY = 'div[contenteditable="true"][g_editable="true"]';
  const sl = ms => new Promise(r => setTimeout(r, ms));
  const wait = async (f, t) => { const e = Date.now() + t; while (Date.now() < e) { const v = f(); if (v) return v; await sl(250); } return null; };
  const vis = e => e && e.offsetParent !== null;
  const dq = q => { try { return decodeURIComponent(q); } catch (e) { return null; } };
  const dec = s => { try { const u = new URL(s.replace(/&amp;/g, '&')); if (u.hostname === 'www.google.com' && u.pathname === '/url') return u.searchParams.get('q'); } catch (e) {} return null; };
  const fix = ed => {
    for (const a of ed.querySelectorAll('a[href]')) { const o = dec(a.getAttribute('href')); if (o) { a.setAttribute('href', o); if (a.textContent.includes('google.com/url')) a.textContent = o; } }
    const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) ns.push(w.currentNode);
    for (const t of ns) { const r = t.nodeValue.replace(/https:\/\/www\.google\.com\/url\?q=([^&\s]+)&source=gmail&ust=\d+&sa=E/g, (m, q) => dq(q) || m); if (r !== t.nodeValue) t.nodeValue = r; }
    ed.dispatchEvent(new InputEvent('input', { bubbles: true }));
  };
  const bad = ed => [...ed.querySelectorAll('a[href]')].some(a => a.getAttribute('href').includes('google.com/url')) || ed.innerText.includes('google.com/url');
  const ids = drafts.map(d => `thread-f:${BigInt('0x' + d.messageId)}%2Bmsg-a:${d.draftId}`);
  if (ask && !confirm(`Fix links and send ${ids.length} drafts?`)) return { sent: [], skipped: ['cancelled'] };
  const sent = [], skipped = [], seen = new Set();
  const test = v => { subject.lastIndex = 0; return subject.test(v); };
  for (let i = 0; i < ids.length; i++) {
    location.hash = '#drafts?compose=' + ids[i];
    // only an editor this run has not used yet: a skipped draft can stay open
    const ed = await wait(() => [...document.querySelectorAll(BODY)].filter(e => vis(e) && !seen.has(e)).pop(), 15000);
    if (!ed) { skipped.push(`${drafts[i].draftId}: could not open`); continue; }
    seen.add(ed);
    await sl(1500);
    const box = ed.closest('[role="dialog"]');
    if (!box) { skipped.push(`${drafts[i].draftId}: compose window not found`); continue; }
    // subject from the same compose window as the body
    const sub = box.querySelector('input[name="subjectbox"]');
    if (!sub || !test(sub.value)) { skipped.push(`${drafts[i].draftId}: subject does not match (${sub && sub.value})`); continue; }
    fix(ed); await sl(800);
    if (bad(ed)) { skipped.push(`${sub.value}: links still wrapped`); continue; }
    const btn = [...box.querySelectorAll('div[role="button"]')].find(b => vis(b) && /^(Send|送信)/.test(b.getAttribute('data-tooltip') || b.getAttribute('aria-label') || b.innerText || ''));
    if (!btn) { skipped.push(`${sub.value}: send button not found`); continue; }
    btn.click();
    if (await wait(() => !ed.isConnected || !vis(ed), 15000)) sent.push(sub.value); else skipped.push(`${sub.value}: not sure it was sent`);
    await sl(2500);
  }
  return { sent, skipped };
};
