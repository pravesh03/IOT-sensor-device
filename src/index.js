require("dotenv").config();

const express = require("express");
const { connectToMongo } = require("./db");
const { sensorRouter } = require("./routes/sensor");
const { startMqttSubscriber } = require("./mqttSubscriber");

async function main() {
  const app = express();
  app.use(express.json());

  app.use("/api/sensor", sensorRouter);

  app.use((_req, res) => res.status(404).json({ error: "Not Found" }));
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  });

  const port = Number(process.env.PORT || 3000);

  await connectToMongo(process.env.MONGODB_URI);

  startMqttSubscriber({
    brokerUrl: process.env.MQTT_BROKER_URL,
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    topicPrefix: process.env.MQTT_TOPIC_PREFIX || "iot/sensor",
    enabled: (process.env.MQTT_ENABLED || "true").toLowerCase() !== "false"
  });

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
