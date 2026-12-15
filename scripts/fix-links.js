// Gmail: turn https://www.google.com/url?q=...&source=gmail&ust=...&sa=E links
// back into the original URLs in every open compose window.
// Run it in the Gmail tab (console, bookmarklet, or a browser-automation tool).
(() => {
  const dec = s => {
    try {
      const u = new URL(s.replace(/&amp;/g, '&'));
      if (u.hostname === 'www.google.com' && u.pathname === '/url') return u.searchParams.get('q');
    } catch (e) {}
    return null;
  };
  let n = 0;
  for (const ed of document.querySelectorAll('div[contenteditable="true"][g_editable="true"]')) {
    for (const a of ed.querySelectorAll('a[href]')) {
      const o = dec(a.getAttribute('href'));
      if (o) { a.setAttribute('href', o); if (a.textContent.includes('google.com/url')) a.textContent = o; n++; }
    }
    const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), ns = [];
    while (w.nextNode()) ns.push(w.currentNode);
    for (const t of ns) {
      const r = t.nodeValue.replace(/https:\/\/www\.google\.com\/url\?q=([^&\s]+)&source=gmail&ust=\d+&sa=E/g,
        (m, q) => { try { q = decodeURIComponent(q); } catch (e) { return m; } n++; return q; });
      if (r !== t.nodeValue) t.nodeValue = r;
    }
    ed.dispatchEvent(new InputEvent('input', { bubbles: true }));
  }
  console.log(n + ' links fixed');
  return n;
})();
