FROM node:20-alpine

WORKDIR /app

# Dependências
COPY package*.json ./
RUN npm ci

# Código e build
COPY . .
RUN npm run build

# Só deps de produção no runtime
RUN npm prune --omit=dev

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main"]
