// An example document for the same run history shown in the worktree stories.
export const longReport = `
<style>
* { box-sizing:border-box }
h2 { margin:36px 0 10px; font-size:18px; letter-spacing:-.025em }
p { margin:0 0 16px; max-width:76ch }
small, .note { font-size:13px; color:var(--rp-muted) }
figure { margin:20px 0; border:1px solid var(--rp-line); border-radius:12px; overflow:hidden }
figcaption, .result { background:var(--rp-soft); padding:14px 18px; font-size:14px }
figcaption, .row, .result { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap }
.row { padding:15px 18px; border-top:1px solid var(--rp-line) }
.row small, .case small { display:block; margin-top:3px }
label { display:flex; gap:9px; align-items:center; cursor:pointer; flex:1 }
input { margin:0; width:16px; height:16px; accent-color:var(--rp-accent) }
.row:has(:checked) { background:color-mix(in srgb,var(--rp-accent) 6%,transparent) }
.good { color:var(--rp-add) }
.bad { color:var(--rp-del) }
.result strong { font-size:16px }
.compare { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1px; background:var(--rp-line) }
.case { padding:20px; background:var(--rp-bg) }
.case strong { display:block; font-size:20px; margin:10px 0 4px }
.case p { margin:10px 0 0; font-size:14px }
ol { padding:0; list-style:none; counter-reset:step }
li { position:relative; padding:0 0 24px 42px; counter-increment:step }
li:before { content:counter(step); position:absolute; left:0; width:26px; line-height:26px; text-align:center; background:var(--rp-soft); font-size:13px; border-radius:50% }
li:not(:last-child):after { content:""; position:absolute; left:13px; top:31px; bottom:5px; border-left:1px solid var(--rp-line) }
li:last-child { padding-bottom:0 }
li p { margin:4px 0 0; color:var(--rp-muted); font-size:14px }
table { width:100%; border-collapse:collapse; text-align:left; font-size:14px }
th,td { padding:14px 12px; vertical-align:top; border-bottom:1px solid var(--rp-line) }
th { color:var(--rp-muted); font-weight:500 }
td:first-child { width:38%; font-weight:500 }
summary { font-weight:500; color:var(--rp-fg); padding:14px 0 }
details { border-top:1px solid var(--rp-line) }
details p { font-size:14px }
button[data-file] { font-size:14px }
button:hover { text-decoration:underline }
@media(max-width:540px){.compare{grid-template-columns:1fr}.row{padding:12px}.row label{flex-basis:100%}}
</style>
<p>Refresh a worktree and the run you were investigating stays open. You can compare a failure with a later run, switch branches, and return to the same evidence.</p>
<h2>Try a refresh</h2>
<p>Choose a run below. The preview shows which result opens after a refresh, even when a newer run has finished.</p>
<figure>
<figcaption><strong>feat/run-history</strong><small>Example history · 3 runs</small></figcaption>
<div class="row"><label><input type="radio" name="run" value="42"><span>Run #42 <small>Full run · 2 minutes ago</small></span></label><span class="good">✓ Passed</span></div>
<div class="row"><label><input type="radio" name="run" value="41" checked><span>Run #41 <small>Full run · 18 minutes ago</small></span></label><span class="bad">× Failed</span></div>
<div class="row"><label><input type="radio" name="run" value="40"><span>Run #40 <small>Web only · 36 minutes ago</small></span></label><span class="good">✓ Passed</span></div>
<div class="row"><label><input id="expired" type="checkbox">Saved run expired</label></div>
<div class="result"><span>After refresh</span><strong aria-live="polite" id="outcome">Run #41</strong></div>
</figure>
<p class="note" id="explanation">The saved selection is still in this worktree’s history.</p>
<h2>Why selection matters</h2>
<p>Imagine investigating a failure in run #41. While you read the log, a teammate fixes the problem and run #42 passes. Reloading used to take you away from the failure.</p>
<figure class="compare">
<div class="case"><small>Previous behavior</small><strong>Run #42</strong><span class="good">✓ Passed</span><p>The newest result opens. The original failure takes another trip through the history menu to find.</p></div>
<div class="case"><small>With saved selection</small><strong>Run #41</strong><span class="bad">× Failed</span><p>The original result stays open. Run #42 is still available when you want to compare it.</p></div>
</figure>
<h2>How a run is restored</h2>
<ol>
<li><strong>Identify the worktree</strong><p>Use the active checkout to find its saved selection. Two worktrees can have similarly named branches and different histories.</p></li>
<li><strong>Load the available runs</strong><p>Wait for the history response. A loading state tells us nothing about whether an older result has expired.</p></li>
<li><strong>Match the saved ID</strong><p>Look for the saved run in this history. A new run at the top of the list changes the order while the original ID stays stable.</p></li>
<li><strong>Display the selected evidence</strong><p>Open the matching result and its log. If the saved ID is missing, use the latest available run.</p></li>
</ol>
<button data-file="web/src/selection.ts">View selection.ts ↗</button>
<h2>When history changes</h2>
<p>The fallback depends on which results are available when the worktree opens.</p>
<table>
<thead><tr><th>Situation</th><th>What opens</th></tr></thead>
<tbody>
<tr><td>First visit</td><td>The latest available run for this worktree.</td></tr>
<tr><td>A newer run finishes</td><td>The saved run. The newer result appears in history.</td></tr>
<tr><td>Saved run removed</td><td>The latest remaining run. An unavailable log is never selected.</td></tr>
<tr><td>Switch to another worktree</td><td>That worktree’s own selection, or its latest run on a first visit.</td></tr>
<tr><td>No runs yet</td><td>The empty history view, with no result selected.</td></tr>
</tbody>
</table>
<h2>Review the behavior</h2>
<p>Use two worktrees with separate histories. Pick an older run in the first worktree and a different run in the second. Refresh each one and compare the run ID above the log with your original choice.</p>
<details open><summary>Check a new run arriving</summary><p>Keep an older failure selected while a new run completes. Refresh and confirm that the failure stays visible. Select the new run and refresh again to verify the selection changed.</p><button data-file="web/src/run-list.tsx">View run-list.tsx ↗</button></details>
<details><summary>Check a missing result</summary><p>In the example above, select run #40 and enable “Saved run expired”. The preview should open #42. Clear the checkbox to restore the original history.</p></details>
<details><summary>Check worktree isolation</summary><p>Return to each worktree in turn. A change in one history should leave the other selection untouched.</p><button data-file="web/src/selection.test.ts">View selection.test.ts ↗</button></details>
<script>
document.addEventListener("change", () => {
 const run = document.querySelector("input[name=run]:checked").value;
 const expired = document.getElementById("expired").checked;
 const latest = run === "42" ? "41" : "42";
 document.getElementById("outcome").textContent = "Run #" + (expired ? latest : run);
 document.getElementById("explanation").textContent = expired
   ? "Run #" + run + " is unavailable. The latest remaining run is #" + latest + "."
   : "The saved selection is still in this worktree’s history.";
});
</script>`;
