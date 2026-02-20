#!/bin/bash
echo "Starting Failover Demonstration"

# Ensure services are up
echo "Checking service health..."
# (Assuming docker-compose is running, if not, maybe start it? No, instructions say run docker-compose up first)
# But I can try to ensure they are healthy.
# For demonstration, I'll assume they are running.

echo "1. Testing Normal Operation (US Endpoint)"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/us/health)
if [ "$RESPONSE" == "200" ]; then
  echo "SUCCESS: US Backend is healthy."
else
  echo "FAILURE: US Backend is not responding properly (Code: $RESPONSE)."
  exit 1
fi

echo "2. Stopping US Backend to simulate failure..."
docker stop backend-us
sleep 5 # Give NGINX time to detect or just for safety

echo "3. Testing Failover (US Endpoint should still work via EU Backend)"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/us/health)
if [ "$RESPONSE" == "200" ]; then
  echo "SUCCESS: US Endpoint is still accessible (Failover worked)."
else
  echo "FAILURE: US Endpoint is unreachable (Failover failed, Code: $RESPONSE)."
  # Restart it anyway
  docker start backend-us
  exit 1
fi

echo "4. Restoring US Backend..."
docker start backend-us
echo "Waiting for US Backend to recover..."
sleep 10 # Wait for healthcheck

echo "Failover Demonstration Completed."
