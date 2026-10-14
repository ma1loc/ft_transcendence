# Technology Stack Versions

Last verified: 2026-10-02

## How to Read the Version Columns

- **Declared version** is the version or allowed range written in a project
  file such as `package.json`, a `.csproj`, or a Dockerfile.
- **Resolved/current version** is the exact version selected by a lockfile or
  currently represented by a release line. This is the version the project
  actually uses when the dependency is locked.
- **Current stable version** is the newest non-preview release in the same
  major or product line that this project currently uses. It does not jump to a
  newer major version.

For npm ranges, `^22.1.0` permits compatible updates within major version 22,
while `~6.0.2` permits patch updates within version 6.0. Docker tags such as
`22-alpine`, `10.0`, and `latest` are not lockfiles: the image behind the tag
can change the next time it is pulled.

## Frontend

| Technology | Declared version | Resolved/project version | Current stable version on the same line |
| --- | --- | --- | --- |
| Node.js | `22` (`node:22-alpine`) | Floating Node 22 image | `22.23.3` LTS |
| Angular Core | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Common | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Compiler | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Forms | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Platform Browser | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Router | `^22.1.0` | `22.2.0` | `22.2.0` |
| Angular Build | `^22.1.8` | `22.2.0` | `22.2.0` |
| Angular CLI | `^22.1.8` | `22.2.0` | `22.2.0` |
| Angular Compiler CLI | `^22.1.0` | `22.2.0` | `22.2.0` |
| TypeScript | `~6.0.2` | `6.0.3` | `6.0.3` |
| RxJS | `~7.8.0` | `7.8.2` | `7.8.2` |
| Prettier | `^3.8.1` | `3.9.9` | `3.9.9` |
| npm | `11.17.0` in `packageManager` | Not enforced by the Dockerfile; current Node 22 bundles npm `10.9.9` | `11.20.0` |
| npm lockfile format | `3` | `3` | Not applicable |
| Alpine asset image | `alpine:3.22` | Floating Alpine 3.22 image | `3.22.6` |

The exact versions of all transitive frontend dependencies are recorded in
`client/package-lock.json` and installed with `npm ci` during the Docker build.
Angular 22.2 currently uses the TypeScript 6.0 release line, and the resolved
TypeScript `6.0.3` is already current for that line.

## Backend

| Technology or package | Declared/resolved version | Current stable version on the same line |
| --- | --- | --- |
| .NET target framework | `net10.0` | `.NET 10`; runtime `10.0.12`, SDK `10.0.401` |
| .NET SDK build image | `mcr.microsoft.com/dotnet/sdk:10.0` (floating patch) | SDK `10.0.401` |
| ASP.NET Core runtime image | `mcr.microsoft.com/dotnet/aspnet:10.0` (floating patch) | Runtime `10.0.12` |
| EF migration SDK image | `mcr.microsoft.com/dotnet/sdk:10.0` (floating patch) | SDK `10.0.401` |
| Entity Framework CLI (`dotnet-ef`) | `10.0.11` | `10.0.12` |
| Microsoft.AspNetCore.OpenApi | `10.0.11` | `10.0.12` |
| Microsoft.EntityFrameworkCore.Design | `10.0.11` | `10.0.12` |
| Microsoft.EntityFrameworkCore.SqlServer | `10.0.11` | `10.0.12` |
| Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore | `10.0.11` | `10.0.12` |
| StackExchange.Redis client | `2.8.31` | `2.13.17` |

The `.NET 10.0` SDK and runtime image tags float to newer .NET 10 patches. The
NuGet and EF CLI dependencies are exact versions and will remain at `10.0.11`
until the project files are updated.

## Data and Infrastructure

| Technology | Declared image/version | Resolved/project version | Current stable version |
| --- | --- | --- | --- |
| Microsoft SQL Server | `mcr.microsoft.com/mssql/server:2025-CU9-ubuntu-24.04` | SQL Server 2025 CU9, `17.0.5005.3` | SQL Server 2025 CU9, `17.0.5005.3` |
| Redis server | `redis:8-alpine` | Floating Redis 8 image | `8.10.2` |
| nginx | `nginx:1.29-alpine` | Floating 1.29 image; latest 1.29 patch is `1.29.8` | Official stable branch: `1.30.5` |
| Alpine Linux | Explicit asset image `3.22`; also used indirectly by `-alpine` tags | Floating 3.22 image | `3.22.6` on the configured 3.22 line |
| Docker network | Compose bridge network | Not versioned | Not applicable |
| Docker Compose specification | Versionless current Compose format | Determined by installed Compose | Not applicable |

Development certificate generation uses the host OpenSSL executable; no mkcert
installation or sudo trust-store step is required.

## Local Development Tools

These installed versions describe the machine on which this document was
generated. They are not pinned by the repository.

| Tool | Current installed version |
| --- | --- |
| Docker Engine | `26.1.5+dfsg1` |
| Docker Compose | `v5.3.1` |
| .NET SDK | `10.0.400` |
| Git | `2.47.3` |
| Node.js / npm on host | Not installed; frontend builds use Docker |

## Compatibility and Upgrade Notes

- "Current stable" in this document stays on the project's configured major or
  product line. It does not suggest unrelated major-version upgrades.
- The Angular packages are already resolved to the current stable Angular 22.2.0
  release on the configured Angular 22 line.
- The .NET packages are one patch behind the current stable .NET 10 servicing
  release.
- `package-lock.json` fixes the frontend dependency graph even though
  `package.json` uses compatible-version ranges.
- The SQL Server image is pinned to the current stable SQL Server 2025 CU9
  Ubuntu 24.04 image.
- Tags such as `8-alpine`, `1.29-alpine`, `22-alpine`, and `10.0` can change
  without a repository commit.
- For fully reproducible container builds, use exact patch tags or image
  digests and update them deliberately.

## Official Verification Sources

- [Node.js release index](https://nodejs.org/dist/index.json)
- [npm registry](https://registry.npmjs.org/)
- [NuGet flat-container API](https://api.nuget.org/v3-flatcontainer/)
- [.NET 10 release metadata](https://dotnetcli.blob.core.windows.net/dotnet/release-metadata/10.0/releases.json)
- [SQL Server latest updates](https://learn.microsoft.com/en-us/troubleshoot/sql/releases/download-and-install-latest-updates)
- [Redis releases](https://download.redis.io/releases/)
- [nginx downloads](https://nginx.org/en/download.html)
- [Alpine Linux releases](https://alpinelinux.org/releases/)
- [mkcert releases](https://github.com/FiloSottile/mkcert/releases)
