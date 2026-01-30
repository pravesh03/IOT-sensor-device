# IoT Sensor Service

Backend service that ingests IoT sensor temperature readings, persists them to MongoDB Atlas (Mongoose), and exposes an API to get the latest reading per device.

## Requirements

- Node.js 18+ (or 20 LTS)
- MongoDB Atlas free-tier

## Setup

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment**

```bash
cp .env.example .env
```

Set in `.env`:

- `MONGODB_URI` – MongoDB Atlas connection string (required)

3. **Run**

```bash
npm run dev
```

Server runs at `http://localhost:3000` (or `PORT` from `.env`).

---

## API

### POST `/api/sensor/ingest`

Accepts a reading. **Required:** `deviceId` (string), `temperature` (number). **Optional:** `timestamp` (epoch ms); if omitted, server uses current time.

**curl**

```bash
curl -X POST http://localhost:3000/api/sensor/ingest \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"sensor-01","temperature":32.1,"timestamp":1705312440000}'
```

Without timestamp:

```bash
curl -X POST http://localhost:3000/api/sensor/ingest \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"sensor-01","temperature":31.7}'
```

### GET `/api/sensor/:deviceId/latest`

Returns the latest reading for the given `deviceId`.

**curl**

```bash
curl http://localhost:3000/api/sensor/sensor-01/latest
```

---

## Postman

| Method | URL | Body |
|--------|-----|------|
| POST | `http://localhost:3000/api/sensor/ingest` | `{"deviceId":"sensor-01","temperature":32.1,"timestamp":1705312440000}` (or omit `timestamp`) |
| GET | `http://localhost:3000/api/sensor/sensor-01/latest` | — |

Use header `Content-Type: application/json` for POST.

---

## Database (MongoDB Atlas + Mongoose)

- **Schema:** `deviceId` (string), `temperature` (number), `timestamp` (epoch ms), `createdAt` (ISO date, default now).
- Collection created by Mongoose from the `Reading` model.

---

## Bonus: MQTT subscriber

Subscribes to `iot/sensor/<deviceId>/temperature` and inserts messages into the same MongoDB collection.

**Env (optional):** `MQTT_BROKER_URL`, `MQTT_ENABLED`, `MQTT_TOPIC_PREFIX` (default `iot/sensor`).

**Example publish (e.g. Mosquitto):**

```bash
mosquitto_pub -h localhost -t "iot/sensor/sensor-01/temperature" -m '{"temperature":33.2}'
```

Payload: JSON `{"temperature": number, "timestamp": epochMs}` or plain number string.
