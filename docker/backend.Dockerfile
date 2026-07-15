FROM node:20-alpine

WORKDIR /app

# Copy package configurations
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies and generate Prisma Client
RUN npm install
RUN npx prisma generate

# Copy source code files
COPY . .

# Expose API port
EXPOSE 5000

# Start Express server
CMD ["node", "server.js"]
