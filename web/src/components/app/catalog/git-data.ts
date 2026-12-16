import type { Graph, FileChange } from "@/api/generated/git";
import type { Read } from "../resource";
import { signupChanges, stat, total, vacancyChanges } from "../review-examples";

const [alerts, waitlist, cache, alertsTest, waitlistTest] = vacancyChanges;
const file = (path: string, old: string[] | null, next: string[]): FileChange => ({
  path,
  status: old ? "modified" : "added",
  old,
  new: next,
});
// Newest first: sha, parents, message, author, time, changes.
const commits: [string, string[], string, string, string, FileChange[]][] = [
  ["4f9c2e1", ["b7d03a8"], "Notify waiting families when a seat opens", "Mina Cho", "2026-12-15T10:42:00Z", [alerts, cache, alertsTest]],
  ["c81e5d2", ["8a2f6b0"], "Ignore retried signups on insert", "Daniel Ortiz", "2026-12-15T09:18:00Z", signupChanges],
  ["b7d03a8", ["8a2f6b0"], "Add Waitlist.position", "Mina Cho", "2026-12-15T08:05:00Z", [waitlist, waitlistTest]],
  [
    "e2a9f47",
    ["8a2f6b0"],
    "Expire cached seat counts after a minute",
    "Priya Shah",
    "2026-12-14T16:30:00Z",
    [
      file(
        "src/main/kotlin/storage/AvailabilityCache.kt",
        ["        redis.set(key, json.writeValueAsString(value))"],
        ["        redis.set(key, json.writeValueAsString(value), SetArgs().ex(60))"],
      ),
    ],
  ],
  ["8a2f6b0", ["d15c3e9", "6b4e1a7"], "Merge branch 'feat/signup-api'", "Priya Shah", "2026-12-14T11:02:00Z", []],
  [
    "6b4e1a7",
    ["3f80c2d"],
    "Add the signup endpoint",
    "Daniel Ortiz",
    "2026-12-13T17:44:00Z",
    [
      file("src/main/kotlin/waitlist/SignupController.kt", null, [
        '@PostMapping("/daycares/{id}/waitlist")',
        "fun join(@PathVariable id: Long, @AuthenticationPrincipal user: User) =",
        "    Position(waitlists.join(id, user.id))",
      ]),
    ],
  ],
  [
    "d15c3e9",
    ["3f80c2d"],
    "Index the waitlist by daycare",
    "Mina Cho",
    "2026-12-13T14:20:00Z",
    [
      file(
        "src/main/resources/db/migration/V1__create_waitlist.sql",
        ["    user_id BIGINT NOT NULL", ");"],
        ["    user_id BIGINT NOT NULL,", "    INDEX waitlist_order (daycare_id, entry_id)", ");"],
      ),
    ],
  ],
  [
    "3f80c2d",
    ["a90e6c4"],
    "Cache seat counts in Redis",
    "Priya Shah",
    "2026-12-12T15:08:00Z",
    [
      file("src/main/kotlin/storage/AvailabilityCache.kt", null, [
        "data class Availability(val seats: Int, val waiting: Int)",
        "",
        "class AvailabilityCache(private val redis: RedisCommands<String, String>)",
      ]),
    ],
  ],
  [
    "a90e6c4",
    [],
    "Create the waitlist table",
    "Mina Cho",
    "2026-12-12T10:00:00Z",
    [
      file("src/main/resources/db/migration/V1__create_waitlist.sql", null, [
        "CREATE TABLE waitlist_entry (",
        "    entry_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,",
        "    daycare_id BIGINT NOT NULL,",
        "    user_id BIGINT NOT NULL",
        ");",
      ]),
    ],
  ],
];
export const graph: Graph = {
  repo: "waitlist-api",
  repoId: "demo",
  base: "main",
  truncated: false,
  commits: commits.map(([sha, parents, message, author, at]) => ({ sha, parents, message, author, at, verdict: null })),
  branches: [
    { name: "feat/vacancy-alerts", sha: "4f9c2e1", remote: false, checkoutId: null },
    { name: "fix/duplicate-signup", sha: "c81e5d2", remote: false, checkoutId: null },
    { name: "fix/cache-expiry", sha: "e2a9f47", remote: false, checkoutId: null },
    { name: "main", sha: "8a2f6b0", remote: false, checkoutId: null },
    { name: "origin/main", sha: "8a2f6b0", remote: true, checkoutId: null },
    { name: "feat/signup-api", sha: "6b4e1a7", remote: false, checkoutId: null },
  ],
};
const tree = [
  "README.md",
  "build.gradle.kts",
  "infra/services.json",
  ...vacancyChanges.map((f) => f.path),
  "src/main/kotlin/storage/WaitlistDatabase.kt",
  "src/main/kotlin/waitlist/SignupController.kt",
  "src/main/resources/db/migration/V1__create_waitlist.sql",
].toSorted();
export const read: Read = async (path) => {
  const sha = path.split("/")[3];
  const changes = commits.find(([id]) => id === sha)?.[5] ?? [];
  if (path.endsWith("/changes")) {
    return { files: changes, stats: changes.map(stat), total: total(changes), truncated: false };
  }
  if (path.endsWith("/tree")) {
    return { paths: tree, truncated: false };
  }
  const shown = changes.find((f) => path.endsWith("/files/" + f.path));
  return { path: shown?.path, lines: shown?.new ?? [] };
};
