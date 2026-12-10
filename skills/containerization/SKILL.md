---
name: containerization
description: >-
  Containerization skill covering Docker and Docker Compose for application deployment, environment management, and service orchestration. Use when containerizing applications, creating Dockerfiles, managing multi-container services, or deploying with Docker Compose.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Containerization

## Purpose

Provides guidance for containerizing applications using Docker and Docker Compose. Covers Dockerfile creation, image management, multi-container service orchestration, and deployment strategies.

## When to Apply

- Containerizing applications for deployment
- Creating Dockerfiles for existing applications
- Managing multi-container services with Docker Compose
- Deploying applications using containers
- Isolating dependencies and environments

## Key Concepts

### Docker Basics
- **Images**: Read-only templates for containers
- **Containers**: Running instances of images with isolated filesystems
- **Dockerfile**: Instructions to build images
- **docker run**: Create and run containers
- **docker build**: Build images from Dockerfiles
- **docker compose**: Define and run multi-container applications

### Dockerfile Best Practices
- **Use official base images** when available
- **Minimize layers** by combining commands
- **Use .dockerignore** to exclude unnecessary files
- **Multi-stage builds** for smaller images
- **Pin versions** for dependencies (e.g., `node:18-alpine` instead of `node:alpine`)
- **Non-root user** for security
- **Environment variables** for configuration

### Docker Compose
- **docker-compose.yml**: Define multi-container applications
- **Services**: Individual containers in a Compose file
- **Volumes**: Persistent data storage
- **Networks**: Container-to-container communication
- **Secrets**: Manage sensitive data (in production)

### Security & Best Practices
- **Don't run containers as root** (use non-root users)
- **Scan images** for vulnerabilities (e.g., `docker scan`)
- **Keep images updated** regularly
- **Use least privilege** for container permissions
- **Use .env files** for configuration (not in Dockerfile)
- **Avoid storing secrets in images**

### Deployment Strategies
- **Single container**: Simple app deployment
- **Multi-container**: Complex applications (web, DB, cache)
- **Orchestration**: Docker Swarm, Kubernetes (beyond this skill)
- **CI/CD integration**: Build and push images in pipelines

## Common Commands

```bash
# Build image
docker build -t myapp:latest .

# Run container
docker run -d -p 3000:3000 --name myapp myapp:latest

# Build and run with Compose
docker-compose up -d

# Build with Compose
docker-compose build

# Scale services
docker-compose scale web=3

# View logs
docker-compose logs -f

# Exec into container
docker-compose exec web bash
```

## References

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
- [Best Docker Practices](https://dev.to/ryanheitz/best-docker-practices-4j6h)