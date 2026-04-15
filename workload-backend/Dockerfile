# ── Build Stage ─────────────────────────────────────
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B


# ── Runtime Stage ───────────────────────────────────
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# ✅ FIXED: proper shell syntax
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/target/workload-monitor-*.jar app.jar

USER appuser
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]