require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");
const User = require("./models/User");
const Store = require("./models/Store");
const Rating = require("./models/Rating");

const routes = require("./routes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", routes);

sequelize.sync({ alter: true }).then(() => {
  console.log("Database connected & synced");
  app.listen(5000, () => console.log("Server running on port 5000"));
});
