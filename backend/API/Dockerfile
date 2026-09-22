ARG DOTNET_VERSION=10.0

# =========================
# Build stage
# =========================
FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build

WORKDIR /src

# Copy the whole backend workspace
COPY . .

# Restore dependencies
RUN dotnet restore API/API.csproj

# Publish the API
RUN dotnet publish API/API.csproj \
    --configuration Release \
    --output /app/publish


# =========================
# Runtime stage
# =========================
FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install --no-install-recommends --yes curl \
    && rm -rf /var/lib/apt/lists/*

ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_HTTP_PORTS=8080

# Copy only the published application
COPY --from=build /app/publish ./

EXPOSE 8080

USER $APP_UID

ENTRYPOINT ["dotnet", "API.dll"]
