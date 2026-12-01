# SchemaBounce agent for Jira

A Forge app with one `rovo:agentConnector` module. It lets people in Jira Cloud assign a work item to a SchemaBounce agent, mention it in a comment, or chat with it in Rovo. Governing decision: dec-368 (SchemaBounce). Design: core-api `docs/plans/2026-12-01-jira-rovo-agent-bridge-design.md`.

## How it works

```
Jira (A2A 1.0 + Forge Invocation Token)
   -> https://api.schemabounce.com/api/v1/integrations/jira/a2a
        core-api verifies the token against Atlassian's keys,
        maps the Jira site to the workspace and agent an admin linked,
        and runs the agent like any other run.
```

- This app holds no SchemaBounce credential and no secret of any kind. Every call is authenticated by the Forge Invocation Token Forge adds.
- The admin page (Apps, Manage apps, SchemaBounce agent) is where a Jira site admin enters the one-time link code from SchemaBounce. The page calls `POST /link` on the same bridge; the token names the site and Forge only lets site admins open admin pages.
- The app has no `avi:forge:installed:app` trigger because the site is identified by the link code and the token, not by an install event.

## Files

| File | Purpose |
| --- | --- |
| `manifest.yml` | Module, endpoints, remote, scopes, app id |
| `src/frontend/index.jsx` | UI Kit admin page that links the site |
| `src/frontend/linkResult.js` | Pure helpers for the page, tested without Forge |
| `static/agent/icons/agent.svg` | Agent avatar |
| `test/linkResult.test.mjs` | Node tests for the helpers |

## Branches

All work lands on `development`. `main` is the release branch: it only changes through a pull request from `development`, and every `forge deploy -e production` runs from `main`. Commit the `app.id` that `forge register` writes into `manifest.yml` on `development` and bring it to `main` the same way.

## Deploy (an Atlassian developer account is required)

These steps need a person with an Atlassian developer account. Nothing in this repo runs them.

1. `npm install`
2. `npx forge login` with the developer account's API token.
3. `npx forge register` creates the app and writes its id into `manifest.yml` (`app.id`).
4. `npx forge lint`, then `npx forge deploy -e production`.
5. Set the app id in core-api through ArgoCD parameters (never in a chart file), for the core-api application:
   - `JIRA_FORGE_APP_IDS` = the `app.id` value, for example `ari:cloud:ecosystem::app/<uuid>`. Comma separate more than one.
   - `JIRA_FORGE_ENVIRONMENTS` = `PRODUCTION` (the default). Add `DEVELOPMENT` only on a development stack.
   - Leave `JIRA_FORGE_JWKS_URL` unset. It is honoured only outside production, for local tests.
6. `npx forge install -e production -s <your-site>.atlassian.net -p jira` on a test site, then link it from SchemaBounce (Orchestrators, Jira).
7. To serve other companies, list the app on the Atlassian Marketplace (Forge distribution). An unlisted app installs only on sites the developer controls.

## Checks

- `npm test` runs the Node tests for the admin page helpers.
- `npx forge lint` validates `manifest.yml` against Forge's schema.
- On the first real deploy, confirm two things the Atlassian docs leave open: that `invokeRemote` on the admin page returns `{ status, body }` as `linkResult.js` expects, and that the `appSystemToken` header (`x-forge-oauth-system`) reaches the endpoint. Without that header the bridge still works, but it cannot match a Jira user to a SchemaBounce member and the run's origin is the Jira connection.

## Timeouts

Synchronous calls time out after 55 seconds, streaming after 900 seconds, chat after 30 minutes and work item interactions after 60 minutes. The bridge answers `SendMessage` at once with a working task and Jira polls `GetTask`; streaming is on, so Jira may hold one stream per task.
