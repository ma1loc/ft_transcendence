# 03 — Environment selection and operator commands

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Containers](02-containers-and-startup.md) · Next: [HTTPS](04-https-and-networking.md)

## Presentation message

“I gave the team one command interface for preparing configuration, fetching secrets, starting the stack, and performing routine maintenance.”

The main evidence is the evolving [Makefile](../../Makefile), environment split commit `23f804e0`, and [startup script](../../scripts/start-souqcraft.sh).

## Configuration flow

`make up` depends on `env` and `secrets`. If `.env` is absent, `env` copies the development example. Secret preparation creates external volumes, checks the Infisical login, and fetches existing core secrets. The startup script then reads resolved Compose JSON using `jq` and selects the appropriate startup profile.

`make development` and `make production` explicitly copy their corresponding templates onto `.env`, then call `make up`. They replace existing `.env` settings. Their aliases are `make dev` and `make prod`.

| Setting | Development template | Production template |
| --- | --- | --- |
| API environment | `Development` | `Production` |
| Public HTTP / HTTPS ports | `8081` / `8443` | `80` / `443` |
| Infisical environment | `dev` | `prod` |
| Stripe | Enabled, test keys required | Enabled, test keys required |
| API listener | `8080` inside the stack | `8080` inside the stack |
| SQL backup schedule | `0 4 * * *` | `0 4 * * *` |
| Backup retention / freshness | 7 days / 26 hours | 7 days / 26 hours |

The backup image sets `Africa/Casablanca`, so the configured daily cron job runs at 04:00 in that container's timezone. Backup status timestamps use UTC.

The production template mentions Azure and a Cloudflare Origin certificate. It is configuration intent; the repository review does not prove an actual cloud deployment. Angular is built with production optimization even when the API environment is Development; those are separate settings.

## Startup script decisions

1. Read `docker compose config --format json` without sourcing `.env` as shell code.
2. If the API is not Development, or Stripe is disabled, stop the optional listener and run ordinary Compose startup.
3. For Development with Stripe enabled, probe Stripe CLI authorization using `listen --print-secret` while capturing output.
4. On success, enable the `stripe-listener` profile.
5. On recognized authorization failures, offer the CLI login flow only in an interactive terminal.
6. If authorization cannot be obtained or another probe failure occurs, explain the condition and start the ordinary stack without automatic listening.

The script does not copy the listener's signing secret into Infisical. Correct webhook-secret configuration remains necessary. The listener is a local development aid; production needs its own reachable webhook endpoint/configuration.

## Command reference

| Command | Effect |
| --- | --- |
| `make` / `make up` | Prepare environment/secrets, then build and start through the startup script |
| `make dev` / `make prod` | Replace `.env` from the selected template, then start |
| `make api` / `make client` | Rebuild just that service with `--no-deps`; assumes other dependencies are ready |
| `make start` | Run `docker compose up -d` directly; it does not run the Make secret/profile preparation |
| `make ps` | Show all service containers, including exited jobs |
| `make secrets` | Ensure login/volumes and fetch core secrets |
| `make infisical-login` | Force interactive Infisical login |
| `make stripe-login` | Authorize Stripe CLI |
| `make stripe-listen` | Start the local forwarding service |
| `make stripe-webhook-secret` | Print the listener signing secret for configuration; treat its output as secret |
| `make backup` / `make backup-logs` | Run a SQL backup / inspect scheduler logs |
| `make restore` | Restore the latest SQL backup after stopping API/backup services |
| `make disaster-backup` / `make disaster-restore` | Create / recover from the external archive workflow |
| `make down` / `make clean` | Stop/remove Compose containers and networks, retaining volumes |
| `make fclean` | Remove Compose-managed volumes and local images; external volumes remain |
| `make re` | `fclean` followed by normal startup |
| `make prune` | Daemon-wide container/image/volume removal plus local `.env` removal; can affect other projects |

The cleanup targets are explained for completeness; they were not run during this documentation task. Recovery targets modify persistent data and belong in a controlled demonstration environment.

## File references

- [Development template](../../.env.development.example), [production template](../../.env.production.example).
- [Makefile](../../Makefile), [startup script](../../scripts/start-souqcraft.sh), [script guide](../../scripts/README.md).
- Exact file history: [Infrastructure catalog](13-files-infrastructure.md).
