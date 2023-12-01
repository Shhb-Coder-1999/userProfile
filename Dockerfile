# Use the official Node.js image as a base image
FROM node:latest

# Set the working directory in the container
WORKDIR /app

# Copy package.json and yarn.lock to the container
COPY package.json yarn.lock ./

# Install project dependencies
RUN yarn

# Copy the entire project to the container
COPY . .

# Expose the port your app runs on
EXPOSE 3000

# Specify the command to run on container start
CMD ["yarn", "start:dev"]
