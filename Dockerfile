# Build stage
FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage
FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY --from=build /app/dist ./dist
COPY --from=build /app/server.ts ./server.ts

# Install tsx to run server.ts in production if needed, 
# or we can use node if we compile it. 
# For simplicity in this environment, we'll use tsx to run the TS server.
RUN npm install -g tsx

EXPOSE 3000

CMD ["tsx", "server.ts"]
