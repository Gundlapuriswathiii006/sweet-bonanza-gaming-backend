# Use Node.js version 18
FROM node:18

# Set the working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of your code
COPY . .

# Expose the port your server uses
EXPOSE 3000

# Start the application
CMD ["npm", "run", "dev"]