const mongoose = require("mongoose");

const ReadingSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true, trim: true },
    temperature: { type: Number, required: true },
    timestamp: { type: Number, required: true, index: true } // epoch ms; defaulted at ingest if omitted
  },
  { timestamps: true }
);

ReadingSchema.index({ deviceId: 1, timestamp: -1, createdAt: -1 });

const Reading = mongoose.model("Reading", ReadingSchema);

module.exports = { Reading };

