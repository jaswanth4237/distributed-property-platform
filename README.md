# Distributed Property Listing Platform

A resilient, multi-region property listing backend simulating US and EU deployments. This project demonstrates high availability, asynchronous data replication, and distributed data consistency patterns.

## Architecture Highlights

- **Multi-Region Deployment**: Simulated regional instances (US and EU) with independent PostgreSQL databases.
- **Global Routing & Failover**: NGINX acts as a reverse proxy, routing traffic based on path (`/us/*` or `/eu/*`) and automatically failing over to the healthy region if one backend goes down.
- **Asynchronous Replication**: Apache Kafka synchronizes property updates between regions, ensuring eventual consistency without performance penalties on write operations.
- **Data Consistency**: Implements **Optimistic Locking** to prevent lost updates and **Idempotency** using unique request IDs to handle network retries safely.

## Tech Stack

- **Backend**: Node.js, Express
- **Databases**: PostgreSQL (14)
- **Messaging**: Apache Kafka (Confluent Platform)
- **Edge Layer**: NGINX
- **Containerization**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Docker and Docker Compose
- `curl` (for testing)
- `bash` (for running demonstration scripts)

### Installation

1. Clone the repository.
2. Start the infrastructure:
   ```bash
   docker-compose up -d --build
   ```
3. Wait for all services to become healthy (approx. 1-2 minutes).

## API Endpoints

### Property Updates
`PUT /:region/properties/:id`

**Request Headers:**
- `X-Request-ID`: UUID (Required for idempotency)

**Request Body:**
```json
{
  "price": 500000.00,
  "version": 1
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "price": 500000.00,
  "version": 2,
  "updated_at": "..."
}
```

### Health Check
`GET /:region/health`

### Replication Lag
`GET /:region/replication-lag`

Returns the time difference between the last consumed update and now.

## Conflict Resolution & Optimistic Locking

This system uses version-based optimistic locking. If a client attempts to update a record with an outdated version number, the API returns a `409 Conflict`.

**Resolution Strategy:**
When a `409` occurs, the client should:
1. Re-fetch the latest data for the property.
2. Review the changes.
3. Retry the update with the new version number and updated data.

## Testing

### 1. Concurrency & Idempotency Tests
Run the automated Node.js tests:
```bash
cd tests
npm install
npm test
```

### 2. Failover Demonstration
Run the provided shell script to see NGINX failover in action:
```bash
bash tests/demonstrate_failover.sh
```

## Monitoring
- **NGINX Logs**: View `docker logs nginx_proxy` to see `upstream_response_time`.
- **Kafka Messages**: Use a Kafka consumer tool to inspect the `property-updates` topic.
