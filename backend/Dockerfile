# Production Dockerfile for newaML AutoML backend

FROM python:3.11-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    APP_HOME=/app

WORKDIR $APP_HOME

# Install dependencies
COPY requirements.txt ./
RUN pip install --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application
COPY ./app ./app
COPY .env.example ./.env
COPY config.yaml ./config.yaml

# Create storage directories (will be mounted in deployments)
RUN mkdir -p /app/uploads /app/models

# Expose backend port (8051)
EXPOSE 8051

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8051", "--workers", "1"]
# Note: For production deployments, consider using a process manager like Gunicorn