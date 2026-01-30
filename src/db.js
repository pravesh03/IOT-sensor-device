const mongoose = require("mongoose");

async function connectToMongo(mongoUri) {
  if (!mongoUri || !mongoUri.trim()) {
    throw new Error("MONGODB_URI is required (MongoDB Atlas connection string)");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });

  return mongoose.connection;
}

module.exports = { connectToMongo };
