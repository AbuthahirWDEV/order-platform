# syntax=docker/dockerfile:1

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- runtime ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

# Rendered with envsubst at container start; the official image does this for /etc/nginx/templates
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Backend targets used by the nginx reverse proxy (replaces the Vite dev proxy)
ENV ORDERS_SERVICE_URL=http://orders-service:5001 \
    USERS_SERVICE_URL=http://users-service:8081 \
    NOTIFICATIONS_SERVICE_URL=http://notifications-service:8003 \
    NGINX_ENVSUBST_FILTER=_SERVICE_URL

EXPOSE 8080
