# syntax=docker/dockerfile:1

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

FROM alpine:3.22 AS assets

COPY --from=build /app/dist/transcendence-client/browser /assets
COPY asset-entrypoint.sh /asset-entrypoint.sh
RUN chmod +x /asset-entrypoint.sh

ENTRYPOINT ["/asset-entrypoint.sh"]
