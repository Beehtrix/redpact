const html = `<!doctype html><html lang="en"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>waitlist-api services</title>
<style>
body{margin:0;color-scheme:light dark;font:13px system-ui;color:CanvasText;display:grid;place-items:center;min-height:100vh;background:radial-gradient(#8883 1px,transparent 1px) center/18px 18px}
main{display:flex;align-items:center;gap:0}
nav{display:grid;gap:14px}
div{display:flex;align-items:center}
section{background:Canvas;border:1px solid #8885;border-radius:10px;padding:14px 20px;min-width:116px}
strong{display:block;font:600 15px monospace;margin-bottom:4px}
small{opacity:.7}
span{width:110px;border-bottom:1px solid;position:relative;text-align:center;line-height:24px;transform:translateY(-12px);opacity:.65}
span:after{content:"";position:absolute;bottom:-4px;right:1px;width:6px;height:6px;border:solid;border-width:1px 1px 0 0;transform:rotate(45deg)}
</style></head><body><main>
<section><strong>waitlist-api</strong><small>Kotlin app</small></section>
<nav>
<div><span>Signups</span><section><strong>mysql</strong><small>Database</small></section></div>
<div><span>Seat counts</span><section><strong>redis</strong><small>Cache</small></section></div>
<div><span>Vacancy notices</span><section><strong>kafka</strong><small>Events</small></section></div>
</nav>
</main></body></html>`;

export const diagramUrl = "data:text/html;charset=utf-8," + encodeURIComponent(html);
