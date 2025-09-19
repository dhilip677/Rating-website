const Rating = require("../models/Rating");

exports.addOrUpdateRating = async (req, res) => {
  try {
    const { storeId, score } = req.body;
    let rating = await Rating.findOne({ where: { userId: req.user.id, storeId } });
    if (rating) {
      rating.score = score;
      await rating.save();
    } else {
      rating = await Rating.create({ userId: req.user.id, storeId, score });
    }
    res.json(rating);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
