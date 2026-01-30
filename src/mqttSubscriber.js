const mqtt = require("mqtt");
const { Reading } = require("./models/Reading");

// Bonus: subscribe to iot/sensor/<deviceId>/temperature; payload: JSON or number string
function startMqttSubscriber({
  brokerUrl,
  username,
  password,
  topicPrefix = "iot/sensor",
  enabled = true
}) {
  if (!enabled) return null;
  if (!brokerUrl) return null;

  const client = mqtt.connect(brokerUrl, {
    username: username || undefined,
    password: password || undefined
  });

  client.on("connect", () => {
    client.subscribe(`${topicPrefix}/+/temperature`, { qos: 0 });
  });

  client.on("message", async (topic, payload) => {
    try {
      const parts = topic.split("/");
      const deviceId = parts.length >= 4 ? parts[2] : null;
      if (!deviceId) return;

      const text = payload.toString("utf8").trim();
      let temperature;
      let timestamp;

      if (text.startsWith("{")) {
        const parsed = JSON.parse(text);
        temperature = parsed.temperature;
        timestamp = parsed.timestamp;
      } else {
        temperature = Number(text);
      }

      if (typeof temperature !== "number" || !Number.isFinite(temperature)) return;
      if (timestamp === undefined || timestamp === null) timestamp = Date.now();
      if (typeof timestamp === "string") timestamp = Number(timestamp);
      if (typeof timestamp !== "number" || !Number.isFinite(timestamp)) timestamp = Date.now();

      await Reading.create({ deviceId, temperature, timestamp });
    } catch (err) {
      console.error("[mqtt]", err.message);
    }
  });

  client.on("error", (err) => console.error("[mqtt]", err.message));

  return client;
}

module.exports = { startMqttSubscriber };

