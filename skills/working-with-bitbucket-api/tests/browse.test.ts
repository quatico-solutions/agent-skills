import { describe, it, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createMockServer, type MockServer } from './.build/dev/mock-server.ts'
import { bb, type BbResult } from './.build/dev/run-bb.ts'
import { closedPort } from './closed-port.ts'
import repoInfo from './fixtures/repo-info.json' with { type: 'json' }
import branchRef from './fixtures/branch-ref.json' with { type: 'json' }

// `bb browse` prints the web URL of a repository, a file, a branch, a commit or a
// pull request. Without -n it opens the URL in the browser of whoever runs it, so
// a test of the URL forms goes through the `browse` helper, which appends -n. The
// tests that call `bb()` directly either pass -n themselves, stop before any URL
// is made (help, usage errors), or put recording `open` and `xdg-open` shims first
// on PATH ("opening").
const REPO = '/repositories/testws/testrepo'
const WEB = 'https://bitbucket.org/testws/testrepo'
const MAIN_SHA = branchRef.target.hash
const DEVELOP_SHA = 'def456abc7890123456789012345678901234567'
const FEATURE_SHA = '0123456789abcdef0123456789abcdef01234567'
const COMMIT = 'abc1234'
const DIFFSTAT = `${REPO}/pullrequests/42/diffstat`

const scratch = mkdtempSync(path.join(tmpdir(), 'bb-browse-'))
after(() => rmSync(scratch, { recursive: true, force: true }))

describe('bb browse', () => {
  let server: MockServer

  before(async () => { server = await createMockServer() })
  after(() => server.stop())
  beforeEach(() => server.reset())

  const browse = (args: string[], opts: { env?: Record<string, string>; repo?: string | null } = {}): Promise<BbResult> =>
    bb(['browse', ...args, '-n'], { port: server.port, ...opts })

  /** The requests the mock server saw, as "METHOD /path". */
  const requests = () => server.getCalls().map((c) => `${c.method} ${c.path}`)

  /** A refused browse: the given exit code, nothing on stdout, and a reason on stderr. */
  function assertRefused(result: BbResult, reason: RegExp, exitCode = 1): void {
    assert.equal(result.exitCode, exitCode, result.stderr)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, reason)
  }

  /** Stubs a file or directory that exists at `sha`. */
  const stubPath = (sha: string, filePath: string, type = 'commit_file') =>
    server.stub('GET', `${REPO}/src/${sha}/${filePath}`, { path: filePath, type, size: 10 })

  /** Stubs the default branch main and its tip. Register it before any stub it must not shadow. */
  const stubDefaultBranch = () => {
    server.stub('GET', REPO, repoInfo)
    server.stub('GET', `${REPO}/refs/branches/main`, branchRef)
  }

  describe('forms that send no request', () => {
    it('Prints the repository URL without an argument', async () => {
      // Given no stub: any request would answer 404

      // When I run bb browse with no argument
      const result = await browse([])

      // Then it prints the repository URL and sends no request
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}\n`)
      assert.equal(result.stderr, '')
      assert.equal(server.getCalls().length, 0)
    })

    it('Prints a pull request URL for a number', async () => {
      // When I run bb browse 42
      const result = await browse(['42'])

      // Then it prints the URL of pull request 42 and sends no request
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/pull-requests/42\n`)
      assert.equal(server.getCalls().length, 0)
    })

    for (const sha of [COMMIT, 'abc123def456789012345678901234567890abcd']) {
      it(`Prints a commit URL for ${sha.length} hex characters`, async () => {
        // When I run bb browse with a hex string of 7 to 40 characters
        const result = await browse([sha])

        // Then it prints the URL of that commit and sends no request
        assert.equal(result.exitCode, 0, result.stderr)
        assert.equal(result.stdout, `${WEB}/commits/${sha}\n`)
        assert.equal(server.getCalls().length, 0)
      })
    }

    it('Reads --pr without a path as a pull request', async () => {
      // When I run bb browse --pr 42
      const result = await browse(['--pr', '42'])

      // Then it prints the URL of pull request 42 and sends no request
      assert.equal(result.stdout, `${WEB}/pull-requests/42\n`)
      assert.equal(server.getCalls().length, 0)
    })

    it('Reads --commit without a path as a commit', async () => {
      // When I run bb browse --commit abc1234
      const result = await browse(['--commit', COMMIT])

      // Then it prints the URL of that commit and sends no request
      assert.equal(result.stdout, `${WEB}/commits/${COMMIT}\n`)
      assert.equal(server.getCalls().length, 0)
    })

    it('Accepts --no-browser as the long form of -n', async () => {
      // When I spell the flag out
      const result = await bb(['browse', '--no-browser', '42'], { port: server.port })

      // Then bb prints the URL and opens nothing
      assert.equal(result.stdout, `${WEB}/pull-requests/42\n`)
    })

    it('Reads -R after the subcommand', async () => {
      // When -R names another repository
      const result = await browse(['-R', 'otherws/otherrepo'], { repo: null })

      // Then the URL is that repository's
      assert.equal(result.stdout, 'https://bitbucket.org/otherws/otherrepo\n')
    })

    it('Needs no credentials', async () => {
      // Given no token in the environment and no keychain item
      const bin = mkdtempSync(path.join(scratch, 'nokeychain-'))
      writeFileSync(path.join(bin, 'security'), '#!/bin/bash\nexit 1\n')
      chmodSync(path.join(bin, 'security'), 0o755)
      const env = { PATH: `${bin}:${process.env.PATH ?? ''}`, BB_TOKEN: '' }

      // When I ask for the forms that send no request
      const results = await Promise.all([
        browse([], { env }),
        browse(['42'], { env }),
        browse([COMMIT], { env }),
        browse(['--commit', COMMIT], { env }),
        browse(['--pr', '42'], { env }),
      ])

      // Then each prints its URL
      assert.deepEqual(results.map((r) => r.exitCode), [0, 0, 0, 0, 0], results.map((r) => r.stderr).join())
      assert.deepEqual(results.map((r) => r.stdout), [
        `${WEB}\n`,
        `${WEB}/pull-requests/42\n`,
        `${WEB}/commits/${COMMIT}\n`,
        `${WEB}/commits/${COMMIT}\n`,
        `${WEB}/pull-requests/42\n`,
      ])
    })
  })

  describe('a path on the default branch', () => {
    it('Reads the default branch, its tip and the path, and links the branch by name', async () => {
      // Given the repository has the default branch main and the file exists on it
      stubDefaultBranch()
      stubPath(MAIN_SHA, 'docs/process.md')

      // When I run bb browse docs/process.md
      const result = await browse(['docs/process.md'])

      // Then the URL follows the branch
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/main/docs/process.md\n`)
      // And bb sent three requests, in this order
      assert.deepEqual(requests(), [
        `GET ${REPO}`,
        `GET ${REPO}/refs/branches/main`,
        `GET ${REPO}/src/${MAIN_SHA}/docs/process.md`,
      ])
      assert.equal(server.getLastCall().query.format, 'meta')
    })

    it('Pins a path on a default branch with a slash to its tip', async () => {
      // Given the default branch is release/2.x and the file exists on it
      server.stub('GET', REPO, { ...repoInfo, mainbranch: { name: 'release/2.x' } })
      server.stub('GET', `${REPO}/refs/branches/release/2.x`, { name: 'release/2.x', target: { hash: FEATURE_SHA } })
      stubPath(FEATURE_SHA, 'docs/process.md')

      // When I run bb browse docs/process.md
      const result = await browse(['docs/process.md'])

      // Then the URL is pinned to the tip, as for --branch with a slash
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/${FEATURE_SHA}/docs/process.md?at=release%2F2.x\n`)
      assert.equal(server.getCalls().length, 3)
    })

    for (const arg of ['./docs', '/docs', 'docs/', './docs/']) {
      it(`Drops the slashes of ${arg}`, async () => {
        // Given the directory docs on the default branch
        stubDefaultBranch()
        stubPath(MAIN_SHA, 'docs', 'commit_directory')

        // When I name it with a leading or a trailing slash
        const result = await browse([arg])

        // Then the request and the URL carry the plain path
        assert.equal(result.exitCode, 0, result.stderr)
        assert.equal(result.stdout, `${WEB}/src/main/docs\n`)
        assert.equal(server.getLastCall().path, `${REPO}/src/${MAIN_SHA}/docs`)
      })
    }

    it('Links a directory like a file', async () => {
      // Given a directory on the default branch
      stubDefaultBranch()
      stubPath(MAIN_SHA, 'docs/guides', 'commit_directory')

      // When I run bb browse docs/guides
      const result = await browse(['docs/guides'])

      // Then the URL is the same form as for a file
      assert.equal(result.stdout, `${WEB}/src/main/docs/guides\n`)
    })

    it('Refuses a path that is not on the branch', async () => {
      // Given the meta request answers 404
      stubDefaultBranch()
      server.stub('GET', `${REPO}/src/${MAIN_SHA}/docs/missing.md`, { error: { message: 'No such file' } }, 404)

      // When I run bb browse docs/missing.md
      const result = await browse(['docs/missing.md'])

      // Then bb exits 1, prints no URL, and names the path and the branch
      assertRefused(result, /cannot read 'docs\/missing\.md' on branch 'main'/)
    })

    it('Refuses a repository that reports no default branch', async () => {
      // Given the repository has no mainbranch
      server.stub('GET', REPO, { full_name: 'testws/testrepo', mainbranch: null })

      // When I run bb browse docs/process.md
      const result = await browse(['docs/process.md'])

      // Then bb exits 1 after one request and does not guess main
      assertRefused(result, /no default branch/)
      assert.deepEqual(requests(), [`GET ${REPO}`])
    })

    it('Keeps the failure of the repository request', async () => {
      // Given Bitbucket answers 404 for the repository
      server.stub('GET', REPO, { error: { message: 'Repository not found' } }, 404)

      // When I run bb browse docs/process.md
      const result = await browse(['docs/process.md'])

      // Then bb exits 1 and names the repository
      assertRefused(result, /cannot read the repository testws\/testrepo/)
      assert.deepEqual(requests(), [`GET ${REPO}`])
    })
  })

  describe('--branch', () => {
    it('Links a branch without a slash by its name and sends two requests', async () => {
      // Given the branch develop and a file on it
      server.stub('GET', `${REPO}/refs/branches/develop`, { name: 'develop', target: { hash: DEVELOP_SHA } })
      stubPath(DEVELOP_SHA, 'docs/process.md')

      // When I run bb browse docs/process.md --branch develop
      const result = await browse(['docs/process.md', '--branch', 'develop'])

      // Then the URL follows the branch, and bb never asked for the default branch
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/develop/docs/process.md\n`)
      assert.deepEqual(requests(), [
        `GET ${REPO}/refs/branches/develop`,
        `GET ${REPO}/src/${DEVELOP_SHA}/docs/process.md`,
      ])
    })

    it('Pins a branch with a slash to its tip and puts the name in ?at=', async () => {
      // Given a branch with a slash in its name and a file on it
      server.stub('GET', `${REPO}/refs/branches/feature/some-branch`, { name: 'feature/some-branch', target: { hash: FEATURE_SHA } })
      stubPath(FEATURE_SHA, 'docs/process.md')

      // When I run bb browse --branch feature/some-branch docs/process.md
      const result = await browse(['--branch', 'feature/some-branch', 'docs/process.md'])

      // Then the URL names the tip commit and carries the branch in ?at=
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/${FEATURE_SHA}/docs/process.md?at=feature%2Fsome-branch\n`)
      assert.deepEqual(requests(), [
        `GET ${REPO}/refs/branches/feature/some-branch`,
        `GET ${REPO}/src/${FEATURE_SHA}/docs/process.md`,
      ])
    })

    it('Links a branch without a path to /branch/ and sends one request', async () => {
      // Given a branch with a slash in its name
      server.stub('GET', `${REPO}/refs/branches/feature/some-branch`, { name: 'feature/some-branch', target: { hash: FEATURE_SHA } })

      // When I run bb browse --branch feature/some-branch
      const result = await browse(['--branch', 'feature/some-branch'])

      // Then the URL keeps the slash, and the only request proves the branch exists
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/branch/feature/some-branch\n`)
      assert.deepEqual(requests(), [`GET ${REPO}/refs/branches/feature/some-branch`])
    })

    it('Links a branch without a slash and without a path to /branch/', async () => {
      // Given the branch develop
      server.stub('GET', `${REPO}/refs/branches/develop`, { name: 'develop', target: { hash: DEVELOP_SHA } })

      // When I run bb browse --branch develop
      const result = await browse(['--branch', 'develop'])

      // Then the URL is the branch page
      assert.equal(result.stdout, `${WEB}/branch/develop\n`)
    })

    it('Reads a number or a hash after --branch as a path', async () => {
      // Given files named 42 and deadbeef on develop
      server.stub('GET', `${REPO}/refs/branches/develop`, { name: 'develop', target: { hash: DEVELOP_SHA } })
      stubPath(DEVELOP_SHA, '42')
      stubPath(DEVELOP_SHA, 'deadbeef')

      // When I name the branch
      const number = await browse(['--branch', 'develop', '42'])
      const hash = await browse(['--branch', 'develop', 'deadbeef'])

      // Then both are paths, not a pull request and a commit
      assert.equal(number.stdout, `${WEB}/src/develop/42\n`)
      assert.equal(hash.stdout, `${WEB}/src/develop/deadbeef\n`)
    })

    it('Reads ./<name> as a path without a flag', async () => {
      // Given a file named deadbeef on the default branch
      stubDefaultBranch()
      stubPath(MAIN_SHA, 'deadbeef')

      // When I write it as ./deadbeef
      const result = await browse(['./deadbeef'])

      // Then it is a path, not a commit
      assert.equal(result.stdout, `${WEB}/src/main/deadbeef\n`)
    })

    it('Refuses a branch that does not exist', async () => {
      // Given Bitbucket answers 404 for the branch
      server.stub('GET', `${REPO}/refs/branches/nope`, { error: { message: 'Branch nope not found' } }, 404)

      // When I run bb browse docs/process.md --branch nope
      const result = await browse(['docs/process.md', '--branch', 'nope'])

      // Then bb exits 1, names the branch, prints no URL, and never reads the path
      assertRefused(result, /cannot read branch 'nope'/)
      assert.deepEqual(requests(), [`GET ${REPO}/refs/branches/nope`])
    })

    it('Refuses an answer that has no tip', async () => {
      // Given the branch answer carries no target hash
      server.stub('GET', `${REPO}/refs/branches/odd`, { name: 'odd' })

      // When I run bb browse --branch odd
      const result = await browse(['--branch', 'odd'])

      // Then bb exits 1 and prints no URL
      assertRefused(result, /no branch named 'odd'/)
    })

    it('Refuses a path that is not on the branch and names both', async () => {
      // Given the branch develop and no such file on it
      server.stub('GET', `${REPO}/refs/branches/develop`, { name: 'develop', target: { hash: DEVELOP_SHA } })
      server.stub('GET', `${REPO}/src/${DEVELOP_SHA}/docs/missing.md`, { error: { message: 'No such file' } }, 404)

      // When I run bb browse --branch develop docs/missing.md
      const result = await browse(['--branch', 'develop', 'docs/missing.md'])

      // Then bb exits 1, prints no URL, and names the path and the branch
      assertRefused(result, /cannot read 'docs\/missing\.md' on branch 'develop'/)
    })
  })

  describe('--commit', () => {
    it('Links a path at the commit and sends one request', async () => {
      // Given a file at the commit
      stubPath(COMMIT, 'docs/process.md')

      // When I run bb browse docs/process.md --commit abc1234
      const result = await browse(['docs/process.md', '--commit', COMMIT])

      // Then the URL is pinned to the commit, and the only request is the meta check
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/${COMMIT}/docs/process.md\n`)
      assert.deepEqual(requests(), [`GET ${REPO}/src/${COMMIT}/docs/process.md`])
      assert.equal(server.getLastCall().query.format, 'meta')
    })

    it('Refuses a path that is not at the commit and names both', async () => {
      // Given no such file at the commit
      server.stub('GET', `${REPO}/src/${COMMIT}/docs/missing.md`, { error: { message: 'No such file' } }, 404)

      // When I run bb browse --commit abc1234 docs/missing.md
      const result = await browse(['--commit', COMMIT, 'docs/missing.md'])

      // Then bb exits 1, prints no URL, and names the path and the commit
      assertRefused(result, /cannot read 'docs\/missing\.md' on commit abc1234/)
    })

    for (const bad of ['XYZ', 'abc123', 'ABCDEF1', 'a'.repeat(41), 'abc123g']) {
      it(`Refuses --commit ${bad} without a request`, async () => {
        // When I give a value that is not 7 to 40 lowercase hex characters
        const result = await browse(['--commit', bad])

        // Then bb exits 1, prints no URL and sends no request
        assertRefused(result, /--commit takes 7 to 40 lowercase hex characters/)
        assert.equal(server.getCalls().length, 0)
      })
    }
  })

  describe('--pr', () => {
    const diffstat = (...rows: Array<{ old?: string; new?: string }>) => ({
      values: rows.map((r) => ({
        status: 'modified',
        lines_added: 1,
        lines_removed: 1,
        old: r.old === undefined ? null : { path: r.old },
        new: r.new === undefined ? null : { path: r.new },
      })),
    })

    it('Links the path in the diff and sends one request', async () => {
      // Given pull request 42 changes src/login.ts
      server.stub('GET', DIFFSTAT, diffstat({ old: 'src/auth.ts', new: 'src/auth.ts' }, { new: 'src/login.ts' }))

      // When I run bb browse src/login.ts --pr 42
      const result = await browse(['src/login.ts', '--pr', '42'])

      // Then the URL is the diff anchor, and the only request is the diffstat
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-src/login.ts\n`)
      assert.deepEqual(requests(), [`GET ${DIFFSTAT}`])
      assert.equal(server.getLastCall().query.pagelen, '100')
    })

    it('Links a deleted file by its old path', async () => {
      // Given pull request 42 deletes docs/removed.md
      server.stub('GET', DIFFSTAT, diffstat({ old: 'docs/removed.md' }))

      // When I link it
      const result = await browse(['--pr', '42', 'docs/removed.md'])

      // Then the anchor is the old path, the only path the file has in the diff
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/removed.md\n`)
      assert.equal(result.stderr, '')
    })

    it('Links the new path for the old path of a renamed file and says so', async () => {
      // Given pull request 42 renames docs/before.md to docs/after.md
      server.stub('GET', DIFFSTAT, diffstat({ old: 'docs/before.md', new: 'docs/after.md' }))

      // When I link either path
      const byOld = await browse(['--pr', '42', 'docs/before.md'])
      const byNew = await browse(['--pr', '42', 'docs/after.md'])

      // Then both links name the new path, because Bitbucket's anchor of a renamed file is the new path
      assert.equal(byOld.exitCode, 0, byOld.stderr)
      assert.equal(byOld.stdout, `${WEB}/pull-requests/42/diff#chg-docs/after.md\n`)
      assert.match(byOld.stderr, /^note: PR 42 renames 'docs\/before\.md' to 'docs\/after\.md'; the link names the new path$/m)
      assert.equal(byNew.stdout, `${WEB}/pull-requests/42/diff#chg-docs/after.md\n`)
      assert.equal(byNew.stderr, '')
    })

    it('Links a path as it is when it is the new path of one file and the old path of another', async () => {
      // Given pull request 42 renames docs/a.md to docs/b.md and docs/c.md to docs/a.md
      server.stub('GET', DIFFSTAT, diffstat({ old: 'docs/a.md', new: 'docs/b.md' }, { old: 'docs/c.md', new: 'docs/a.md' }))

      // When I link docs/a.md
      const result = await browse(['--pr', '42', 'docs/a.md'])

      // Then the anchor is docs/a.md, the file that now has that path
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/a.md\n`)
      assert.equal(result.stderr, '')
    })

    it('Encodes the new path of a renamed file in the anchor', async () => {
      // Given pull request 42 renames a file to a name with a space
      server.stub('GET', DIFFSTAT, diffstat({ old: 'docs/old.md', new: 'docs/new name.md' }))

      // When I link the old path
      const result = await browse(['--pr', '42', 'docs/old.md'])

      // Then the anchor carries the new path, percent-encoded
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/new%20name.md\n`)
    })

    it('Prints no control character of a new path in the note', async () => {
      // Given pull request 42 renames a file to a name with an escape sequence and a C1 control character
      server.stub('GET', DIFFSTAT, diffstat({ old: 'docs/old.md', new: 'docs/\u001b[2J\u009bx.md' }))

      // When I link the old path
      const result = await browse(['--pr', '42', 'docs/old.md'])

      // Then the note shows "?" for each control character, and the URL carries them percent-encoded
      assert.equal(result.exitCode, 0, result.stderr)
      assert.match(result.stderr, /renames 'docs\/old\.md' to 'docs\/\?\[2J\?x\.md'/)
      assert.doesNotMatch(result.stderr, /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/)
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/%1B%5B2J%C2%9Bx.md\n`)
    })

    it('Keeps a newline at the end of a path in the anchor', async () => {
      // Given pull request 42 changes a file whose name ends in a newline, and one with the same name without it
      server.stub('GET', DIFFSTAT, diffstat({ new: 'docs/process.md\n' }, { new: 'docs/process.md' }))

      // When I link the name with the newline
      const result = await bb(['browse', '--pr', '42', 'docs/process.md\n', '-n'], { port: server.port })

      // Then the anchor carries %0A
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/process.md%0A\n`)
    })

    it('Reads every page of the diffstat', async () => {
      // Given the file is on the second page
      const page = (n: number) => ({
        ...diffstat(n === 1 ? { new: 'src/first.ts' } : { new: 'src/second.ts' }),
        ...(n < 2 ? { next: `${server.baseUrl}${DIFFSTAT}?pagelen=100&page=2` } : {}),
      })
      server.stub('GET', DIFFSTAT, page(1))
      server.stubWithQuery('GET', DIFFSTAT, { page: '2' }, page(2))

      // When I link it
      const result = await browse(['--pr', '42', 'src/second.ts'])

      // Then bb follows the next link and accepts the path
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-src/second.ts\n`)
      assert.equal(server.getCalls().length, 2)
    })

    it('Refuses a path that is not in the diff', async () => {
      // Given pull request 42 does not change src/other.ts
      server.stub('GET', DIFFSTAT, diffstat({ old: 'src/auth.ts', new: 'src/auth.ts' }))

      // When I run bb browse src/other.ts --pr 42
      const result = await browse(['src/other.ts', '--pr', '42'])

      // Then bb exits 1, prints no URL and says so
      assertRefused(result, /^error: 'src\/other\.ts' is not in the diff of PR 42$/m)
    })

    it('Refuses a pull request that does not exist', async () => {
      // Given Bitbucket answers 404 for the diffstat
      server.stub('GET', DIFFSTAT, { error: { message: 'Not found' } }, 404)

      // When I run bb browse --pr 42 src/login.ts
      const result = await browse(['--pr', '42', 'src/login.ts'])

      // Then bb exits 1 and names the pull request
      assertRefused(result, /cannot read the diff of PR 42/)
    })

    for (const bad of ['abc', '4x', '-1']) {
      it(`Refuses --pr ${bad} without a request`, async () => {
        // When I give a value that is not a number
        const result = await browse(['--pr', bad])

        // Then bb exits 1, prints no URL and sends no request
        assertRefused(result, /--pr (takes a pull request number|requires a value)/)
        assert.equal(server.getCalls().length, 0)
      })
    }
  })

  describe('usage errors', () => {
    const pairs: string[][] = [
      ['--branch', 'develop', '--commit', COMMIT],
      ['--branch', 'develop', '--pr', '42'],
      ['--commit', COMMIT, '--pr', '42'],
      ['--branch', 'develop', '--commit', COMMIT, '--pr', '42'],
    ]
    for (const args of pairs) {
      it(`Refuses ${args.join(' ')}`, async () => {
        // When I give two or three of the flags that exclude each other
        const result = await browse(args)

        // Then bb exits 1, prints no URL and sends no request
        assertRefused(result, /--branch, --commit and --pr exclude each other/)
        assert.equal(server.getCalls().length, 0)
      })
    }

    it('Refuses two arguments', async () => {
      // When I give two paths
      const result = await browse(['docs/a.md', 'docs/b.md'])

      // Then bb exits 1 with a usage error and sends no request
      assertRefused(result, /too many arguments/)
      assert.equal(server.getCalls().length, 0)
    })

    it('Refuses an unknown flag', async () => {
      // When I give a flag bb does not know
      const result = await browse(['--frobnicate'])

      // Then bb exits 1 with the message the other commands use
      assertRefused(result, /^unknown flag: --frobnicate$/m)
      assert.equal(server.getCalls().length, 0)
    })

    for (const flag of ['--branch', '--commit', '--pr']) {
      it(`Refuses ${flag} without a value`, async () => {
        // When the flag is the last argument
        const result = await bb(['browse', '-n', flag], { port: server.port })

        // Then bb exits 1 and says it needs a value
        assertRefused(result, new RegExp(`${flag} requires a value`))
      })
    }

    it('Refuses a path that is empty after the slashes are dropped', async () => {
      // When the path is only ./
      const result = await browse(['./'])

      // Then bb exits 1 and sends no request
      assertRefused(result, /the path is empty/)
      assert.equal(server.getCalls().length, 0)
    })

    const dotPaths: string[][] = [
      ['../def5678/README.md', '--commit', COMMIT],
      ['docs/../README.md'],
      ['docs/./README.md', '--branch', 'develop'],
      ['src/..', '--pr', '42'],
      ['.'],
    ]
    for (const args of dotPaths) {
      it(`Refuses a path with a dot component: ${args.join(' ')}`, async () => {
        // Given files that a resolved ".." would reach
        stubPath('def5678', 'README.md')
        stubPath(COMMIT, 'README.md')

        // When the path has a "." or ".." component
        const result = await browse(args)

        // Then bb exits 1, prints no URL and sends no request
        assertRefused(result, /the path has a '\.' or '\.\.' component/)
        assert.equal(server.getCalls().length, 0)
      })
    }

    for (const args of [['--branch', '../main'], ['README.md', '--branch', 'feature/../main']]) {
      it(`Refuses a branch name with a dot component: ${args.join(' ')}`, async () => {
        // When the branch name has a ".." component
        const result = await browse(args)

        // Then bb exits 1, prints no URL and sends no request
        assertRefused(result, /--branch takes a branch name without a '\.' or '\.\.' component/)
        assert.equal(server.getCalls().length, 0)
      })
    }
  })

  describe('encoding', () => {
    it('Encodes a space in the request and in the URL and keeps the slash', async () => {
      // Given a file with a space in its name on the default branch
      stubDefaultBranch()
      server.stub('GET', `${REPO}/src/${MAIN_SHA}/docs/my%20file.md`, { path: 'docs/my file.md', type: 'commit_file', size: 1 })

      // When I name it with a space (array form: the string form splits on spaces)
      const result = await bb(['browse', 'docs/my file.md', '-n'], { port: server.port })

      // Then the request and the URL carry %20 and the directory slash stays
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/main/docs/my%20file.md\n`)
      assert.equal(server.getLastCall().path, `${REPO}/src/${MAIN_SHA}/docs/my%20file.md`)
    })

    it('Encodes a path in the diff anchor', async () => {
      // Given pull request 42 adds a file with a space in its name
      server.stub('GET', DIFFSTAT, { values: [{ status: 'added', old: null, new: { path: 'docs/my file.md' } }] })

      // When I link it
      const result = await bb(['browse', '--pr', '42', 'docs/my file.md', '-n'], { port: server.port })

      // Then the anchor carries %20 and the slash
      assert.equal(result.stdout, `${WEB}/pull-requests/42/diff#chg-docs/my%20file.md\n`)
    })

    it('Encodes characters that end a URL path', async () => {
      // Given a file whose name holds a non-ASCII letter and a #
      stubPath(COMMIT, 'docs/%C3%A4%23.md')

      // When I link it
      const result = await bb(['browse', 'docs/ä#.md', '--commit', COMMIT, '-n'], { port: server.port })

      // Then the request and the URL carry the percent-encoded bytes
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/${COMMIT}/docs/%C3%A4%23.md\n`)
    })

    it('Keeps a newline at the end of a file name', async () => {
      // Given a file whose name ends in a newline, and a file with the same name without it
      stubPath(COMMIT, 'docs/process.md%0A')
      stubPath(COMMIT, 'docs/process.md')

      // When I link the name with the newline
      const result = await bb(['browse', 'docs/process.md\n', '--commit', COMMIT, '-n'], { port: server.port })

      // Then the request and the URL carry %0A, so bb checks and links the file with the newline
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(result.stdout, `${WEB}/src/${COMMIT}/docs/process.md%0A\n`)
      assert.deepEqual(requests(), [`GET ${REPO}/src/${COMMIT}/docs/process.md%0A`])
    })

    it('Encodes a branch name in ?at= with %2F and in /branch/ with slashes', async () => {
      // Given a branch named release/1.0
      server.stub('GET', `${REPO}/refs/branches/release/1.0`, { name: 'release/1.0', target: { hash: FEATURE_SHA } })
      stubPath(FEATURE_SHA, 'README.md')

      // When I link a file on it and the branch itself
      const file = await browse(['README.md', '--branch', 'release/1.0'])
      const branch = await browse(['--branch', 'release/1.0'])

      // Then ?at= holds %2F and /branch/ keeps the slash
      assert.equal(file.stdout, `${WEB}/src/${FEATURE_SHA}/README.md?at=release%2F1.0\n`)
      assert.equal(branch.stdout, `${WEB}/branch/release/1.0\n`)
    })
  })

  describe('failures that keep their status', () => {
    const limited = { error: { message: 'Rate limit for this resource has been exceeded' } }

    it('Keeps exit 75 when the repository request is refused', async () => {
      // Given Bitbucket answers 429 for the repository
      server.stub('GET', REPO, limited, 429)

      // When I link a path on the default branch
      const result = await browse(['docs/process.md'])

      // Then bb exits 75, and its own line is the only one
      assertRefused(result, /rate limited/, 75)
      assert.doesNotMatch(result.stderr, /cannot read/)
    })

    it('Keeps exit 75 when the branch request is refused', async () => {
      // Given Bitbucket answers 429 for the branch
      server.stub('GET', `${REPO}/refs/branches/develop`, limited, 429)

      // When I link the branch
      const result = await browse(['--branch', 'develop'])

      // Then bb exits 75, and its own line is the only one
      assertRefused(result, /rate limited/, 75)
      assert.doesNotMatch(result.stderr, /cannot read/)
    })

    it('Keeps exit 75 when the path request is refused', async () => {
      // Given Bitbucket answers 429 for the path
      server.stub('GET', `${REPO}/src/${COMMIT}/docs/process.md`, limited, 429)

      // When I link the path at a commit
      const result = await browse(['--commit', COMMIT, 'docs/process.md'])

      // Then bb exits 75
      assertRefused(result, /rate limited/, 75)
      assert.doesNotMatch(result.stderr, /cannot read/)
    })

    it('Keeps exit 75 when the diffstat request is refused', async () => {
      // Given Bitbucket answers 429 for the diffstat
      server.stub('GET', DIFFSTAT, limited, 429)

      // When I link a path in the pull request
      const result = await browse(['--pr', '42', 'src/login.ts'])

      // Then bb exits 75
      assertRefused(result, /rate limited/, 75)
      assert.doesNotMatch(result.stderr, /cannot read/)
    })

    // A failed request prints the error line of the shared request code, then one
    // line that names what bb could not read: two lines, but for a 429 and for
    // missing credentials, which have one line.
    it('Prints two lines and no URL when no HTTP answer arrives', async () => {
      // Given nothing listens on the API port
      const port = await closedPort()

      // When I link a path at a commit
      const result = await bb(['browse', '--commit', COMMIT, 'docs/process.md', '-n'], { port })

      // Then bb exits 1, prints no URL, and the lines say what failed and what it was reading
      assert.equal(result.exitCode, 1)
      assert.equal(result.stdout, '')
      const err = result.stderr.split('\n').filter((l) => l !== '')
      assert.equal(err.length, 2, result.stderr)
      assert.match(err[0], /^error: no response from Bitbucket \(/)
      assert.equal(err[1], "error: cannot read 'docs/process.md' on commit abc1234")
    })

    for (const args of [['docs/process.md'], ['--branch', 'develop'], ['--commit', COMMIT, 'docs/process.md'], ['--pr', '42', 'src/login.ts']]) {
      it(`Prints one line and no URL when no credentials exist (${args.join(' ')})`, async () => {
        // Given no token in the environment and no keychain item
        const bin = mkdtempSync(path.join(scratch, 'nokeychain-'))
        writeFileSync(path.join(bin, 'security'), '#!/bin/bash\nexit 1\n')
        chmodSync(path.join(bin, 'security'), 0o755)
        const env = { PATH: `${bin}:${process.env.PATH ?? ''}`, BB_TOKEN: '' }

        // When I run a form that needs a request
        const result = await browse(args, { env })

        // Then bb exits 1, prints no URL, sends no request, and names the missing token on one line
        assert.equal(result.exitCode, 1)
        assert.equal(result.stdout, '')
        const err = result.stderr.split('\n').filter((l) => l !== '')
        assert.equal(err.length, 1, result.stderr)
        assert.match(err[0], /^error: no Bitbucket API token found/)
        assert.equal(server.getCalls().length, 0)
      })
    }
  })

  describe('opening', () => {
    /** `open` and `xdg-open` shims in one directory: each appends its arguments, one per line, to one log. */
    function openerShims(): { dir: string; log: string } {
      const dir = mkdtempSync(path.join(scratch, 'opener-'))
      const log = path.join(dir, 'opener.log')
      for (const name of ['open', 'xdg-open']) {
        writeFileSync(path.join(dir, name), '#!/bin/bash\nprintf \'%s\\n\' "$@" >> "$BB_TEST_OPENER_LOG"\necho opener-noise\nexit "${BB_TEST_OPENER_EXIT:-0}"\n')
        chmodSync(path.join(dir, name), 0o755)
      }
      return { dir, log }
    }

    const withShims = (shims: { dir: string; log: string }, extra: Record<string, string> = {}) => ({
      PATH: `${shims.dir}:${process.env.PATH ?? ''}`,
      BB_TEST_OPENER_LOG: shims.log,
      ...extra,
    })

    it('Hands the URL to the opener, prints a line on stderr and nothing on stdout', async () => {
      // Given recording shims for open and xdg-open ahead of the real ones
      const shims = openerShims()

      // When I run bb browse without -n
      const result = await bb(['browse', '42'], { port: server.port, env: withShims(shims) })

      // Then the opener got exactly the URL, once
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(readFileSync(shims.log, 'utf8'), `${WEB}/pull-requests/42\n`)
      // And stdout is empty, although the opener wrote to its own stdout
      assert.equal(result.stdout, '')
      assert.equal(result.stderr, `Opening ${WEB}/pull-requests/42 in your browser.\n`)
    })

    it('Opens a URL that bb has checked', async () => {
      // Given the shims, and a file on the branch develop
      const shims = openerShims()
      server.stub('GET', `${REPO}/refs/branches/develop`, { name: 'develop', target: { hash: DEVELOP_SHA } })
      stubPath(DEVELOP_SHA, 'docs/process.md')

      // When I run bb browse for that file without -n
      const result = await bb(['browse', 'docs/process.md', '--branch', 'develop'], { port: server.port, env: withShims(shims) })

      // Then the opener got the URL after the checks, and stdout is empty
      assert.equal(result.exitCode, 0, result.stderr)
      assert.equal(readFileSync(shims.log, 'utf8'), `${WEB}/src/develop/docs/process.md\n`)
      assert.equal(result.stdout, '')
    })

    it('Opens nothing when a check fails', async () => {
      // Given the shims, and a branch that does not exist
      const shims = openerShims()
      server.stub('GET', `${REPO}/refs/branches/nope`, { error: { message: 'not found' } }, 404)

      // When I run bb browse --branch nope without -n
      const result = await bb(['browse', '--branch', 'nope'], { port: server.port, env: withShims(shims) })

      // Then bb exits 1 and the opener never ran
      assertRefused(result, /cannot read branch 'nope'/)
      assert.equal(existsSync(shims.log), false)
    })

    it('Opens nothing with -n', async () => {
      // Given the shims
      const shims = openerShims()

      // When I run bb browse 42 -n
      const result = await bb(['browse', '42', '-n'], { port: server.port, env: withShims(shims) })

      // Then bb prints the URL and the opener never ran
      assert.equal(result.stdout, `${WEB}/pull-requests/42\n`)
      assert.equal(existsSync(shims.log), false)
    })

    it('Exits 1 and prints no URL on stdout when the opener fails', async () => {
      // Given shims that exit 3
      const shims = openerShims()

      // When I run bb browse 42 without -n
      const result = await bb(['browse', '42'], { port: server.port, env: withShims(shims, { BB_TEST_OPENER_EXIT: '3' }) })

      // Then bb exits 1 and says to use -n
      assertRefused(result, /failed; use -n to print the URL/)
    })

    it('Exits 1 before the first request when the opener is missing', async () => {
      // Given a PATH that holds the tools bb needs and no open and no xdg-open
      const bin = mkdtempSync(path.join(scratch, 'tools-'))
      const tools = ['bash', 'env', 'curl', 'jq', 'cat', 'head', 'tail', 'sed', 'tr', 'cut', 'grep', 'awk', 'mktemp', 'rm', 'mkdir',
        'date', 'id', 'stat', 'ls', 'dirname', 'basename', 'wc', 'sort', 'uniq', 'column', 'perl', 'od', 'shasum', 'sha256sum',
        'openssl', 'chmod', 'sleep', 'uname', 'touch', 'tee', 'readlink', 'find', 'mv']
      for (const tool of tools) {
        let found = ''
        try { found = execFileSync('/bin/sh', ['-c', `command -v ${tool}`], { encoding: 'utf8' }).trim() } catch { /* not installed here */ }
        if (found.startsWith('/')) symlinkSync(found, path.join(bin, tool))
      }
      assert.ok(existsSync(path.join(bin, 'bash')), 'the PATH needs a bash')
      assert.equal(existsSync(path.join(bin, 'open')) || existsSync(path.join(bin, 'xdg-open')), false)
      const env = { PATH: bin }

      // When I run bb browse without -n
      const result = await bb(['browse', 'docs/process.md'], { port: server.port, env })

      // Then bb says to use -n, prints nothing on stdout and sends no request
      assertRefused(result, /not found, so bb cannot open the browser; use -n to print the URL/)
      assert.equal(server.getCalls().length, 0)

      // And with -n the same PATH works, so the failure above is the opener and nothing else
      const printed = await bb(['browse', '42', '-n'], { port: server.port, env })
      assert.equal(printed.exitCode, 0, printed.stderr)
      assert.equal(printed.stdout, `${WEB}/pull-requests/42\n`)
    })
  })

  describe('help', () => {
    for (const flag of ['--help', '-h']) {
      it(`Prints usage with ${flag} and sends no request`, async () => {
        // When I ask for help
        const result = await bb(['browse', flag], { port: server.port })

        // Then bb prints the usage and sends no request
        assert.equal(result.exitCode, 0, result.stderr)
        assert.match(result.stdout, /^Print or open the web URL/)
        assert.match(result.stdout, /USAGE\n {2}bb browse /)
        assert.equal(server.getCalls().length, 0)
      })
    }

    it('Says which URL follows the branch and which is pinned', async () => {
      // When I ask for help
      const { stdout } = await bb(['browse', '--help'], { port: server.port })

      // Then the text covers the rules an agent needs
      assert.match(stdout, /It follows the branch/)
      assert.match(stdout, /pinned to the tip of the branch/)
      assert.match(stdout, /follows the pull request/)
      assert.match(stdout, /all digits is a pull request/)
      assert.match(stdout, /7 to 40 lowercase hex characters is a commit/)
      assert.match(stdout, /prints no URL/)
      assert.match(stdout, /Agents use this form/)
    })

    it('Is listed in bb --help', async () => {
      // When I ask for the general help
      const { stdout } = await bb(['--help'], { port: server.port })

      // Then browse has its line and its examples
      assert.match(stdout, /^ {2}browse \[path\] /m)
      assert.match(stdout, /^ {2}bb browse .* -n$/m)
    })
  })
})
