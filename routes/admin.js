const express = require("express");
const Hotel = require("../models/Hotel");

const router = express.Router();

/*
  HARD-CODED ADMIN (for local testing)
  Change these values if you want different credentials.
*/
const HARDCODED_ADMIN = {
  username: "SuperAdmin",
  email: "admin@gmail.com",
  password: "1234"   // <-- plain text for testing (replace if you want)
};

// Admin login page
router.get("/login", (req, res) => {
  res.render("adminLogin", { error: null, admin: req.session.admin });
});

// Handle admin login (hardcoded)
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email === HARDCODED_ADMIN.email && password === HARDCODED_ADMIN.password) {
    req.session.admin = {
      username: HARDCODED_ADMIN.username,
      email: HARDCODED_ADMIN.email
    };
    return res.redirect("/admin/dashboard");
  }

  return res.render("adminLogin", { error: "Invalid credentials", admin: null });
});


// Admin dashboard (requires admin session)
router.get("/dashboard", async (req, res) => {
  if (!req.session.admin) return res.redirect("/admin/login");

  try {
    const hotels = await Hotel.find().sort({ createdAt: -1 });
    res.render("adminDashboard", { admin: req.session.admin, hotels });
  } catch (err) {
    console.error(err);
    res.render("adminDashboard", { admin: req.session.admin, hotels: [] });
  }
});

// Admin logout
router.get("/logout", (req, res) => {
  req.session.admin = null;
  res.redirect("/admin/login");
});

// Admin adds hotels (protected)
router.post("/hotels", async (req, res) => {
  if (!req.session.admin) return res.redirect("/admin/login");

  const { name, location, price } = req.body;
  await Hotel.create({ name, location, price, addedBy: req.session.admin.username });

  res.redirect("/admin/dashboard");
});

// Admin deletes hotels (protected)
router.post("/hotels/delete/:id", async (req, res) => {
  if (!req.session.admin) return res.redirect("/admin/login");

  await Hotel.findByIdAndDelete(req.params.id);
  res.redirect("/admin/dashboard");
});

module.exports = router;
