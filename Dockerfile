FROM node:22-alpine AS build

RUN apk update && apk upgrade && \
    apk add --no-cache git

WORKDIR /home/node/app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

FROM node:22-alpine

LABEL org.opencontainers.image.source="https://github.com/webdevsuperfast/stremio-kitsu-anime"
LABEL org.opencontainers.image.description="Stremio Kitsu Anime addon"

RUN addgroup -S app && adduser -S app -G app

WORKDIR /home/node/app

COPY --from=build --chown=app:app /home/node/app ./

RUN mkdir -p diskcache && chown app:app diskcache

USER app

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:7000/manifest.json || exit 1

CMD [ "node", "index.js" ]
