# Dockerfile чисто для меня, учусь писать CI/CD и докерфайлы

FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

COPY --chown=node:node . .

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "const http = require('node:http'); const req = http.get({host: '127.0.0.1', port: process.env.PORT || 3000, path: '/health'}, res => { res.resume(); process.exit(res.statusCode === 200 ? 0 : 1); }); req.setTimeout(2000, () => req.destroy()); req.on('error', () => process.exit(1));"

CMD ["node", "server.js"]
