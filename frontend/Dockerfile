FROM node:20-alpine AS build
WORKDIR /src

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

# VITE_API_URL được bake vào bundle lúc build (Vite chỉ đọc env ở build-time).
ARG VITE_API_URL=http://localhost:5000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /src/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
