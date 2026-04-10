# ---------- STAGE 1: Build Angular ----------
FROM node:22-alpine AS build

WORKDIR /usr/local/app

COPY package*.json ./

RUN npm install --no-audit --no-fund

COPY . .

RUN npm run build

# ---------- STAGE 2: Serve Angular with Nginx ----------
FROM nginx:alpine

WORKDIR /usr/share/nginx/html

RUN rm -rf ./*

COPY --from=build /usr/local/app/dist/audit-management/browser ./ 

COPY src/assets/runtime-env.* ./assets/

COPY ./nginxConfigFile/default /etc/nginx/conf.d/default.conf
COPY ./nginxConfigFile/nginx /etc/nginx/nginx.conf

COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/docker-entrypoint.sh"]

CMD ["nginx", "-g", "daemon off;"]
