const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String },
  uploadedBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Gallery", gallerySchema);
