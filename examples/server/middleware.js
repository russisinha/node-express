const express = require("express");
const app = express();

const middleware = (req, res, next) => {
  console.log("Middleware executed");
  next(); // Pass control to the next middleware
};

const profileMiddleware = (req, res, next) => {
  console.log("Profile middleware executed");
  next(); // Pass control to the route handler
};

app.use(middleware);
app.use('/profile', profileMiddleware);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.get("/profile", (req, res) => {
  res.send("Profile page!");
});

app.listen(3000, () => console.log("Server running on port 3000"));