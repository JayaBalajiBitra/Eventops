# Model routing evidence

The session model listing exposed gpt-6.3-astra, gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6.1-sol, gpt-6-astra, gpt-6-sol, gpt-6-luna and gpt-5.6-luna. Listed effort levels include low/medium/high/xhigh; additional higher levels vary by model. This is a session capability result, not proof every model is enabled in the VS Code extension.

Codex CLI 0.173.0 help confirms --model and per-invocation --config overrides. No global model settings changed. Primary session model switching is not exposed here and is not claimed.

| Class | Typical work | Allocation |
|---|---|---|
| LOW | Documentation/formatting/simple configuration | gpt-6-luna / low |
| MEDIUM | Routine components/tests/tool setup | gpt-6.2-sol / medium |
| HIGH | Architecture/schema/complex logic/debugging | gpt-6.3-astra / high |
| CRITICAL | Security/architectural validation/final review | gpt-6.3-astra / xhigh |

Actual delegated tasks: design agent requested gpt-6.3-astra/high; tooling agent requested gpt-6.2-sol/medium. Creation accepted these explicit overrides. A separate planning reviewer will use gpt-6.3-astra/xhigh. No claim of measured usage savings or billing rates. No paid API dependencies introduced.

Classify before each phase, avoid redundant agents, share contracts and report actual selected model. Escalate repeated failures with a concise reproduction and findings. CLI/IDE routing integration is not automatically inferred from session delegation. If routing is unavailable in the next session, recommend the table's model and effort before the phase rather than claiming a switch.
