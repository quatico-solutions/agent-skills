# @quatico-solutions/agent-skills

## 3.23.2

### Patch Changes

- [#152](https://github.com/quatico-solutions/agent-skills/pull/152) [`cb4c811`](https://github.com/quatico-solutions/agent-skills/commit/cb4c811f5310ba1c91a9b29d69fa90600ecae913) Thanks [@jwloka](https://github.com/jwloka)! - bb: finds its token over SSH, in tmux and in background processes on macOS. `bb` names the login keychain by path when it reads or stores its credentials, because outside a desktop session `security` searches only the System keychain

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.23.1

### Patch Changes

- [#150](https://github.com/quatico-solutions/agent-skills/pull/150) [`93b0f64`](https://github.com/quatico-solutions/agent-skills/commit/93b0f6432455e967a8b8a230d81e8f7dad4fe601) Thanks [@eins78](https://github.com/eins78)! - bb: `bb browse <old path> --pr <n>` for a renamed file links the anchor of the new path, the only anchor Bitbucket gives a renamed file, and notes the rename on stderr

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.23.0

### Minor Changes

- [#141](https://github.com/quatico-solutions/agent-skills/pull/141) [`cba5707`](https://github.com/quatico-solutions/agent-skills/commit/cba5707d8f0a90134331d03084ddbe3d0dd96623) Thanks [@jwloka](https://github.com/jwloka)! - bb: a workspace, project or repository access token in `BB_ACCESS_TOKEN` is sent as `Authorization: Bearer`, wins over `BB_EMAIL`/`BB_TOKEN` with no fallback, and has its own request count and pause; `bb whoami` and `bb rate-limit` name it

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#149](https://github.com/quatico-solutions/agent-skills/pull/149) [`a1dad90`](https://github.com/quatico-solutions/agent-skills/commit/a1dad904684228d88801d17cb10e255eb67246d8) Thanks [@eins78](https://github.com/eins78)! - bb: `bb browse` prints or opens the web URL of a repository, file, branch, commit or PR after checking that the path and the ref exist

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.22.3

### Patch Changes

- [#143](https://github.com/quatico-solutions/agent-skills/pull/143) [`40121a3`](https://github.com/quatico-solutions/agent-skills/commit/40121a393992b36b8931484fe722cb937104704a) Thanks [@jwloka](https://github.com/jwloka)! - `bb pr list --state declined` works under a Turkish locale on Linux: `bb` uppercases flag values under `LC_ALL=C`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.22.2

### Patch Changes

- [#139](https://github.com/quatico-solutions/agent-skills/pull/139) [`d956b63`](https://github.com/quatico-solutions/agent-skills/commit/d956b631224314a67c38aec7e2a758ba88b83b82) Thanks [@jwloka](https://github.com/jwloka)! - `bb` gives an account with a non-ASCII email the same ledger key in every locale: it lowercases A-Z only, under `LC_ALL=C`. An email with A-Z that a Turkish or Azerbaijani locale lowercased differently also gets a new key, the one Plot's fleetd uses.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

- [#138](https://github.com/quatico-solutions/agent-skills/pull/138) [`4728115`](https://github.com/quatico-solutions/agent-skills/commit/472811552b0168327282126300248705dae6c92b) Thanks [@jwloka](https://github.com/jwloka)! - `bb` reads `-R workspace/repo` at any position, so `bb pr list -R ws/repo` works like `bb -R ws/repo pr list`. Two `-R` with different values exit 1.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.22.1

### Patch Changes

- [#136](https://github.com/quatico-solutions/agent-skills/pull/136) [`f450b6a`](https://github.com/quatico-solutions/agent-skills/commit/f450b6ab1d810fc3a94905502fb4744a536ed3ef) Thanks [@eins78](https://github.com/eins78)! - bb: an existing state directory must belong to the user and must not be world-writable, a Retry-After above a day counts as a day, and the exit-75 guidance in SKILL.md opens with the time to wait

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.22.0

### Minor Changes

- [#133](https://github.com/quatico-solutions/agent-skills/pull/133) [`ab1ef6c`](https://github.com/quatico-solutions/agent-skills/commit/ab1ef6cd8a8d66a291d875ae323fcc6d4635f37d) Thanks [@eins78](https://github.com/eins78)! - bb: an hourly request budget per account and machine (800 by default, `BB_HOURLY_LIMIT`), a pause for every bb process after a rate limit, and `bb rate-limit`; a listing no longer retries a rate-limited page; `pr list` and `pr view` with `--json checks`, `source branches` and `pr create` without `--base` exit 75 on a rate limit instead of printing `UNKNOWN`, an unmarked list or creating a PR against a guessed base branch; `pr create` without `--base` falls back to the git default branch, then `main`, when the lookup fails for another reason

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.21.0

### Minor Changes

- [#131](https://github.com/quatico-solutions/agent-skills/pull/131) [`48d480f`](https://github.com/quatico-solutions/agent-skills/commit/48d480f8723c086a1b58ee3ca66ead04aa22080f) Thanks [@eins78](https://github.com/eins78)! - bb: `source ls` and `source tags` read every page and take `--limit`; `source search` fails at once because Bitbucket deprecated code search

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
    tuned-against: claude-sonnet-5
  -->

## 3.20.0

### Minor Changes

- [#127](https://github.com/quatico-solutions/agent-skills/pull/127) [`35ff547`](https://github.com/quatico-solutions/agent-skills/commit/35ff5472ff0f56afd36e587986240d08addffa1a) Thanks [@eins78](https://github.com/eins78)! - dedicated-browser: the cmux backend uses cmux's Default profile by default, as the agents' browser, while the human keeps their own logins in another browser. A profile of the agent's own is opt-in with `DEDICATED_BROWSER_CMUX_PROFILE`. An agent inside cmux now gets the cmux backend whenever cmux's browser is enabled, with no setup step, and Chrome when it is off; `setup` follows the same rule. In the opt-in mode, `setup` keeps the human's last-used cmux profile: `cmux browser profiles add` had made the new agent profile the last-used one.

  <!--
  bumps:
    skills:
      dedicated-browser: minor
    tuned-against: claude-opus-5-5
  -->

## 3.19.0

### Minor Changes

- [#122](https://github.com/quatico-solutions/agent-skills/pull/122) [`2a5891f`](https://github.com/quatico-solutions/agent-skills/commit/2a5891f9f865e300867e70f0b0539149494c077c) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb --version` prints `bb <version> (quatico-bb — brew install quatico-solutions/tap/quatico-bb)` and the first line of `bb --help` names the same package and install command. Before, `bb --version` printed `bb 1.12.1`, which did not tell the three Homebrew packages that answer to `bb` apart ([#113](https://github.com/quatico-solutions/agent-skills/issues/113)). The SKILL.md lists the three packages and tells an agent to stop and report when `bb --version` does not contain `quatico-bb`. The first two words stay `bb <version>`; Plot's `bb_identify` reads the first semver and the word `quatico` from the line.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#120](https://github.com/quatico-solutions/agent-skills/pull/120) [`3313740`](https://github.com/quatico-solutions/agent-skills/commit/3313740a18fea2c712b07c72cce5e0a440745330) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb pr list --head <branch>` lists the PRs of one source branch in one request, e.g. `bb pr list --head <branch> --state merged`. Repeat the flag to cover several branches. Before, finding the merged PR of a deleted branch took `--state merged --all` (3532 PRs in `quatico/ewz-kus-portal`) or a hand-built `bb api` query. `--head` keeps the open default for `--state`. A branch name containing `"` exits 1 with `error: --head cannot contain '"'`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#124](https://github.com/quatico-solutions/agent-skills/pull/124) [`bfc0de2`](https://github.com/quatico-solutions/agent-skills/commit/bfc0de2e72e8b837c9d3141c02210d773f4d4047) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api, handling-pull-requests, working-with-bitbucket-web, bye: run `bb --version | grep -q quatico-bb` before the first `bb` call. `install-dependencies.sh` runs the same check on the installed binary and exits 1 with the install command when it prints another package. In `working-with-bitbucket-api` step 0, an absent `bb` says `bb is not installed`; a foreign `bb` (`bb-cli`, the `bb` cask) stops with one line naming it and `brew install quatico-solutions/tap/quatico-bb`. Before, a wrong `bb` failed later on an unknown flag with no hint of the wrong install.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
      handling-pull-requests: patch
      working-with-bitbucket-web: patch
      bye: patch
  -->

- [#121](https://github.com/quatico-solutions/agent-skills/pull/121) [`73d4260`](https://github.com/quatico-solutions/agent-skills/commit/73d4260074e0141309e291173c8d692e08885060) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb whoami` prints the authenticated Bitbucket account and where its credentials come from, one fact per line: `nickname`, `display_name`, `account_id`, `credentials` (`BB_TOKEN env` or `keychain (com.quatico.bitbucket-cli)`). It never prints the token or the email, and exits 1 when no credentials work. `bb auth status` runs the same code. Both `--json` forms now print `{nickname, display_name, account_id, uuid, credentials}` instead of the raw `/user` body; `bb api /user` still returns the raw body. Before, `bb whoami` answered `unknown command: whoami`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#125](https://github.com/quatico-solutions/agent-skills/pull/125) [`71771b5`](https://github.com/quatico-solutions/agent-skills/commit/71771b5ea90eb4516a68b50875a2067583642740) Thanks [@eins78](https://github.com/eins78)! - dedicated-browser: a second backend, the browser built into cmux, for agents running inside the cmux terminal. It opens a pane beside the agent's terminal in a cmux browser profile of its own; the agent drives it with `dedicated-browser run`.

  <!--
  bumps:
    skills:
      dedicated-browser: minor
    tuned-against: claude-opus-5-5
  -->

### Patch Changes

- [#123](https://github.com/quatico-solutions/agent-skills/pull/123) [`9feb758`](https://github.com/quatico-solutions/agent-skills/commit/9feb7582e703f20336e0062d357f1d2f517f2d5b) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb api` accepts a path without a leading `/`. Before, `bb api repositories/…` requested `…/2.0repositories/…` and answered `HTTP 403 — Forbidden`. A full URL on the API base, such as a `next` link from a listing, is also accepted. Any other URL exits 1 with `error: bb api takes a path on <base>, not a URL` and sends no request, so the token never goes to another host.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

- [#119](https://github.com/quatico-solutions/agent-skills/pull/119) [`16ea1b4`](https://github.com/quatico-solutions/agent-skills/commit/16ea1b46c2cd418bde55d5522228c876d9d26b99) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb` exits 75 (`EX_TEMPFAIL`) on HTTP 429 in every command, so a script can tell "wait and retry" from "fix the call". Before, a rate limit exited 1, the status of every usage error. Listings print `error: rate limited after <n> rows`, plus ` — Bitbucket asked to wait <s> s` when the final answer carries `Retry-After`, with the raw value instead of the 60 s retry cap. Single requests print `error: rate limited`. Neither message contains `429`. `pr create --reviewer` no longer reports "cannot resolve reviewer" when the lookup is rate limited. `bb --help` and SKILL.md list the exit codes.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

- [#117](https://github.com/quatico-solutions/agent-skills/pull/117) [`e215a16`](https://github.com/quatico-solutions/agent-skills/commit/e215a16a778c68e805d024c253b5ab41662c50d7) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb` exits 1 with `error: no response from Bitbucket` when a request gets no HTTP answer. Before, `bb pr list --all --json` against an unreachable API printed `[]` and exited 0, and `bb auth status` printed nothing and exited 0. Only a 2xx status now counts as success in all five status checks (`bb api`, listings, raw reads, uploads, `auth login`). `auth login` no longer stores credentials after a failed connection. SKILL.md tells script authors to check `bb`'s exit status, or to set `pipefail` when piping `bb`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

- [#126](https://github.com/quatico-solutions/agent-skills/pull/126) [`fcc8196`](https://github.com/quatico-solutions/agent-skills/commit/fcc8196fe2b56118795f697caddfb18dba271d16) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: every `bb` command now prints one stderr line when it has no credentials and one when a request gets no HTTP answer. Missing credentials print `error: no Bitbucket API token found — run: bb auth login, or export BB_TOKEN=<token>` (three lines before). No response prints `error: no response from Bitbucket (<reason>)`, where the reason is curl's own text, for example `Failed to connect to 127.0.0.1 port 9 after 0 ms: Couldn't connect to server`; curl's separate `curl: (N) …` line no longer appears. Exit codes stay the same (1 for errors, 75 for HTTP 429). Scripts that match the old multi-line text must match the new line. `bb auth status` text output also changed in [#121](https://github.com/quatico-solutions/agent-skills/pull/121): it prints `nickname`, `display_name`, `account_id` and `credentials` lines, and its `--json` form prints `{nickname, display_name, account_id, uuid, credentials}`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.18.3

### Patch Changes

- [#115](https://github.com/quatico-solutions/agent-skills/pull/115) [`e041a2f`](https://github.com/quatico-solutions/agent-skills/commit/e041a2f0f67c64477174a53cada69dd85984cc14) Thanks [@jwloka](https://github.com/jwloka)! - adopt-agentic-workflow: the phase map it writes into a hub doc has five phases (Discovery, Design, Development, Testing, Released) and names the Plot plan state of each, matching the phases on Plot 2.29.0's board. Design is marked optional. The trigger list keeps `agentic workflow` and `four-phase workflow` and adds `five-phase workflow`.

  <!--
  bumps:
    skills:
      adopt-agentic-workflow: patch
  -->

## 3.18.2

### Patch Changes

- [#109](https://github.com/quatico-solutions/agent-skills/pull/109) [`9fe3678`](https://github.com/quatico-solutions/agent-skills/commit/9fe367857e2d1ff12a53ed2c7098920886a8b35c) Thanks [@eins78](https://github.com/eins78)! - dedicated-browser: `start` opens Chrome for Testing through macOS `open`, so passkeys from a phone (QR code) work. Started from a shell, the terminal app was the browser's responsible process, and Chrome turns off Bluetooth when that process does not declare it: the sign-in dialog had no phone option. The smoke test checks this in `chrome://device-log`.

  <!--
  bumps:
    skills:
      dedicated-browser: patch
  -->

## 3.18.1

### Patch Changes

- [#106](https://github.com/quatico-solutions/agent-skills/pull/106) [`7780319`](https://github.com/quatico-solutions/agent-skills/commit/778031943173205b6227db0381487d4583a68c62) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: paged `bb` listings retry HTTP 429 up to 5 times per page, waiting 2, 4, 8, 16 and 32 seconds (or `Retry-After`, at most 60 seconds), and print each wait on stderr. Three short retries were too few for `bb pr list --all` on a repository with 3519 merged PRs.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.18.0

### Minor Changes

- [#103](https://github.com/quatico-solutions/agent-skills/pull/103) [`722d226`](https://github.com/quatico-solutions/agent-skills/commit/722d2267ca92f759f188d1a4c39d38edee760691) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb pr list --limit <n>` follows Bitbucket's `next` links until it holds `n` rows, and the fixed 10-page cap is gone. New flags: `--all` (every page) and `--updated-since <ISO>` (inclusive, server-side). `pr list` sends `pagelen=50` and warns on stderr when the default limit truncates the listing. Every paged `bb` listing retries HTTP 429 up to 3 times per page, then exits with `error: rate limited after <n> rows` and prints no rows.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#102](https://github.com/quatico-solutions/agent-skills/pull/102) [`eaf11d8`](https://github.com/quatico-solutions/agent-skills/commit/eaf11d8c850ee9501a16eb2a5f8b8e116b2bcc8f) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb pr merge --match-head-commit <sha>` refuses a PR whose head moved after review (issue [#100](https://github.com/quatico-solutions/agent-skills/issues/100))

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

### Patch Changes

- [#101](https://github.com/quatico-solutions/agent-skills/pull/101) [`7bda285`](https://github.com/quatico-solutions/agent-skills/commit/7bda285d299f16a4d40b15d0a92a73c5de51d5c8) Thanks [@jwloka](https://github.com/jwloka)! - working-with-bitbucket-api: `bb pr view <id> --json <fields>` no longer answers a false `HTTP 404`. The field list was read as the PR id. `pr view` now takes a field list and `--jq` like `pr list`, rejects a non-numeric id and `--comments` with a field list before any request, and `--json 42` keeps 42 as the id.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.17.1

### Patch Changes

- [#95](https://github.com/quatico-solutions/agent-skills/pull/95) [`b083fbd`](https://github.com/quatico-solutions/agent-skills/commit/b083fbdc9de683a9c4b435ed39fcd2f0603462b0) Thanks [@eins78](https://github.com/eins78)! - bb: detect the repository from `ssh.bitbucket.org` remotes (Bitbucket's new SSH hostname from 2026-11-12)

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.17.0

### Minor Changes

- [#92](https://github.com/quatico-solutions/agent-skills/pull/92) [`ab48e97`](https://github.com/quatico-solutions/agent-skills/commit/ab48e975b6a76564a2f0a6e4d83fa95736ee4461) Thanks [@eins78](https://github.com/eins78)! - dedicated-browser: a new profile gets a window theme color, so the agent's browser looks unlike the human's own. The default is Chrome's own "Orange"; `DEDICATED_BROWSER_COLOR` takes the name of another Chrome theme color, or `none`. The color is written once, when the profile is created: an existing profile keeps its look.

  <!--
  bumps:
    skills:
      dedicated-browser: minor
    tuned-against: claude-opus-5-5
  -->

### Patch Changes

- [#90](https://github.com/quatico-solutions/agent-skills/pull/90) [`573a706`](https://github.com/quatico-solutions/agent-skills/commit/573a706c6755f5c4e1a94c5d13b96ef4f4fa49e1) Thanks [@eins78](https://github.com/eins78)! - dedicated-browser: remove `DialMediaRouteProvider` from `--disable-features`. Chromium has no feature of that name since 153, so Chrome ignored it. The smoke test now checks that a German page gets no translate offer, and the new `tests/feature-names.sh` checks every remaining name against the Chromium source of the installed version.

  <!--
  bumps:
    skills:
      dedicated-browser: patch
  -->

## 3.16.2

### Patch Changes

- [#88](https://github.com/quatico-solutions/agent-skills/pull/88) [`de13b2a`](https://github.com/quatico-solutions/agent-skills/commit/de13b2a80261c4419aa0cdd0fa3c69608d903569) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - dedicated-browser: turn translation off through the `translate.enabled` pref instead of `--disable-features=Translate`. Chromium has no feature named `Translate` since 138, so Chrome ignored the flag and the "Translate this page?" bubble appeared.

  <!--
  bumps:
    skills:
      dedicated-browser: patch
  -->

## 3.16.1

### Patch Changes

- [#85](https://github.com/quatico-solutions/agent-skills/pull/85) [`776a534`](https://github.com/quatico-solutions/agent-skills/commit/776a534974000af106697672ecf2c404b8561539) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - Migrate a `bb` keg installed before the formula rename to `quatico-bb`. `brew update` does not do it by itself on most machines: the old install trusted only the formula `quatico-solutions/tap/bb`, so Homebrew refuses the renamed formula as untrusted and silently skips the keg. `install-dependencies.sh` now trusts the tap and runs `brew migrate quatico-solutions/tap/quatico-bb` when it finds the old keg, and the Step 0 gate sends a `readlink` path under `Cellar/bb/` to that script.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.16.0

### Minor Changes

- [#80](https://github.com/quatico-solutions/agent-skills/pull/80) [`b6f40d5`](https://github.com/quatico-solutions/agent-skills/commit/b6f40d5fa7eaa7c6d5d045489af11d1b49a26417) Thanks [@eins78](https://github.com/eins78)! - Prompt audit against Claude Opus 5.5: `bb pr edit` gains `--body-file` (parity with `gh pr edit`); fix stale `bb` subcommand names in the skill, retire the A/C intentions from branch-and-commit, reconcile contradictions between skills, and restate test-driven-development's pressure language as plain rules that smaller models still follow

  <!--
  bumps:
    skills:
      branch-and-commit: minor
      commit-notation: patch
      handling-pull-requests: patch
      typescript-strict-patterns: patch
      test-driven-development: patch
      jest-testing-conventions: patch
      show-your-work: patch
      working-with-bitbucket-api: minor
      working-with-bitbucket-web: patch
      bye: patch
      adopt-agentic-workflow: patch
      schweizer-schreibweise: patch
    tuned-against: claude-opus-5-5
  -->

### Patch Changes

- [#77](https://github.com/quatico-solutions/agent-skills/pull/77) [`3001d63`](https://github.com/quatico-solutions/agent-skills/commit/3001d635fe5df3a49dbadca75d948391465dee4e) Thanks [@michaelaemisegger](https://github.com/michaelaemisegger)! - `adopt-agentic-workflow` now checks that `CLAUDE.md` actually loads the hub when `AGENTS.md` is the hub `/plot-init` chose. Claude Code loads `CLAUDE.md` on its own but never `AGENTS.md`, so a repo whose hub is `AGENTS.md` needs `CLAUDE.md` to import it (`@AGENTS.md`) — a prose pointer ("see AGENTS.md") is easy to skim past and leaves the phase-to-skill map effectively invisible to the agent. New step 2 creates the import line if `CLAUDE.md` is missing, replaces a prose pointer with it, or adds it above existing rules and flags the duplication for the user to resolve. Common Mistakes gains a matching entry.

  <!--
  bumps:
    skills:
      adopt-agentic-workflow: patch
  -->

- [#75](https://github.com/quatico-solutions/agent-skills/pull/75) [`5895c28`](https://github.com/quatico-solutions/agent-skills/commit/5895c281eb069d6e410492cabb5ff0b93ef5f3a8) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - Rename the Homebrew formula from `bb` to `quatico-bb`. The bare name `bb` collides with an unrelated homebrew-cask (getbb.app IDE), so the short install name can never be `bb`. Update the install command in the skill docs and `install-dependencies.sh` to `quatico-bb`, and update the release pipeline's formula-bump script (`Formula/quatico-bb.rb`, branch `formula-bump/quatico-bb-*`). A keg installed under the old name moves to `quatico-bb` on the next `brew update` (the tap's `formula_renames.json`), or right away with `brew migrate bb`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.15.0

### Minor Changes

- [#76](https://github.com/quatico-solutions/agent-skills/pull/76) [`0888f59`](https://github.com/quatico-solutions/agent-skills/commit/0888f59614b4e62ebd97d8fc71fc09337f554b14) Thanks [@eins78](https://github.com/eins78)! - New skill `dedicated-browser` 0.1.0, beta, feedback welcome as GitHub issues: a separate browser for the agent, with its own saved logins. The human signs in only to the systems the agent should reach; the agent never gets their everyday browser. Runs Chrome for Testing on a fixed local port, connects through Playwright MCP, tells the human when the browser is behind the current stable version, and refuses to treat someone else's browser on the same port as its own. Interactive use on a Mac only.

  <!--
  bumps:
    skills:
      dedicated-browser: minor
    tuned-against: claude-sonnet-5
  -->

## 3.14.0

### Minor Changes

- [#78](https://github.com/quatico-solutions/agent-skills/pull/78) [`690fd57`](https://github.com/quatico-solutions/agent-skills/commit/690fd577fdb2a379e2d34b262eda1ffd736031fd) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - bye: refresh PR, CI, ticket and branch state from their live sources before listing anything as pending or done in the summary or sessionlog.

  <!--
  bumps:
    skills:
      bye: minor
  -->

## 3.13.1

### Patch Changes

- [#72](https://github.com/quatico-solutions/agent-skills/pull/72) [`81df1a7`](https://github.com/quatico-solutions/agent-skills/commit/81df1a76ee9dc0febe0b76117047f3103612d38c) Thanks [@eins78](https://github.com/eins78)! - `bb pr list` gains `--limit <n>` (default: 50), matching `gh pr list --limit`. Previously the command had no way to cap or raise the number of results — it silently stopped at an undocumented, hardcoded ceiling with no flag to change it. A non-positive or non-numeric value is rejected with `--limit must be a positive number, got '<value>'`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.13.0

### Minor Changes

- [#69](https://github.com/quatico-solutions/agent-skills/pull/69) [`9e70902`](https://github.com/quatico-solutions/agent-skills/commit/9e709029ca83eacd0e785115e46b16c19fb77023) Thanks [@eins78](https://github.com/eins78)! - bb installs from the Quatico Homebrew tap instead of being copied into the brew prefix

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.12.0

### Minor Changes

- [#67](https://github.com/quatico-solutions/agent-skills/pull/67) [`58b1fe3`](https://github.com/quatico-solutions/agent-skills/commit/58b1fe3495d8589d35d0580f1f52bfceb4c01b75) Thanks [@eins78](https://github.com/eins78)! - Add the `pnpm` skill: lockfile conflict and hygiene recipes, local verification of unreleased library changes via pack and overrides, patching, workspace commands, toolchain rules, and a pitfall table.

  <!--
  bumps:
    skills:
      pnpm: minor
    tuned-against: claude-sonnet-5
  -->

### Patch Changes

- [#66](https://github.com/quatico-solutions/agent-skills/pull/66) [`0df7bdc`](https://github.com/quatico-solutions/agent-skills/commit/0df7bdc68c36308a88ac1858e28ff05a1d7c881d) Thanks [@eins78](https://github.com/eins78)! - commit-notation: a fix names the defect, a feature names the outcome — with the weak/strong subject examples that distinguish them

  <!--
  bumps:
    skills:
      commit-notation: patch
  -->

## 3.11.1

### Patch Changes

- [#64](https://github.com/quatico-solutions/agent-skills/pull/64) [`e703aca`](https://github.com/quatico-solutions/agent-skills/commit/e703aca175b8055c095d4ffb40ea835d30c1cfdf) Thanks [@jwloka](https://github.com/jwloka)! - `pnpm run release` no longer half-applies on a missing token, and its tag is now annotated so `git push --follow-tags` actually carries it

  <!--
  bumps:
    skills: {}
  -->

## 3.11.0

### Minor Changes

- [#61](https://github.com/quatico-solutions/agent-skills/pull/61) [`24f2673`](https://github.com/quatico-solutions/agent-skills/commit/24f26730bd73169c3af75eb61b0bb697da88691e) Thanks [@jwloka](https://github.com/jwloka)! - `bb pr list --json` gains a `checks` field reporting the head commit's build statuses

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

- [#60](https://github.com/quatico-solutions/agent-skills/pull/60) [`24decf8`](https://github.com/quatico-solutions/agent-skills/commit/24decf8e6444e7da093b5125d7d28fd3a8d6100e) Thanks [@jwloka](https://github.com/jwloka)! - `bb pr list` accumulates repeated `--state` and `--author` flags instead of silently keeping only the last

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

### Patch Changes

- [`5b3be41`](https://github.com/quatico-solutions/agent-skills/commit/5b3be41ad473ae774426ff6419787bb9bf17a7a6) Thanks [@jwloka](https://github.com/jwloka)! - `bb` cannot report PR mergeability: Bitbucket's REST API v2 exposes no such field, measured against six open PRs. The PR object carries only `merge_commit` (null while open — a record of a past merge), `links.merge` is a POST action that rejects token auth, and `/diffstat` gives the merge-base comparison without a conflict flag. No derivation is attempted: comparing branch heads or reading an empty diff would answer a different question in the same words. Use `checks` for build status; mergeability stays unavailable on this host.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.10.0

### Minor Changes

- [#57](https://github.com/quatico-solutions/agent-skills/pull/57) [`922b276`](https://github.com/quatico-solutions/agent-skills/commit/922b276e3f1f6340ed735e2d920034d91b9c61a8) Thanks [@jwloka](https://github.com/jwloka)! - New skill `adopt-agentic-workflow`: set up the four-phase workflow in a repository.

  Adopting Discovery → Design → Development → Endgame has meant pasting a long prompt into a fresh session — one that hardcoded parameters for two specific projects, cited a reference repo to copy-adapt from, pinned a Plot version, and mixed generic plan-lifecycle setup with our own conventions. It was validated twice and it worked, but it could only be maintained by editing prose and went stale with every Plot release; by the end it still named `plot 1.6.0` and required plan front-matter keys the parser no longer reads.

  Plot now ships `/plot-init`, which probes a repo and sets up the plan lifecycle generically. This skill invokes that and adds only the connective layer: **which of our skills serves which phase**, where the Definition of Done lives, and how session logs get written.

  The phase map is the point. `triage-ticket` does not know it is a Discovery tool; `commit-notation` does not know it belongs to Development; Plot knows its plan states but nothing about our skills. That mapping exists nowhere in either repo, and writing it into the hub is what turns a set of installed skills into a workflow.

  Two things it deliberately does not do. It does not copy the `bb`-versus-`gh` command table into each target — that is now a pointer to `working-with-bitbucket-api`, because a copied table goes stale the day the tool changes and then two sources disagree. And it does not write session logs: `bye` reconstructs compacted history and classifies session types, which a plan-shaped tool cannot, so Plot's `plot-context.sh` supplies the facts and `bye` writes the log.

  The dependency runs one way — this skill knows Plot, Plot never knows this skill.

  <!--
  bumps:
    skills:
      adopt-agentic-workflow: minor
  -->

- [#57](https://github.com/quatico-solutions/agent-skills/pull/57) [`eee4dd7`](https://github.com/quatico-solutions/agent-skills/commit/eee4dd7ba5e727d8a95264a6df5e319be4e4eb93) Thanks [@jwloka](https://github.com/jwloka)! - New skill `reality-check`: verify claims by trying to disprove them.

  An agent inspecting its own mechanism will usually conclude it works, because the mental model it uses to read is the same one it used to write. Only execution can contradict that model — so this skill dispatches **separate** subagents, briefs each to _refute_ a claim rather than confirm it, and requires reports to separate what was **executed** from what was only **read**.

  The shape was observed rather than designed. Two adversarial audits against a feature in a sibling repo each found something its author had already checked and cleared: a supposedly-atomic locking mechanism that provided no mutual exclusion at all (135 passing tests coexisted with it, because none exercised the contested case), and then, auditing the fix, a detection that could be fooled by a commit subject into offering to delete a branch holding real unmerged work. Both findings came from executing in a throwaway repo, not from reading.

  It replaces a `reality-checker` agent definition that had to be copied and re-adapted per repo, carrying that repo's Definition of Done in its own text — which drifted, and when adapted wrongly flagged correct commits as violations. This reads the DoD at run time instead, or asks when none is written down.

  Includes the revert test: for a claim of the form "X is fixed", revert the fix and confirm a test goes red. An unprotected fix is a finding in its own right — that check found an untested surface where reverting a validation guard left an entire suite green.

  <!--
  bumps:
    skills:
      reality-check: minor
      adopt-agentic-workflow: patch
  -->

## 3.9.0

### Minor Changes

- [#55](https://github.com/quatico-solutions/agent-skills/pull/55) [`25ec2ef`](https://github.com/quatico-solutions/agent-skills/commit/25ec2ef1b286b354adcb95f5502d388b8edc1ef2) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - Add `--body-file <path>` to `bb pr create` and `bb pr comment`, mirroring `gh pr create --body-file`. Accepts `-` to read from stdin; mutually exclusive with `--body`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.8.2

### Patch Changes

- [#52](https://github.com/quatico-solutions/agent-skills/pull/52) [`eb38332`](https://github.com/quatico-solutions/agent-skills/commit/eb3833243236a795c8a385a1e8cad7fb4b796a02) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - Fix `bb api` unconditionally piping every response through `jq .`, which broke on non-JSON bodies (e.g. raw file content from the source endpoint) with a confusing `jq: parse error`. It now pretty-prints only when the body actually parses as JSON, and passes anything else through untouched.

  Also add a note about the global `-R` flag to the per-subcommand `--help` text for `bb source cat` and `bb api`, so it's visible from inside the subcommand help rather than only `bb --help`.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.8.1

### Patch Changes

- [#48](https://github.com/quatico-solutions/agent-skills/pull/48) [`6b558d0`](https://github.com/quatico-solutions/agent-skills/commit/6b558d0449a960b27b11501798878cd489e985f4) Thanks [@eins78](https://github.com/eins78)! - bye: README described pre-2.2.0 behaviour, and the summary template hardcoded a path

  `bye` 2.2.0 made the sessionlog directory configurable, but the README still
  described the old behaviour in two places — one of which its own "Planned
  Improvements" list already marked as done:

  - **Tier** claimed the skill "works in any repository with a `sessionlogs/` or
    `changelogs/` directory". It works in any repository that _declares_ one.
  - **Known Gaps** listed "relies on `sessionlogs/` or `changelogs/` convention"
    as an open limitation. That gap was closed by 2.2.0. Replaced with the gap
    that is actually open: placement is prose, not a gate.

  Also, the final-summary template in `SKILL.md` printed
  `**Sessionlog:** sessionlogs/[file].md` — wrong in a code repo that keeps logs
  under `docs/sessionlogs/`, and wrong in any repo declaring something else. Now
  `<sessionlog directory>/[file].md`.

  The "Cursor session restoration not yet implemented" gap was checked and is
  **accurate** — that guide ships as an explicit placeholder. Left as is.

  No behaviour change.

  <!--
  bumps:
    skills:
      bye: patch
  -->

- [#50](https://github.com/quatico-solutions/agent-skills/pull/50) [`2fe8b87`](https://github.com/quatico-solutions/agent-skills/commit/2fe8b877f44c0fe4bb3dacd47b19bf1735d3b2a2) Thanks [@eins78](https://github.com/eins78)! - release: generate `.cursor-plugin/marketplace.json` too — it had been frozen at 2.0.0

  `generate-skill-manifests.sh` hardcoded the Claude manifest path and wrote only
  that file, so `.cursor-plugin/marketplace.json` was touched by nothing in the
  release pipeline. It still advertised `version: 2.0.0` and a single plugin entry
  while the package had reached 3.8.0 — every skill version Cursor could see was
  whatever happened to be true when the file was hand-written.

  `sync-versions.sh` did keep both `plugin.json` files in step, which is why this
  went unnoticed: the Cursor plugin's _own_ version was right, only its
  marketplace listing was stale.

  The generated `.plugins` array is identical for both targets; each file's own
  top-level fields are preserved (Claude's has a `metadata` block, Cursor's does
  not, and neither gains the other's). A listed manifest that does not exist is
  skipped rather than created — adding a marketplace is a deliberate act. If
  _none_ of them exists the script now exits 1 instead of quietly succeeding,
  because a release that silently updates no manifest is a broken release.

  No skill content changes, so this changeset carries no `bumps:` block — release
  tooling only, at the package level.

## 3.8.0

### Minor Changes

- [#46](https://github.com/quatico-solutions/agent-skills/pull/46) [`17560d9`](https://github.com/quatico-solutions/agent-skills/commit/17560d9e4572227fdc259be233b758cdfb8140d6) Thanks [@eins78](https://github.com/eins78)! - bye takes the sessionlog directory from a declared `Sessionlog directory` key
  under `## Session Wrap Up`, and when it is absent and several candidates exist,
  picks the most populated rather than the first in a fixed list — an abandoned
  directory no longer outranks the real one. Adds the ownership rule for repos
  that keep one home per unit, and a continuation rule so a running thread stays
  in one place. When a repository has no sessionlog directory, bye still creates
  nothing, but now checks for a parent or sibling workspace repo and asks instead
  of going silent.

  Consolidates the diverged personal fork into this copy: skill-directory links
  everywhere (relative links resolved against the working directory and broke),
  the skip/create decision table with a project-rules override, the hard stop
  when no home exists, and the session/token stats line. The
  project-instructions hook the fork had dropped is kept.

  <!--
  bumps:
    skills:
      bye: minor
  -->

## 3.7.0

### Minor Changes

- [#42](https://github.com/quatico-solutions/agent-skills/pull/42) [`b3d5516`](https://github.com/quatico-solutions/agent-skills/commit/b3d55167b734402dd3bff2c2c56e4163c6ef6e58) Thanks [@jwloka](https://github.com/jwloka)! - Harden skills against documented Claude Opus 5 failure modes: delete style constraints and cross-skill duplication (net 92 fewer lines), bound the TDD verification cycle, and add an untrusted-content rule judged by target rather than authorship — in one owning skill plus `bb --help`, with `bb pr view --comments` fencing third-party comment bodies

  <!--
  bumps:
    skills:
      test-driven-development: minor
      jest-testing-conventions: minor
      handling-pull-requests: minor
      triage-ticket: minor
      working-with-jira-web: minor
      working-with-bitbucket-web: minor
      working-with-bitbucket-api: minor
      branch-and-commit: patch
    tuned-against: claude-opus-5
  -->

### Patch Changes

- [#43](https://github.com/quatico-solutions/agent-skills/pull/43) [`66516be`](https://github.com/quatico-solutions/agent-skills/commit/66516be4018b7012ae1cc0e908d77816590fb527) Thanks [@eins78](https://github.com/eins78)! - Fix `bb` on macOS's system bash 3.2, where `--state`, `--method`, `--data`, `--remove-reviewer` and `--jq` all aborted, and gate it with a CI job that runs the suite against `/bin/bash` on macOS

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

- [#45](https://github.com/quatico-solutions/agent-skills/pull/45) [`91e6b07`](https://github.com/quatico-solutions/agent-skills/commit/91e6b07a13d12d3976826c990e286230f6b657ab) Thanks [@eins78](https://github.com/eins78)! - Document the reworked `bb` CI in the test suite README: both platform jobs now always run and filter inside the job, rather than being path-filtered on the trigger with a mirrored skip workflow

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.6.0

### Minor Changes

- [#33](https://github.com/quatico-solutions/agent-skills/pull/33) [`d300152`](https://github.com/quatico-solutions/agent-skills/commit/d300152fbbc25ab657474ee5424a67942216f888) Thanks [@michaelaemisegger](https://github.com/michaelaemisegger)! - working-with-bitbucket-api: accept modern Atlassian account_id (realm:uuid) as a direct `--reviewer` identifier, not only legacy 24-char-hex ids

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

### Patch Changes

- [#40](https://github.com/quatico-solutions/agent-skills/pull/40) [`50c0378`](https://github.com/quatico-solutions/agent-skills/commit/50c0378e193ce663f83e86c6405347d01fa9eedb) Thanks [@jwloka](https://github.com/jwloka)! - CI: report the required `bb-tests` check on PRs that do not touch the `bb` CLI, so unrelated PRs are no longer permanently blocked

  <!--
  No skill bumps: this changes CI configuration only, no skill content.
  -->

- [#34](https://github.com/quatico-solutions/agent-skills/pull/34) [`4c3583d`](https://github.com/quatico-solutions/agent-skills/commit/4c3583d4937e49d214d45ed27338c8ab5cb5d7a9) Thanks [@qubert-quatico](https://github.com/qubert-quatico)! - schweizer-schreibweise: refresh glossary sources and harden the downloader

  Re-ran the source pipeline. OpenThesaurus grew by 11 Swiss-tagged terms and
  Wikipedia added one Helvetism (Störefried → Störenfried), yielding 10 net new
  entries in `glossary-full.md` (1113 → 1123); the curated core glossary is
  unchanged. Also hardened `update-sources.sh`: it now validates the `%PDF-`
  magic and falls back to the latest Wayback Machine snapshot when a primary URL
  fails, so the recurring bk.admin.ch `/dam/` 502s no longer write 16-byte error
  pages over the Bundeskanzlei PDFs.

  <!--
  bumps:
    skills:
      schweizer-schreibweise: patch
  -->

## 3.5.0

### Minor Changes

- [#31](https://github.com/quatico-solutions/agent-skills/pull/31) [`2d167b4`](https://github.com/quatico-solutions/agent-skills/commit/2d167b4ce6d1d70be6d10ded3d9be506691803c0) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: install `bb` by **copy into `$(brew --prefix)/bin`** instead of symlinking into `~/bin`. Fixes two real-world failures: `~/bin` is not on macOS default PATH (fresh machines got a non-functional install), and symlinks into the version-based plugin cache dangle after every plugin update. **Homebrew is now an official, documented dependency of the installer** (it was already assumed for `jq`); non-Homebrew setups get an escape hatch: `BB_INSTALL_DIR=<dir-on-PATH> ./install-dependencies.sh` with self-provided `jq`. The installer cleans up the legacy `~/bin/bb` symlink, warns when a foreign `bb` shadows the new one on PATH, and the Step 0 gate verifies by version comparison alone (the `readlink` provenance check is gone — a stale copy is caught by comparing `bb --version` against the skill's `BB_VERSION`).

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.4.1

### Patch Changes

- [#28](https://github.com/quatico-solutions/agent-skills/pull/28) [`9a0c106`](https://github.com/quatico-solutions/agent-skills/commit/9a0c10662341241d68c950ae22a857bce6a6b8f4) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: state that this skill is the single source of truth for the `bb` command surface — repos must not keep a local `gh`→`bb` translation table (it drifts and spreads stale mappings); translate on the fly instead.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->
  </content>

- [#29](https://github.com/quatico-solutions/agent-skills/pull/29) [`4f5da72`](https://github.com/quatico-solutions/agent-skills/commit/4f5da723bd01dd5fa073939584aad25582a34dcb) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: turn the "Prerequisites" step into a real **Step 0 version gate**. The old check only confirmed `bb` _runs_ — so an older build, or a `~/bin/bb` symlink left pointing into a previous plugin version, passed while silently lacking newer subcommands/flags, producing failures that look like API/auth errors. The gate now compares `bb --version` and `readlink -f "$(command -v bb)"` against the version this skill ships (`BB_VERSION`), reinstalls from the skill if it's missing/older/foreign, and adds the rule: never diagnose a `bb` error before ruling out a version mismatch.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.4.0

### Minor Changes

- [#26](https://github.com/quatico-solutions/agent-skills/pull/26) [`5c1edfd`](https://github.com/quatico-solutions/agent-skills/commit/5c1edfd03b26004ecec85114cd73052bfdc917ef) Thanks [@michaelaemisegger](https://github.com/michaelaemisegger)! - schweizer-schreibweise: percent and unit formatting — comma decimal (8,1 %, never the currency point) and a space before % and unit symbols

  <!--
  bumps:
    skills:
      schweizer-schreibweise: minor
  -->

## 3.3.0

### Minor Changes

- [#24](https://github.com/quatico-solutions/agent-skills/pull/24) [`8e92e74`](https://github.com/quatico-solutions/agent-skills/commit/8e92e74207c258745ae6b5e87661874cdda282ca) Thanks [@eins78](https://github.com/eins78)! - Remove the writing-clearly-and-concisely skill from this repo. It packaged
  public-domain content (Strunk, _The Elements of Style_, 1918) from an upstream
  project; to keep using it, install it from upstream:
  <https://github.com/obra/the-elements-of-style>.

## 3.2.0

### Minor Changes

- [#22](https://github.com/quatico-solutions/agent-skills/pull/22) [`df688e1`](https://github.com/quatico-solutions/agent-skills/commit/df688e16fc8caf675864652cc023d81107824d16) Thanks [@eins78](https://github.com/eins78)! - Document the global `-R workspace/repo` flag in `working-with-bitbucket-api` so agents know `bb source` (and every other command) can target a repo other than the current directory's

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

### Patch Changes

- [#21](https://github.com/quatico-solutions/agent-skills/pull/21) [`44a134f`](https://github.com/quatico-solutions/agent-skills/commit/44a134fcb45d4bde3542f79f6734707177446f71) Thanks [@eins78](https://github.com/eins78)! - `bb --version` now reports the skill's actual version — the internal `BB_VERSION` string had been stuck at 1.0.0 across releases. The release chain (`sync-versions.sh`) keeps it in lockstep with the skill version from now on.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 3.1.0

### Minor Changes

- [#19](https://github.com/quatico-solutions/agent-skills/pull/19) [`8ccf35b`](https://github.com/quatico-solutions/agent-skills/commit/8ccf35b5d6e00f7372b4e66aad1e386768877e6f) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: `bb pr list` gains gh-compatible `--json <fields>` field selection and a `--jq <expr>` passthrough for scripting

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
  -->

## 3.0.0

### Major Changes

- [#16](https://github.com/quatico-solutions/agent-skills/pull/16) [`8fbf88c`](https://github.com/quatico-solutions/agent-skills/commit/8fbf88c3633bbf8fe97aae0ebfb53b57e7c6eaa8) Thanks [@eins78](https://github.com/eins78)! - Remove challenge-the-plan (skill + /challenge-the-plan command) — it moved to [plot-pm/plot](https://github.com/plot-pm/plot): plan interrogation is the design-phase companion of the Plot lifecycle (idea → challenge → tracer → approve). Install it via the plot marketplace. Major: breaking for anyone installing challenge-the-plan from this marketplace.

- [#15](https://github.com/quatico-solutions/agent-skills/pull/15) [`5d34119`](https://github.com/quatico-solutions/agent-skills/commit/5d34119e1d2ee5cdac919af7a716568150ba27af) Thanks [@eins78](https://github.com/eins78)! - Remove story-tracking — it moved to [plot-pm/plot](https://github.com/plot-pm/plot): stories and plans are sibling concepts (stories = long-running umbrella, plans = approved actionable units), so the skill lives with the Plot workflow in its vendor-neutral org. Install it via the plot marketplace. Major: breaking for anyone installing story-tracking from this marketplace. README gains a moved-skills callout; the markdown skill's dev notes point at the new home.

  <!--
  bumps:
    skills:
      markdown: patch
  -->

### Minor Changes

- [#14](https://github.com/quatico-solutions/agent-skills/pull/14) [`6425b78`](https://github.com/quatico-solutions/agent-skills/commit/6425b785981f040665075d28a98296c49539b2c3) Thanks [@eins78](https://github.com/eins78)! - New skill: typescript-strict-patterns — strict TypeScript coding patterns (discriminated unions, branded types, Zod at boundaries, const arrays over enums, safe access). Adopted from eins78/agent-skills.

  No `bumps:` block — the skill is new and ships at its authored version (1.0.0); listing it in `bumps:` would double-bump it at release.

## 2.1.0

### Minor Changes

- [#10](https://github.com/quatico-solutions/agent-skills/pull/10) [`3bfaa56`](https://github.com/quatico-solutions/agent-skills/commit/3bfaa56a10420a589debbc6fc40162dd794ac6cb) Thanks [@eins78](https://github.com/eins78)! - bb CLI: attach images to PRs via the Downloads area — no browser needed. Adds `bb download upload` / `bb download list` and a `bb pr comment --image` convenience flag, and corrects the Bitbucket skills that wrongly claimed image uploads require a browser / have "no API support" ([#9](https://github.com/quatico-solutions/agent-skills/issues/9)).

  Also fixes an intermittent EPIPE crash in the bb test harness: `run-bb.ts` now swallows stdin write errors that occur when a fast-exiting command closes its stdin before the helper finishes writing to it.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: minor
      handling-pull-requests: minor
      working-with-bitbucket-web: patch
  -->

## 2.0.3

### Patch Changes

- [#6](https://github.com/quatico-solutions/agent-skills/pull/6) [`28c6d5a`](https://github.com/quatico-solutions/agent-skills/commit/28c6d5ad364db3097a4e0d929a934cf6c41cb355) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: add a loopback-restricted `BB_API_URL` test seam (refuses non-local hosts so the auth token can't be exfiltrated), guard `bb pr comment --line` against a missing `--file`, and add a 149-test integration suite (node:test + mock server) covering every `bb` command and flag.

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 2.0.2

### Patch Changes

- [#3](https://github.com/quatico-solutions/agent-skills/pull/3) [`cfae9d6`](https://github.com/quatico-solutions/agent-skills/commit/cfae9d6e911da3ebeae054d1cd61f0f39133c828) Thanks [@eins78](https://github.com/eins78)! - working-with-bitbucket-api: clearer scope list and an "Open in browser? [Y/n]" prompt in `bb auth login`

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 2.0.1

### Patch Changes

- [#1](https://github.com/quatico-solutions/agent-skills/pull/1) [`9707668`](https://github.com/quatico-solutions/agent-skills/commit/9707668f68989225664ed75de47a5b7e1b22f019) Thanks [@michaelaemisegger](https://github.com/michaelaemisegger)! - working-with-bitbucket-api: send an empty `{}` body on PR approve/decline so Bitbucket doesn't reject the request with HTTP 400

  <!--
  bumps:
    skills:
      working-with-bitbucket-api: patch
  -->

## 2.0.0

Initial public release: the `quatico-skills` plugin — 17 skills for AI-assisted
development with Claude Code and Cursor (git/PR workflows, commit notation, TDD,
Jest, Bitbucket/Jira, Swiss German, clear writing, and more). Extracted and
sanitized from Quatico's internal skills monorepo. MIT licensed.
