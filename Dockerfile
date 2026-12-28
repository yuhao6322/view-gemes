FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY scripts ./scripts
COPY public ./public

RUN mkdir -p /app/data

ENV HOST=0.0.0.0
ENV SCREEN_PORT=3000
ENV REMOTE_PORT=3001
ENV USERS_FILE=/app/data/users.json

EXPOSE 3000 3001

CMD ["node", "server.js"]
