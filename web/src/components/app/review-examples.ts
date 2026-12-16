import type { FileChange } from "@/api/generated/git";
import type { Tree } from "./navigation";

// One small Kotlin backend, a daycare waitlist, told the same way in every
// sample: the inbox rows, the reports, the diffs, the runs and the Git graph.

// feat/vacancy-alerts: opening seats notifies the families at the front.
export const vacancyChanges: FileChange[] = [
  {
    path: "src/main/kotlin/waitlist/VacancyAlerts.kt",
    status: "added",
    old: null,
    new: [
      "package com.example.channel.waitlist",
      "",
      "import com.example.channel.messaging.VacancyNotice",
      "",
      "/** Opens seats at a daycare and tells the families at the front of its waitlist. */",
      "class VacancyAlerts(",
      "    private val waitlist: Waitlist,",
      "    private val send: (VacancyNotice) -> Unit,",
      "    private val forget: (Long) -> Unit,",
      ") {",
      "    fun open(daycareId: Long, seats: Int): List<Long> {",
      "        val families = waitlist.openSeats(seats)",
      '        families.forEach { send(VacancyNotice(daycareId.toString(), "seat-for-$it", "ko")) }',
      "        forget(daycareId)",
      "        return families",
      "    }",
      "}",
    ],
  },
  {
    path: "src/main/kotlin/waitlist/Waitlist.kt",
    status: "modified",
    old: ["    fun waiting(): List<Long> = users.toList()", "}"],
    new: [
      "    fun waiting(): List<Long> = users.toList()",
      "",
      "    /** The user's 1-based position, or null when they are not waiting. */",
      "    fun position(userId: Long): Int? = users.indexOf(userId).takeIf { it >= 0 }?.plus(1)",
      "}",
    ],
  },
  {
    path: "src/main/kotlin/storage/AvailabilityCache.kt",
    status: "modified",
    old: [
      "    fun read(daycareId: Long, load: () -> Availability): Availability {",
      '        val key = "availability:v2:$daycareId"',
      "        val cached = redis.get(key)",
      "        if (cached != null) {",
      "            val value = json.readTree(cached)",
      '            return Availability(value.required("seats").asInt(), value.required("waiting").asInt())',
      "        }",
      "        val value = load()",
      "        redis.set(key, json.writeValueAsString(value), SetArgs().ex(60))",
      "        return value",
      "    }",
      "}",
    ],
    new: [
      "    fun read(daycareId: Long, load: () -> Availability): Availability {",
      "        val key = key(daycareId)",
      "        val cached = redis.get(key)",
      "        if (cached != null) {",
      "            val value = json.readTree(cached)",
      '            return Availability(value.required("seats").asInt(), value.required("waiting").asInt())',
      "        }",
      "        val value = load()",
      "        redis.set(key, json.writeValueAsString(value), SetArgs().ex(60))",
      "        return value",
      "    }",
      "",
      "    /** Drops the cached counts so the next read sees the opened seats. */",
      "    fun forget(daycareId: Long) {",
      "        redis.del(key(daycareId))",
      "    }",
      "",
      '    private fun key(daycareId: Long) = "availability:v2:$daycareId"',
      "}",
    ],
  },
  {
    path: "src/test/kotlin/waitlist/VacancyAlertsTest.kt",
    status: "added",
    old: null,
    new: [
      "package com.example.channel.waitlist",
      "",
      "import com.example.channel.messaging.VacancyNotice",
      "import kotlin.test.Test",
      "import kotlin.test.assertEquals",
      "",
      "class VacancyAlertsTest {",
      "    private data class Case(val name: String, val waiting: List<Long>, val seats: Int, val notified: List<Long>)",
      "",
      "    @Test",
      "    fun `opening seats notifies families in join order`() {",
      "        val cases = listOf(",
      '            Case("one seat", listOf(7, 3, 9), 1, listOf(7)),',
      '            Case("two seats", listOf(7, 3, 9), 2, listOf(7, 3)),',
      '            Case("more seats than families", listOf(7), 3, listOf(7)),',
      "        )",
      "        for (c in cases) {",
      "            val waitlist = Waitlist().apply { c.waiting.forEach { join(it) } }",
      "            val sent = mutableListOf<VacancyNotice>()",
      "            val alerts = VacancyAlerts(waitlist, sent::add) {}",
      "",
      "            assertEquals(c.notified, alerts.open(daycareId = 12, seats = c.seats), c.name)",
      "            assertEquals(c.notified.size, sent.size, c.name)",
      "        }",
      "    }",
      "}",
    ],
  },
  {
    path: "src/test/kotlin/waitlist/WaitlistTest.kt",
    status: "modified",
    old: ["        assertEquals(1, list.join(7))", "    }", "}"],
    new: [
      "        assertEquals(1, list.join(7))",
      "    }",
      "",
      "    @Test",
      "    fun `position counts from the front`() {",
      "        val list = Waitlist()",
      "        listOf(7L, 3L, 9L).forEach { list.join(it) }",
      "",
      "        assertEquals(2, list.position(3))",
      "        assertEquals(null, list.position(4))",
      "    }",
      "}",
    ],
  },
];

// fix/duplicate-signup: the unique index the MySQL test now trips over.
export const signupChanges: FileChange[] = [
  {
    path: "src/main/kotlin/storage/WaitlistDatabase.kt",
    status: "modified",
    old: ['            "INSERT INTO waitlist_entry (daycare_id, user_id) VALUES (?, ?)",'],
    new: ['            "INSERT IGNORE INTO waitlist_entry (daycare_id, user_id) VALUES (?, ?)",'],
  },
  {
    path: "src/main/resources/db/migration/V3__drop_legacy_signups.sql",
    status: "added",
    old: null,
    new: ["-- Retried signups from the legacy client are now ignored on insert.", "DELETE FROM waitlist_entry WHERE user_id = 0;"],
  },
];

// Counts lines the way the diff view pairs them: what the longest common run
// of lines leaves on each side.
export function stat({ path, old, new: next }: FileChange) {
  const before = old ?? [];
  const after = next ?? [];
  let row = Array<number>(after.length + 1).fill(0);
  for (const line of before) {
    const above = row;
    row = [0];
    after.forEach((other, j) => row.push(line === other ? above[j] + 1 : Math.max(above[j + 1], row[j])));
  }
  const common = row[after.length];
  return { path, insertions: after.length - common, deletions: before.length - common };
}
export function total(changes: FileChange[]) {
  const stats = changes.map(stat);
  return {
    changed: stats.length,
    insertions: stats.reduce((sum, file) => sum + file.insertions, 0),
    deletions: stats.reduce((sum, file) => sum + file.deletions, 0),
  };
}

export const paths = vacancyChanges.map((file) => file.path);
const common = { base: "main", report: null, run: null, repoId: "0", repo: "waitlist-api" };
const at = (id: string) => ({ ...common, checkoutId: id, path: "/work/waitlist-api/" + id });
export const rows: Tree[] = [
  {
    ...at("vacancy"),
    files: vacancyChanges.map(stat),
    report: { id: "vacancy", state: "review", submittedAt: "2026-12-15" },
    branch: "feat/vacancy-alerts",
    group: "needs_you",
    verdict: { state: "ready", reasons: [] },
  },
  {
    ...at("signup"),
    files: signupChanges.map(stat),
    report: { id: "signup", state: "review", submittedAt: "2026-12-15" },
    branch: "fix/duplicate-signup",
    group: "blocked",
    verdict: { state: "blocked", reasons: ["new_failures"] },
  },
  { ...at("search"), branch: "feat/waitlist-search", group: "in_progress", verdict: null },
  { ...at("docs"), branch: "docs/local-setup", group: "unsubmitted", verdict: null },
  { ...at("expiry"), branch: "fix/cache-expiry", group: "done", reasons: [{ kind: "pr_open" }], verdict: null },
  { ...at("signup-api"), branch: "feat/signup-api", group: "done", reasons: [{ kind: "merged" }], verdict: null },
];
