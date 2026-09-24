#!/bin/sh

set -eu

mkdir -p /usr/share/nginx/html
cp -a /assets/. /usr/share/nginx/html/
