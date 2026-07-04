# ---- Stage 1: Build ----
FROM gradle:8.5-jdk17 AS builder

WORKDIR /app

# Copy only Gradle config first for better layer caching
COPY backend/build.gradle ./backend/
COPY settings.gradle ./
COPY gradle.properties ./

# Copy source code
COPY backend/src ./backend/src

# Build the fat JAR (skip tests for faster builds)
RUN gradle :backend:bootJar --no-daemon -x test

# ---- Stage 2: Runtime ----
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Create a non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Create uploads directory
RUN mkdir -p /app/uploads && chown -R appuser:appgroup /app/uploads

# Copy the built JAR from the builder stage
COPY --from=builder /app/backend/build/libs/*.jar app.jar

# Switch to non-root user
USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
