const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Blog = require("../models/Blog");
const Hotel = require("../models/Hotel");

const router = express.Router();

// Utility Middleware
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

// Public Pages
router.get("/", (req, res) => res.render("home", { user: req.session.user }));

// Auth Pages
router.get("/login", (req, res) => res.render("login", { error: null, user: req.session.user }));
router.get("/register", (req, res) => res.render("register", { error: null, user: req.session.user }));

// Register User
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("register", { error: "Email already registered", user: null });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword });
    await user.save();

    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Something went wrong", user: null });
  }
});

// Login User
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", { error: "Invalid email or password", user: null });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid email or password", user: null });
    }

    req.session.user = user;
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Something went wrong", user: null });
  }
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// Blog Routes
router.get("/blog", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.render("blog", { blogs, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.render("blog", { blogs: [], user: req.session.user });
  }
});

// POST add blog
router.post("/blog", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const { title, content } = req.body;

  await Blog.create({
    title,
    content,
    author: req.session.user.username,
    authorId: req.session.user._id
  });

  res.redirect("/blog");
});

// GET edit blog page
router.get("/blog/edit/:id", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.redirect("/blog");

  // Only author can edit
  if (blog.authorId.toString() !== req.session.user._id.toString()) {
    return res.redirect("/blog");
  }

  res.render("editBlog", { blog, user: req.session.user });
});

// POST update blog
router.post("/blog/edit/:id", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const { title, content } = req.body;
  const blog = await Blog.findById(req.params.id);

  if (!blog) return res.redirect("/blog");

  // Only author can update
  if (blog.authorId.toString() !== req.session.user._id.toString()) {
    return res.redirect("/blog");
  }

  blog.title = title;
  blog.content = content;
  await blog.save();

  res.redirect("/blog");
});

// POST delete blog
router.post("/blog/delete/:id", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const blog = await Blog.findById(req.params.id);

  if (!blog) return res.redirect("/blog");

  // Only author can delete
  if (blog.authorId.toString() !== req.session.user._id.toString()) {
    return res.redirect("/blog");
  }

  await Blog.findByIdAndDelete(req.params.id);
  res.redirect("/blog");
});

// Hotel Routes

// Show Hotels (Users can only view)
router.get("/hotels", async (req, res) => {
  try {
    const hotels = await Hotel.find().sort({ createdAt: -1 });
    res.render("hotels", {
      hotels,
      user: req.session.user || null
    });
  } catch (err) {
    console.error(err);
    res.render("hotels", { hotels: [], user: req.session.user || null });
  }
});


module.exports = router;
