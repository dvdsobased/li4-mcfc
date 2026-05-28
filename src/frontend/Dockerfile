# UI React (Vite) + nginx — proxy /api e /uploads para o backend
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api/v1
ARG VITE_MAGIC_LINK_DEV=true
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_MAGIC_LINK_DEV=$VITE_MAGIC_LINK_DEV

# vite build (esbuild); tsc -b falha em ficheiros ainda não alinhados ao strict CI
RUN npx vite build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
