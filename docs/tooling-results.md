# Local development tooling

Verification date: 2026-12-21. Eventops workspace on macOS 27.2.1 (Apple Silicon, arm64).

The two smoke commands using local `.cjs` files record this workstation's checks. Those disposable scripts are ignored and unavailable in a clean checkout.

## VS Code

The existing VS Code desktop application, version 1.151.1 (arm64), includes the CLI at `/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code`. The six missing extensions were installed using their Marketplace publisher/extension IDs, verified from their official listings. The CLI reported success and `--list-extensions --show-versions` confirmed these exact versions.

| Extension | ID | Installed version | Result |
|---|---|---:|---|
| [CodeZero AI IDE](https://marketplace.visualstudio.com/items?itemName=frigga.code0) | `frigga.code0` | 2.3.6 | Installed |
| [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) | `dbaeumer.vscode-eslint` | 3.0.34 | Installed |
| [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) | `esbenp.prettier-vscode` | 12.4.0 | Installed |
| [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss) | `bradlc.vscode-tailwindcss` | 0.16.0 | Installed |
| [MongoDB for VS Code](https://marketplace.visualstudio.com/items?itemName=mongodb.mongodb-vscode) | `mongodb.mongodb-vscode` | 1.18.5 | Installed |
| [Playwright Test for VS Code](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright) | `ms-playwright.playwright` | 1.1.19 | Installed |
| [OpenAI ChatGPT](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt) | `openai.chatgpt` | 26.1215.41732 | Already installed |

Command executed:

```zsh
'/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code' \
  --install-extension frigga.code0 \
  --install-extension dbaeumer.vscode-eslint \
  --install-extension esbenp.prettier-vscode \
  --install-extension bradlc.vscode-tailwindcss \
  --install-extension mongodb.mongodb-vscode \
  --install-extension ms-playwright.playwright

'/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code' \
  --list-extensions --show-versions
```

CodeZero installation is confirmed by the CLI. Its account sign-in, agent/provider integration and functional chat were not tested. The user will need their own account/provider setup if required by the extension. The installed Playwright extension is separate from project-specific Playwright dependencies and browser binaries.

Reference: [VS Code command-line interface](https://code.visualstudio.com/docs/configure/command-line).

Native VS Code inspection also showed CodeZero activated and displaying “Sign in with Frigga.” The user subsequently reported signing in. Authentication and repository indexing remain pending verification.

## Node.js and npm

**Verified working:** official Node.js v26.15.1 LTS (Lithium), npm v11.21.3, native ARM64. Installed inside the workspace without using a system package manager, sudo or a global shell configuration change.

The [official Node.js download page](https://nodejs.org/en/download) and [release index](https://nodejs.org/dist/index.json) listed this as the latest LTS. The [Apple Silicon binary archive](https://nodejs.org/dist/v26.15.1/node-v26.15.1-darwin-arm64.tar.gz) matched the [official SHA-256 checksum file](https://nodejs.org/dist/v26.15.1/SHASUMS256.txt).

SHA-256: `61736b6519adcc3142aba5a7cffe0763cd750f96b58a27ea4c95f109d9fe6515`.

From the workspace root:

```zsh
mkdir -p .tools/downloads
cd .tools/downloads
curl -fL --retry 2 --connect-timeout 10 --max-time 180 \
  -o node-v26.15.1-darwin-arm64.tar.gz \
  https://nodejs.org/dist/v26.15.1/node-v26.15.1-darwin-arm64.tar.gz
curl -fsSL --retry 2 --connect-timeout 10 --max-time 30 \
  -o node-v26.15.1-SHASUMS256.txt \
  https://nodejs.org/dist/v26.15.1/SHASUMS256.txt
awk '$2 == "node-v26.15.1-darwin-arm64.tar.gz"' \
  node-v26.15.1-SHASUMS256.txt | tee node-v26.15.1-darwin-arm64.sha256 | shasum -a 256 -c -
tar -xzf node-v26.15.1-darwin-arm64.tar.gz -C ..
cd ..
ln -s node-v26.15.1-darwin-arm64 node
cd ..
export PATH="$PWD/.tools/node/bin:$PATH"
node --version
npm --version
node -p 'process.arch'
node --test .tools/node-smoke.test.cjs
```

Observed outputs: `node-v26.15.1-darwin-arm64.tar.gz: OK`, `v26.15.1`, `11.21.3`, `arm64` and **1 test passed, 0 failed**. The test file is a disposable assertion inside the ignored `.tools/` directory.

For a fresh terminal opened at the workspace root, enable the project-local binaries for that terminal session:

```zsh
export PATH="$PWD/.tools/node/bin:$PATH"
node --version
npm --version
```

## MongoDB Community Server

**Verified working:** MongoDB Community Server 8.0.40, native ARM64. The [official download center](https://www.mongodb.com/try/download/community) listed 8.0.40, and the [manual tarball instructions](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x-tarball/) support this architecture and operating system.

The [official MongoDB binary archive](https://fastdl.mongodb.org/osx/mongodb-macos-arm64-8.0.40.tgz) matched the [official SHA-256 file](https://fastdl.mongodb.org/osx/mongodb-macos-arm64-8.0.40.tgz.sha256).

SHA-256: `fce61aed3543cbd0cf1578130742b2df21d384bc7ceae3a310f2109c716bf015`.

The download slowed initially. The partial archive was completed using six HTTP byte-range requests against the same official URL, assembled, checked for its full 81,918,725-byte size and verified against the official checksum before extraction. Extraction produced the directory `.tools/mongodb-macos-aarch64--8.0.40/`, and the local symlink `.tools/mongodb` points to that directory.

Equivalent straightforward install commands for a new checkout are:

```zsh
mkdir -p .tools/downloads .local/mongodb/data
cd .tools/downloads
curl -fsSL --retry 2 --connect-timeout 15 --max-time 30 \
  -o mongodb-macos-arm64-8.0.40.tgz.sha256 \
  https://fastdl.mongodb.org/osx/mongodb-macos-arm64-8.0.40.tgz.sha256
curl -fL --retry 1 --connect-timeout 15 --max-time 360 \
  -o mongodb-macos-arm64-8.0.40.tgz \
  https://fastdl.mongodb.org/osx/mongodb-macos-arm64-8.0.40.tgz
shasum -a 256 -c mongodb-macos-arm64-8.0.40.tgz.sha256
tar -xzf mongodb-macos-arm64-8.0.40.tgz -C ..
cd ..
ln -s mongodb-macos-aarch64--8.0.40 mongodb
cd ..
.tools/mongodb/bin/mongod --version
```

The checksum command reported `mongodb-macos-arm64-8.0.40.tgz: OK`, and `mongod --version` showed `db version v8.0.40`, `distarch: arm64` and `target_arch: arm64`.

The actual local startup and listening check ran as follows, from the workspace root:

```zsh
mkdir -p .local/mongodb/data
lsof -nP -iTCP:27017 -sTCP:LISTEN
.tools/mongodb/bin/mongod \
  --dbpath "$PWD/.local/mongodb/data" \
  --logpath "$PWD/.local/mongodb/mongod.log" \
  --pidfilepath "$PWD/.local/mongodb/mongod.pid" \
  --bind_ip 127.0.0.1 --port 27017 --fork
lsof -nP -iTCP:27017 -sTCP:LISTEN
```

The startup log reported the child process was ready for connections. `lsof` confirmed `mongod` PID 95002 listening solely on IPv4 loopback `127.0.0.1:27017`. Configure the development application's database environment variable (documented in the setup guide) for this local listener. This standalone development instance uses local loopback access without database authentication. Its data, log, PID file and binaries are all in ignored workspace directories.

Before stopping this instance, verify that the PID file still identifies the mongod process using this workspace's data directory and port 27017. Stop only a confirmed match. See [MongoDB process management](https://www.mongodb.com/docs/manual/tutorial/manage-mongodb-processes/).

```zsh
kill -TERM "$(cat .local/mongodb/mongod.pid)"
```

No Homebrew installation or system service registration was needed.

### Database connectivity smoke test

**Passed.** MongoDB Node.js driver v7.10.1 was installed separately under ignored `.tools/mongodb-client/` with its own package manifest and lockfile. npm cache and two empty npm config files are also under `.tools/`.

```zsh
mkdir -p .tools/mongodb-client .tools/npm-cache
: > .tools/npm-user.conf
: > .tools/npm-global.conf
export PATH="$PWD/.tools/node/bin:$PATH"
npm install --prefix .tools/mongodb-client --cache "$PWD/.tools/npm-cache" \
  --registry https://registry.npmjs.org/ \
  --userconfig "$PWD/.tools/npm-user.conf" --globalconfig "$PWD/.tools/npm-global.conf" \
  --no-audit --no-fund --ignore-scripts mongodb@7
node -p 'require("./.tools/mongodb-client/node_modules/mongodb/package.json").version'
# Set MONGODB_URI to the development listener using your local environment.
node <<'JS'
const { MongoClient } = require('./.tools/mongodb-client/node_modules/mongodb')
async function ping() {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration')
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  try {
    await client.connect()
    console.log(await client.db('admin').command({ ping: 1 }))
  } finally {
    await client.close()
  }
}
ping().catch(() => { console.error('Database ping failed'); process.exitCode = 1 })
JS
```

Actual response: `{ ok: 1 }`, obtained by targeting the development listener on port 27017. The reproducible example uses an environment variable for the target. The test database must use a separate disposable listener on port 27018. No test listener has been started, and this ping did not create or change application data.

The first npm attempt pointed both configuration options at `/dev/null` and npm refused to load the same file twice. Separate empty workspace-local configuration files resolved this. No user npm authentication settings were needed. The MongoDB shell was unnecessary for the driver ping.

Reference: [MongoDB Node.js driver connection and ping](https://www.mongodb.com/docs/drivers/node/current/connect/mongoclient/).

## Browser automation runtime

**Verified working:** Playwright 1.66.1 and the existing Google Chrome 159.0.8154.112. The Playwright package and lockfile are in `.tools/playwright/`. The existing installed Chrome was launched in a fresh headless context, navigated to a self-contained HTML data URL, and closed after both the page-title and heading assertions passed. No existing Chrome profile was used and no additional browser installation was needed.

```zsh
mkdir -p .tools/playwright
export PATH="$PWD/.tools/node/bin:$PATH"
npm install --prefix .tools/playwright --cache "$PWD/.tools/npm-cache" \
  --registry https://registry.npmjs.org/ \
  --userconfig "$PWD/.tools/npm-user.conf" --globalconfig "$PWD/.tools/npm-global.conf" \
  --no-audit --no-fund --ignore-scripts playwright
node -p 'require("./.tools/playwright/node_modules/playwright/package.json").version'
node .tools/playwright-smoke.cjs
```

Observed output:

```
1.66.1
Chrome version: 159.0.8154.112
Browser automation smoke: PASS
```

The ignored `.tools/playwright-smoke.cjs` script uses the documented `chromium.launch({ channel: 'chrome', headless: true })` interface and Node's strict assertions. The computer-use browser inventory tool was separately unavailable because its browser host was inaccessible. The successful Playwright smoke verifies local browser automation for future project tests independently of that host.

Reference: [Playwright browser channels](https://playwright.dev/docs/browsers#google-chrome--microsoft-edge).

## Configuration boundaries

Project-local binaries, npm caches, reproducibility lockfiles, disposable smoke tests and MongoDB data live in `.tools/` and `.local/`, which are ignored. The six VS Code extensions were installed through the editor's existing CLI. No system package manager installation, global environment variable configuration, credential changes, application dependency manifest or feature code was needed for these checks.

Authenticated CodeZero access and repository indexing still need verification in VS Code. Functional application tests can be added once implementation begins.

## Code0 authentication recovery — 21 December 2026

Bounded diagnosis recorded in [code0-auth-recovery.md](code0-auth-recovery.md). Code0 2.3.6+54 activates on compatible VS Code 1.151.1. Official Sign In command now reaches browser-wait UI; a loopback listener is present. Earlier output repeatedly reports signedOut and unavailable repository list. Diagnostic HTTPS requests returned accounts HTTP 403 (Cloudflare) and identity/API root HTTP 404; DNS/TLS reachability alone does not establish auth health. No credential storage accessed, callbacks replayed, security settings changed or unrelated service restarted. No reinstall justified. User browser-stage report pending. Authentication, repository-grounded query and indexing remain UNVERIFIED. Verdict: BLOCKED — ROOT CAUSE UNCONFIRMED. See the recovery report for official support draft and next steps. Application implementation remains NOT STARTED.
