# syntax=docker/dockerfile:1

FROM node:20-alpine

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy the rest of your source code
COPY . .

# Expose the port your app listens on
EXPOSE 4008

# Start the app (adjust if your entry file is different)
CMD ["node", "src/server.js"]
