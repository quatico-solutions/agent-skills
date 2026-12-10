import { describe, it, before, after, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createMockServer, type MockServer } from './.build/dev/mock-server.ts'
import { bb } from './.build/dev/run-bb.ts'
import user from './fixtures/user.json' with { type: 'json' }

// Outside an Aqua session (SSH, tmux started over SSH, a launchd Background
// session) macOS `security` searches the System keychain only, so bb names the
// login keychain by path: login.keychain-db, else login.keychain, else nothing.
// A recording `security` shim stands in for the real one: it logs every call's
// arguments, one call per line, tab-separated, and answers lookups with a
// keychain token and email, so no test touches the developer's real Keychain.
const SHIM = `#!/bin/bash
printf '%s\\t' "$@" >> "$BB_TEST_SECURITY_LOG"
echo >> "$BB_TEST_SECURITY_LOG"
if [ "$1" = find-generic-password ]; then
  prev=""
  for arg in "$@"; do
    if [ "$prev" = -a ]; then
      case "$arg" in
        token) echo keychain-token ;;
        email) echo keychain@example.com ;;
      esac
    fi
    prev="$arg"
  done
fi
exit 0
`

describe('bb keychain path', () => {
  let server: MockServer
  let bin: string
  let home: string
  let log: string

  before(async () => {
    server = await createMockServer()
    bin = mkdtempSync(path.join(tmpdir(), 'bb-keychain-bin-'))
    writeFileSync(path.join(bin, 'security'), SHIM)
    chmodSync(path.join(bin, 'security'), 0o755)
  })
  after(async () => {
    await server.stop()
    rmSync(bin, { recursive: true, force: true })
  })
  beforeEach(() => {
    server.reset()
    home = mkdtempSync(path.join(tmpdir(), 'bb-keychain-home-'))
    log = path.join(home, 'security.log')
  })
  afterEach(() => rmSync(home, { recursive: true, force: true }))

  /** Creates ~/Library/Keychains/<name> under the test HOME and returns its path. */
  function keychain(name: string): string {
    const dir = path.join(home, 'Library', 'Keychains')
    mkdirSync(dir, { recursive: true })
    const file = path.join(dir, name)
    writeFileSync(file, '')
    return file
  }

  /** The email pair comes from the keychain only: the environment holds none. */
  function env(extra: Record<string, string> = {}): Record<string, string> {
    return {
      HOME: home,
      PATH: `${bin}:${process.env.PATH ?? ''}`,
      BB_TEST_SECURITY_LOG: log,
      BB_TOKEN: '',
      BB_EMAIL: '',
      ...extra,
    }
  }

  /** The arguments of every recorded `security` call, in order. */
  function securityCalls(): string[][] {
    if (!existsSync(log)) return []
    return readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => line.split('\t').slice(0, -1))
  }

  it('Reads token and email from login.keychain-db by path', async () => {
    // Given the login keychain is login.keychain-db
    const kc = keychain('login.keychain-db')
    server.stub('GET', '/user', user)

    // When I run bb whoami with no email pair in the environment
    const result = await bb('whoami', { port: server.port, env: env() })

    // Then both lookups name the login keychain as their last argument
    assert.equal(result.exitCode, 0)
    assert.deepEqual(securityCalls().sort(), [
      ['find-generic-password', '-s', 'com.quatico.bitbucket-cli', '-a', 'email', '-w', kc],
      ['find-generic-password', '-s', 'com.quatico.bitbucket-cli', '-a', 'token', '-w', kc],
    ])
    // And the request carries the pair the keychain returned
    const expectedAuth = 'Basic ' + Buffer.from('keychain@example.com:keychain-token').toString('base64')
    assert.equal(server.getLastCall().headers.authorization, expectedAuth)
    assert.match(result.stdout, /^credentials: keychain \(com\.quatico\.bitbucket-cli\)$/m)
  })

  it('Falls back to login.keychain when login.keychain-db does not exist', async () => {
    // Given only the pre-10.12 login keychain exists
    const kc = keychain('login.keychain')
    server.stub('GET', '/user', user)

    // When I run bb whoami
    const result = await bb('whoami', { port: server.port, env: env() })

    // Then the lookups name login.keychain
    assert.equal(result.exitCode, 0)
    const calls = securityCalls()
    assert.equal(calls.length, 2)
    for (const call of calls) assert.equal(call.at(-1), kc)
  })

  it('Prefers login.keychain-db when both files exist', async () => {
    // Given both login keychain files exist
    keychain('login.keychain')
    const kc = keychain('login.keychain-db')
    server.stub('GET', '/user', user)

    // When I run bb whoami
    const result = await bb('whoami', { port: server.port, env: env() })

    // Then the lookups name login.keychain-db
    assert.equal(result.exitCode, 0)
    const calls = securityCalls()
    assert.equal(calls.length, 2)
    for (const call of calls) assert.equal(call.at(-1), kc)
  })

  it('Passes no keychain argument when neither login keychain exists', async () => {
    // Given HOME holds no login keychain (Linux, CI)
    server.stub('GET', '/user', user)

    // When I run bb whoami
    const result = await bb('whoami', { port: server.port, env: env() })

    // Then the lookups end with -w and let security search as before
    assert.equal(result.exitCode, 0)
    assert.deepEqual(securityCalls().sort(), [
      ['find-generic-password', '-s', 'com.quatico.bitbucket-cli', '-a', 'email', '-w'],
      ['find-generic-password', '-s', 'com.quatico.bitbucket-cli', '-a', 'token', '-w'],
    ])
  })

  it('Probes the login keychain by path for the ignored email pair of an access token', async () => {
    // Given an access token and a login keychain
    const kc = keychain('login.keychain-db')
    server.stub('GET', '/user', user)

    // When I run bb whoami
    const result = await bb('whoami', { port: server.port, env: env({ BB_ACCESS_TOKEN: 'access-token' }) })

    // Then the probe names the login keychain and the pair it finds is reported as ignored
    assert.equal(result.exitCode, 0)
    assert.deepEqual(securityCalls(), [
      ['find-generic-password', '-s', 'com.quatico.bitbucket-cli', '-a', 'token', kc],
    ])
    assert.match(result.stdout, /^ignored: email pair from keychain \(com\.quatico\.bitbucket-cli\)$/m)
  })

  it('Stores token and email in login.keychain-db by path on auth login', async () => {
    // Given the login keychain is login.keychain-db and the API accepts the credentials
    const kc = keychain('login.keychain-db')
    server.stub('GET', '/user', user)

    // When I log in non-interactively
    const result = await bb(['auth', 'login', '--email', 'alice@example.com'], {
      port: server.port,
      input: 'my-api-token\n',
      env: env(),
    })

    // Then both writes name the login keychain as their last argument
    assert.equal(result.exitCode, 0)
    assert.deepEqual(securityCalls(), [
      ['add-generic-password', '-U', '-s', 'com.quatico.bitbucket-cli', '-a', 'token', '-w', 'my-api-token', kc],
      ['add-generic-password', '-U', '-s', 'com.quatico.bitbucket-cli', '-a', 'email', '-w', 'alice@example.com', kc],
    ])
  })

  it('Stores without a keychain argument on auth login when neither login keychain exists', async () => {
    // Given HOME holds no login keychain and the API accepts the credentials
    server.stub('GET', '/user', user)

    // When I log in non-interactively
    const result = await bb(['auth', 'login', '--email', 'alice@example.com'], {
      port: server.port,
      input: 'my-api-token\n',
      env: env(),
    })

    // Then the writes end with the value, as before
    assert.equal(result.exitCode, 0)
    assert.deepEqual(securityCalls(), [
      ['add-generic-password', '-U', '-s', 'com.quatico.bitbucket-cli', '-a', 'token', '-w', 'my-api-token'],
      ['add-generic-password', '-U', '-s', 'com.quatico.bitbucket-cli', '-a', 'email', '-w', 'alice@example.com'],
    ])
  })
})
