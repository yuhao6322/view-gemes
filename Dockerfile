FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY packages ./packages

RUN mkdir -p /app/data

ENV HOST=0.0.0.0
ENV SCREEN_PORT=3000
ENV REMOTE_PORT=3001
ENV USERS_FILE=/app/data/users.json

EXPOSE 3000 3001

CMD ["node", "packages/server/index.js"]
