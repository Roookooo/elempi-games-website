FROM caddy:2-alpine
COPY --chmod=644 Caddyfile /etc/caddy/Caddyfile
COPY --chmod=755 public/ /srv/
USER 1000:1000
