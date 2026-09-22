ARG DOTNET_VERSION=10.0

FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION}

ARG EF_VERSION=10.0.11

RUN dotnet tool install dotnet-ef \
    --tool-path /tools \
    --version ${EF_VERSION}

WORKDIR /src

COPY . .

RUN dotnet restore API/API.csproj

RUN dotnet build API/API.csproj \
    --configuration Release \
    --no-restore
