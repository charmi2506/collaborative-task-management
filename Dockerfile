FROM node:20-alpine

ENV NODE_ENV=production
WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src
RUN mkdir -p /usr/src/app/uploads && chown -R node:node /usr/src/app
USER node

EXPOSE 8000
CMD ["npm", "start"]
