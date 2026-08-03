# building
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
ARG VITE_GA_MEASUREMENT_ID
ENV VITE_GA_MEASUREMENT_ID=$VITE_GA_MEASUREMENT_ID
ARG VITE_META_PIXEL_ID
ENV VITE_META_PIXEL_ID=$VITE_META_PIXEL_ID
RUN npm run build

# serve
FROM nginx:1.27-alpine AS runner

LABEL org.opencontainers.image.source="https://github.com/21-ci/website"
LABEL org.opencontainers.image.description="21 Cloud landing page"
LABEL org.opencontainers.image.licenses="21 Cloud"

# jq is needed by the entrypoint to parse redirect.json
RUN apk add --no-cache jq

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

# Default redirect rules (mount /etc/nginx/redirect.json at runtime to override)
COPY redirect.json /etc/nginx/redirect.json

COPY docker/entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Allow nginx user to write pid, cache, and the runtime-generated redirects file
RUN chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
    && touch /var/run/nginx.pid \
    && chown nginx:nginx /var/run/nginx.pid \
    && touch /etc/nginx/sites-redirects.conf \
    && chown nginx:nginx /etc/nginx/sites-redirects.conf \
    && chown nginx:nginx /etc/nginx/redirect.json

USER nginx
EXPOSE 8080
ENTRYPOINT ["/docker-entrypoint.sh"]
