# Code0 authentication recovery

Date: 21 December 2026. Bounded initial diagnosis; application implementation remains unauthorized. Root cause: **UNCONFIRMED**. Verdict: **BLOCKED — ROOT CAUSE UNCONFIRMED**.

## Observed environment

macOS 27.2.1 arm64; genuine VS Code 1.151.1 arm64. Installed frigga.code0 2.3.6, output build 2.3.6+54 (3562187). Manifest requires VS Code ^1.90.0 and activates onStartupFinished. Extension-host log confirms activation; the CodeZero webview renders. Downloaded VSIX has the same publisher/name/version/engine range; it was inspected as an archive, not installed again. No demonstrated installation corruption or incompatible version.

## Confirmed failure point

Before retry, UI remained signed out. Relevant CodeZero output repeatedly records `auth: signedOut`, `Not signed in to CodeZero.`, and repository listing unavailable. Prior extension-host reactivation did not establish a session. The host logged one `Unable to refresh tree view codezero.files: Canceled` around the prior reload; this alone does not identify the authentication cause.

Invoked the official CodeZero: Sign In command through VS Code's Command Palette. The UI changed to `Waiting for you to finish signing in in your browser…`, with Try again and Cancel controls. Thus the command handler and waiting state work. A direct accessibility click on the original button failed with an automation offscreen error; that is a computer-use limitation, not proof the extension button is broken.

Read-only inspection of the installed extension's authentication control flow confirms this build uses a temporary loopback callback on 127.0.0.1, then a token exchange and access check. An extension-host loopback listener is present after the attempt. No request was sent to the callback, no code/state/token was extracted, and no authentication storage was accessed. The manifest for VS Code declares the vscode URI scheme, but changing that handler would not fix a demonstrated problem in this build's loopback flow.

Browser page open, account acceptance, CodeZero approval, callback delivery, token exchange and entitlement success are **not yet verified**. Therefore failure stage is the visible browser-wait/session-establishment boundary (G symptom), not a confirmed E, F, H or I diagnosis. User was asked which browser stage appeared, without requesting URLs, credentials or codes.

## Network/configuration checks

- All three configured default service hosts resolve through system DNS and respond via verified HTTPS.
- Accounts root HEAD and GET return HTTP 403 from Cloudflare. GET response was text/plain; no challenge-page indicator or CF-Mitigated header observed. This is evidence about an unauthenticated diagnostic request, not proof that the actual browser sign-in is blocked.
- Identity and Code0 API host roots return HTTP 404. Root responses confirm transport reachability only; their authentication operations were not exercised by these probes.
- macOS system proxy inspection shows no enabled HTTP/HTTPS proxy. Network Connection services list has no configured entries; this does not rule out network extensions, corporate filtering or VPN products.
- Checked only relevant editor settings: no code0 accounts/identity/backend overrides, HTTP proxy override or TLS-verification override found. No settings changed.
- Workspace trust and active profile identity were not independently proven. No Restricted Mode banner was observed; activation is verified. No extension conflict, developer-console failure or keychain failure is demonstrated.

## Corrections and limits

Retried once through the official command. No reinstall, auth-storage clearing, global configuration change, security-control change, MongoDB restart, callback spoofing or extension patching. No successful Code0 query, repository access or indexing claim. No genuine development activity entered into the evidence log. Existing project design and Git history preserved.

## Next user steps

Finish the Frigga page opened by the current attempt. If it did not open, use the visible Try again button. Sign in directly, complete any email verification and intended organisation selection, and approve CodeZero if requested. Do not share the full auth URL, codes, password or tokens. If the browser succeeds while the panel keeps waiting, report only the non-sensitive visible message and approximate time so callback and extension logs can be correlated. Do not replay an old callback URL.

After the authenticated interface appears, use Code Zero: Add a Repository to Your Team's Graph for this checkout only if needed, and Code Zero: Show Indexing Status to verify indexing independently. Then enter this directly into Code0:

> Analyse the current EventOps workspace. Read AGENTS.md, docs/requirements.md and docs/architecture.md. Explain the project objective, planned technology stack and architecture. Reference actual repository files and distinguish completed planning from unimplemented features.

Save a sanitized real response/evidence, then compare it with the three files. Expected facts: local synthetic incident-management MVP, mandatory MERN with strict TypeScript/Zod, modular monolith, frozen P0, planning complete, application implementation NOT STARTED. A generic response is insufficient to prove indexing. Authentication remains unverified until the authenticated UI and genuine repository-grounded query succeed.

Safe continuation: finish read-only planning review and prepare the user's explanation while recovery is pending. Do not claim the assessment AI requirement is satisfied or replace Code0 evidence with Codex. Starting application work still needs the existing explicit build approval and resolution of the mandatory readiness gate; a deadline alone does not waive those requirements.

## Official sources and support draft

[Marketplace documentation](https://marketplace.visualstudio.com/items?itemName=frigga.code0) describes sign-in, organisation selection, indexing commands and account-loop troubleshooting. [Official repository](https://github.com/frigga-cloud/code-zero) lists support at hello@frigga.cloud and its GitHub issues. No separate official service-status page or verified matching issue was established during this bounded pass. Marketplace and repository descriptions differ on supported coding providers; use the installed build's own provider UI after Frigga authentication.

Draft only — not sent:

Subject: CodeZero 2.3.6+54 remains signed out on macOS ARM64

CodeZero build 2.3.6+54 (3562187), VS Code 1.151.1, macOS 27.2.1 arm64. The extension activates and renders. CodeZero output repeatedly reports auth: signedOut and Not signed in to CodeZero. Invoking CodeZero: Sign In changes the panel to Waiting for you to finish signing in in your browser. A local loopback callback listener is present, but no completed authenticated session or repository access is verified. The default accounts host returns Cloudflare 403 to an unauthenticated diagnostic GET; identity/API host roots respond 404. No URL overrides or enabled system HTTP proxy were found. Please confirm supported accounts endpoint/client registration and account entitlement, and advise which sanitized callback/token-exchange diagnostic to capture. We have not cleared authentication storage or disabled security controls. Browser outcome: PENDING user report. Please do not request live credentials or callback URLs.
