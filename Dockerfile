FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy application files
COPY server.js .
COPY database.js .

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
