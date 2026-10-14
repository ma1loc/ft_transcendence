# syntax=docker/dockerfile:1

ARG NGINX_VERSION=1.29-alpine

FROM nginx:${NGINX_VERSION}

RUN apk add --no-cache curl

COPY nginx.conf /etc/nginx/nginx.conf.template
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

EXPOSE 80 443

ENTRYPOINT ["/docker-entrypoint.sh"]
