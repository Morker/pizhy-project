FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY src ./src
RUN mkdir -p /data/photos && chown -R node:node /data
USER node
# stays well inside the container's memory limit
ENV NODE_ENV=production HOST=0.0.0.0 PORT=5190 PHOTO_DIR=/data/photos NODE_OPTIONS=--max-old-space-size=64
EXPOSE 5190
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO /dev/null http://127.0.0.1:5190/api/config
CMD ["node", "src/main.js"]
