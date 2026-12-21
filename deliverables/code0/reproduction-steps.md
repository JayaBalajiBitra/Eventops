# Code0 Authentication Reproduction & Manual Recording Guide

## Reproduction Steps
1. Open the local `Eventops` workspace (repository `JayaBalajiBitra/Eventops`) in VS Code `1.151.1` (macOS ARM64).
2. Confirm `frigga.code0` (`2.3.6`, build `2.3.6+54`) is installed and activated.
3. Open the **CodeZero** sidebar panel or invoke `CodeZero: Sign In` from the Command Palette (`Cmd + Shift + P`).
4. **Expected:** Browser opens Frigga sign-in, user authenticates, verifies email/organisation entitlement, callback returns to VS Code loopback listener, and CodeZero displays repositories/Code Graph.
5. **Actual observed:** Panel transitions to `"Waiting for you to finish signing in in your browser..."`; `CodeZero` Output channel continues logging `auth: checking ... -> auth: signedOut` and `Not signed in to CodeZero.`

## User Recovery Checklist (Official Frigga Docs)
1. Confirm active internet connection and sign out of Frigga completely in your browser, then sign back in.
2. Confirm email verification is complete and your Frigga account belongs to an organisation with an active CodeZero seat/entitlement (`https://www.frigga.cloud/docs/code0/troubleshooting`).
3. If browser sign-in succeeds and prompts for an organisation, select the intended organisation and approve CodeZero.
4. Restart VS Code (`Cmd + Q`, reopen) and check `View -> Output -> CodeZero`.

## Manual 60–90s Issue Video Recording Sequence (`Code0_Authentication_Issue.mp4`)
*Only record live VS Code + browser screens; never simulate extension UIs or expose passwords, OTPs, tokens, or callback URLs.*

1. **(0:00–0:10)** Show EventOps opened in VS Code + Extensions view confirming `frigga.code0` `2.3.6`.
2. **(0:10–0:25)** Click `CodeZero: Sign In` → show `"Waiting for you to finish signing in in your browser..."`.
3. **(0:25–0:45)** Show the browser authentication outcome (masking any email/OTP/URLs).
4. **(0:45–1:05)** Return to VS Code → show signed-out panel + `Output -> CodeZero` (`auth: signedOut`, `Not signed in to CodeZero.`).
5. **(1:05–1:20)** Show `docs/code0-auth-recovery.md` / support email status to `hello@frigga.cloud` and state that `v1.0.0` remains withheld.
6. Save recording (excluded from Git via `.gitignore`) to `deliverables/video/Code0_Authentication_Issue.mp4`.
