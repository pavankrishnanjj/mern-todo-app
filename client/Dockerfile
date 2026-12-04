# syntax=docker/dockerfile:1

# Dockerfile for the React (Vite) frontend of the MERN todo app.
# Stage 1 builds the app with Node, stage 2 serves the built files with Nginx.
# Nginx also forwards /api requests to the backend container (see nginx.conf).

ARG NODE_VERSION=24.15.0

################################################################################
# Stage 1: build the React app
FROM node:${NODE_VERSION}-alpine AS build

WORKDIR /usr/src/app

# Install all dependencies (Vite is a devDependency, so we need them all to build).
# The cache mount keeps npm's download cache between builds, so rebuilds are faster.
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

# Copy the rest of the source code and build it.
# This creates the static site in /usr/src/app/dist
COPY . .
RUN npm run build

################################################################################
# Stage 2: serve the built files with Nginx
FROM nginx:alpine AS final

# Our Nginx config: serves the React app and forwards /api to the backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy only the built files from stage 1 (no Node, no node_modules)
COPY --from=build /usr/src/app/dist /usr/share/nginx/html

# Nginx listens on port 80 inside the container
EXPOSE 80

# Start Nginx in the foreground so the container keeps running
CMD ["nginx", "-g", "daemon off;"]
