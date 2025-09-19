const Store = require("../models/Store");
const Rating = require("../models/Rating");
const User = require("../models/User");
const { Sequelize } = require("sequelize");

exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const store = await Store.create({ name, email, address, ownerId });
    res.json(store);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.listStores = async (req, res) => {
  const stores = await Store.findAll({
    include: [
      { model: Rating, attributes: [] }
    ],
    attributes: {
      include: [[Sequelize.fn("AVG", Sequelize.col("Ratings.score")), "averageRating"]]
    },
    group: ["Store.id"]
  });
  res.json(stores);
};
