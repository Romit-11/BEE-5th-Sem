const express = require("express");
const multer = require("multer");
const path = require("path");
const Gallery = require("../models/Gallery");

const router = express.Router();

// Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Show gallery page
router.get("/", async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 });
    res.render("gallery", { user: req.session.user, images });
  } catch (err) {
    console.error(err);
    res.render("gallery", { user: req.session.user, images: [] });
  }
});

// Upload image
router.post("/upload", upload.single("image"), async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  try {
    await Gallery.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      uploadedBy: req.session.user.username,
    });
    res.redirect("/gallery");
  } catch (err) {
    console.error(err);
    res.redirect("/gallery");
  }
});

// Delete image
router.post("/delete/:id", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  try {
    const img = await Gallery.findById(req.params.id);
    if (img.uploadedBy === req.session.user.username) {
      await Gallery.findByIdAndDelete(req.params.id);
    }
    res.redirect("/gallery");
  } catch (err) {
    console.error(err);
    res.redirect("/gallery");
  }
});

module.exports = router;
