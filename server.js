const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/wanderway", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log(err));

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

// Session setup
app.use(session({
    secret: "wanderway-secret",
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/wanderway" }),
    cookie: { maxAge: 1000 * 60 * 60 }
}));

// Middleware
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});


// Routes
app.use("/", require("./routes/main"));

// Route for admin
const adminRoutes = require("./routes/admin");
app.use("/admin", adminRoutes);

// Route for gallery
const galleryRoutes = require("./routes/gallery");
app.use("/gallery", galleryRoutes);



// Start server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`WanderWay running at http://localhost:${PORT}`);
});
