ARG DOTNET_VERSION=10.0

# Build stage
FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build

WORKDIR /src

# Copy the whole backend workspace
COPY . .

# Restore dependencies
RUN dotnet restore API/API.csproj

# Build once for both migration and application images
RUN dotnet build API/API.csproj \
    --configuration Release \
    --no-restore

# One-shot EF migration target
FROM build AS efupdate

ARG EF_VERSION=10.0.11

RUN dotnet tool install dotnet-ef \
    --tool-path /tools \
    --version ${EF_VERSION}

# Publish target
FROM build AS publish

RUN dotnet publish API/API.csproj \
    --configuration Release \
    --no-build \
    --output /app/publish


# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install --no-install-recommends --yes curl \
    && rm -rf /var/lib/apt/lists/*

ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_HTTP_PORTS=8080

# Copy only the published application
COPY --from=publish /app/publish ./

RUN mkdir -p /app/uploads && chown "$APP_UID" /app/uploads

EXPOSE 8080

RUN mkdir -p /home/app/.aspnet/DataProtection-Keys \
    && chown "$APP_UID" /home/app/.aspnet/DataProtection-Keys \
    && chmod 700 /home/app/.aspnet/DataProtection-Keys

USER $APP_UID

ENTRYPOINT ["dotnet", "API.dll"]
