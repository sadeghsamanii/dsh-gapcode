# dsh-gapcode

**English** | [Persian](README.fa.md)

Connect a GapGPT-compatible OpenAI endpoint to DSH: verify the key, list the real models, pick a default and toggle the provider in the model picker.

## Features

| Feature | What it does |
|---|---|
| Dedicated settings section | GapCode connection in the settings sidebar — the provider is managed only there, and its row is hidden from the generic *Models* tab |
| Key or subscription token | Paste an API key or a subscription token; the plugin verifies it against `GET /models` before saving |
| Guided OAuth (optional) | If a local bridge is running, sign in with a subscription account instead of pasting a key |
| Real model list | Reads the models the API actually returns and marks a featured subset (code-oriented models) separately |
| Default model | Writes the choice into the `agent-default-model` block of the profile patch |
| Provider toggle | Enables or disables the `gapcode` provider in `llm-pi-ai` live, with a backup of the previous definition |
| Test prompt | Sends one short chat completion to confirm the connection end to end |
| Role compatibility | Models that reject the `developer` role (Claude and Kimi families) are registered with `compat.supportsDeveloperRole: false` so they receive `system` instead |

## Requirements

| | |
|---|---|
| **DSH** | `0.2.x` — `engines.dsh` is `>=0.2.0 <0.3.0` (built and tested against `0.2.2-rc.5`) |
| **Node.js** | 18 or newer (whatever your DSH install already uses) |
| **npm packages** | none — the plugin ships zero dependencies |
| **Build step** | none — `lib/` is committed |
| **External service** | a GapGPT-compatible endpoint at `https://api.gapgpt.ir/v1` |
| **Credential** | an API key (or a subscription token) for that endpoint |
| **Optional** | a local bridge for the OAuth sign-in flow (`GAPCODE_BRIDGE_URL`) |

## Install

### Scripted (recommended)

From the repository root:

```bash
./install.sh --only dsh-gapcode
```

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Only dsh-gapcode
```

Both installers accept the same options:

| `install.sh` | `install.ps1` | Meaning |
|---|---|---|
| `--list` | `-List` | list the bundled plugins and exit |
| `--dry-run` | `-DryRun` | print what would change, change nothing |
| `--only a,b` | `-Only a,b` | install only the named plugin folders |
| `--profile web` | `-Profile web` | target profile (default: `web`, then `desktop`, then the first one found) |
| `--data ~/.dsh` | `-Data <path>` | DSH data directory |

The data directory is auto-detected as `$DSH_HOME` → `$DSH_DATA` → `~/.dsh` → `/home/dsh/.dsh`; on Windows `%USERPROFILE%\.dsh` → `%APPDATA%\dsh`.

Omit `--only` / `-Only` to install all seven plugins. Re-running is safe: a plugin that is already registered is left alone.

For each plugin the installer:

1. copies `packages/<folder>/` to `<dsh>/plugins/<folder>/`
2. links `<dsh>/profiles/<profile>/node_modules/<package-name>` to that folder (a symlink; on Windows it falls back to a junction, then to a plain copy)
3. inserts one block into `<dsh>/profiles/<profile>/cordis.patch.yml`, immediately **before** the `# reload-marker:` line

```yaml
- insert:
 - id: gapcode-studio
 name: dsh-gapcode
```

`<dsh>` is `~/.dsh` on Linux/macOS and `%USERPROFILE%\.dsh` on Windows.

### Manual

1. **Copy** the folder into the DSH data directory:

```bash
cp -a packages/dsh-gapcode ~/.dsh/plugins/
```

2. **Link** it into the profile so DSH resolves the package by name:

```bash
ln -s ~/.dsh/plugins/dsh-gapcode ~/.dsh/profiles/web/node_modules/dsh-gapcode
```

```powershell
New-Item -ItemType SymbolicLink `
 -Path "$env:USERPROFILE\.dsh\profiles\web\node_modules\dsh-gapcode" `
 -Target "$env:USERPROFILE\.dsh\plugins\dsh-gapcode"
```

3. **Register** it in `<dsh>/profiles/<profile>/cordis.patch.yml` — add the block shown above **before** the `# reload-marker:` line. The `id` must be unique: a duplicate `id` replaces the earlier block and breaks the configuration.

4. **Restart DSH.** The host half is loaded at startup.

### After installing

Restart DSH once. After that, **UI changes need no restart**: DSH serves plugin client bundles from disk, so a browser refresh is enough.

## Usage

1. Open **Settings** and pick GapCode connection in the sidebar.
2. Paste an API key or subscription token and save. The plugin verifies it by listing the models; a wrong key is rejected with the provider's status code.
3. If a bridge is available, use the OAuth button instead of pasting a key.
4. Choose the **default model** from the list — it is written into the `agent-default-model` block of the profile patch.
5. Turn the provider **on** so its models appear in the chat model picker. Turning it off removes them again and keeps a backup of the previous definition.
6. Optionally send the **test prompt** to confirm the whole path works.

### HTTP API

All routes live under `/gapcode/api`:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/status` | authentication state, key mask, API base, default provider/model, model list |
| `GET` | `/models` | the full model list (requires authentication) |
| `POST` | `/toggle` | `{ enabled }` — add or remove the `gapcode` provider in `llm-pi-ai` |
| `POST` | `/login` | `{ apiKey }` — verify and save a key |
| `POST` | `/logout` | clear the stored key and ask the bridge to log out |
| `POST` | `/select-model` | `{ model }` — set the chat default model |
| `POST` | `/test` | `{ model?, prompt? }` — one short chat completion |
| `POST` | `/oauth/start` | begin the bridge OAuth flow |
| `POST` | `/oauth/submit` | `{ … }` — submit the redirect code to the bridge |

### Where state lives

| What | Where |
|---|---|
| API key | `<dsh>/.credentials.yaml`, key `GAPCODE_API_KEY` (written with mode `0600`; the sentinel `__LOGGED_OUT__` means signed out) |
| Default model | the `agent-default-model` block in `<dsh>/cordis.patch.yml` and in the profile patch |
| Provider definition | the `llm-pi-ai` row of the profile configuration |
| Backup of a disabled provider | `<dsh>/.disabled-gapcode.json` |

## Configuration

| Variable | Meaning |
|---|---|
| `DSH_HOME` | DSH data directory; defaults to `~/.dsh` (`%USERPROFILE%\.dsh` on Windows) |
| `DSH_PROFILE` | profile folder that owns `cordis.patch.yml` (default: `web`, then `desktop`, then the first one found) |
| `GAPCODE_CREDENTIALS` | path of the credentials file; defaults to `<dsh>/.credentials.yaml` |
| `GAPCODE_BRIDGE_URL` | bridge base URL used for the OAuth flow; defaults to `http://172.18.0.1:8085/api/gapcode` |
| `GAPCODE_API_KEY` | API key fallback when the credentials file has none |
| `GAPGPT_WEB_API_KEY` | second fallback key name, read after `GAPCODE_API_KEY` |

The provider is registered with `apiKeyEnv: GAPCODE_API_KEY`, `api: openai-completions` and `baseURL: https://api.gapgpt.ir/v1`.

## Troubleshooting

1. **The settings section does not appear.** Check the `- insert:` block (`id: gapcode-studio`, `name: dsh-gapcode`), the symlink in `profiles/<profile>/node_modules/`, and that DSH was restarted.
2. **`Authentication with GapCode failed (status code 401)`.** The key or token is wrong or expired. Request a fresh one and save it again through the panel.
3. **The OAuth button fails.** No bridge is reachable at `GAPCODE_BRIDGE_URL`. Either start the bridge and point the variable at it, or skip OAuth and paste an API key — the panel works without a bridge.
4. **The models do not show up in the chat model picker.** The provider is toggled off. Turn it on in the panel; that writes the `gapcode` entry into the `llm-pi-ai` providers.
5. **A model answers `400 Unexpected role "developer"`.** Claude and Kimi models are registered with `compat.supportsDeveloperRole: false`. If a newly added model has the same restriction and is not in that list, it will hit this error until it is added.
6. **The default model reverts after a restart.** The `agent-default-model` block was not found in the patch files. Add it (or re-save from the panel) so the value can be written.

## Notes and limitations

- **The UI is currently Persian (RTL).** Strings live in `src/client/index.js`.
- The API base is fixed to `https://api.gapgpt.ir/v1`; it is not configurable.
- The bridge is only needed for the OAuth sign-in flow — key-based login works without it.
- The API key is stored in `<dsh>/.credentials.yaml` in clear text (file mode `0600`), not in an OS keychain.
- If the API cannot be reached, a built-in fallback model list is used so the provider can still be configured.
- `lib/` is committed. If you edit `src/`, run `node build.mjs` (it writes `lib/index.js` and `lib/client.js`) and commit the output.

## License

[MIT](../../LICENSE)
