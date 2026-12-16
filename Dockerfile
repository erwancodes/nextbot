FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# Comme sur Render : si un test échoue, l'image n'est pas construite.
RUN npm test
EXPOSE 3000
CMD ["node", "server.js"]
