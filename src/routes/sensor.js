const express = require("express");
const { Reading } = require("../models/Reading");

const router = express.Router();

function isFiniteNumber(n) {
  return typeof n === "number" && Number.isFinite(n);
}

// POST /api/sensor/ingest — validate deviceId, temperature; default timestamp to now
router.post("/ingest", async (req, res, next) => {
  try {
    const { deviceId, temperature, timestamp } = req.body ?? {};

    if (!deviceId || typeof deviceId !== "string" || !deviceId.trim()) {
      return res.status(400).json({ error: "deviceId is required (string)" });
    }
    if (!isFiniteNumber(temperature)) {
      return res.status(400).json({ error: "temperature is required (number)" });
    }

    const ts =
      timestamp === undefined || timestamp === null
        ? Date.now()
        : typeof timestamp === "string"
          ? Number(timestamp)
          : timestamp;

    if (!isFiniteNumber(ts)) {
      return res.status(400).json({ error: "timestamp must be a number (epoch ms) if provided" });
    }

    const doc = await Reading.create({
      deviceId: deviceId.trim(),
      temperature,
      timestamp: ts
    });

    return res.status(201).json(doc);
  } catch (err) {
    return next(err);
  }
});

// GET /api/sensor/:deviceId/latest — return latest reading for device
router.get("/:deviceId/latest", async (req, res, next) => {
  try {
    const { deviceId } = req.params;
    if (!deviceId || typeof deviceId !== "string" || !deviceId.trim()) {
      return res.status(400).json({ error: "deviceId is required" });
    }

    const latest = await Reading.findOne({ deviceId: deviceId.trim() })
      .sort({ timestamp: -1, createdAt: -1 })
      .lean();

    if (!latest) {
      return res.status(404).json({ error: "No readings found for deviceId" });
    }

    return res.json(latest);
  } catch (err) {
    return next(err);
  }
});

module.exports = { sensorRouter: router };
