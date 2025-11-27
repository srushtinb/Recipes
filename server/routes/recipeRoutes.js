const express = require("express");
const router = express.Router();
const Recipe = require("../models/Recipe");
const mongoose = require("mongoose");

router.get("/recipes", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    const total = await Recipe.countDocuments();
    const recipes = await Recipe.find()
      .sort({ rating: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      data: recipes,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/recipes/search", async (req, res) => {
  try {
    let query = {};

    if (req.query._id) {
      if (!mongoose.Types.ObjectId.isValid(req.query._id)) {
        return res.json({ data: [] });
      }
      query._id = req.query._id;
    }

    if (req.query.title) {
      query.title = { $regex: req.query.title, $options: "i" };
    }

    if (req.query.cuisine) {
      query.cuisine = req.query.cuisine;
    }

    if (req.query.calories) {
      const match = req.query.calories.match(/^([<>=]+)(\d+)/);
      if (match) {
        const op = match[1];
        const val = parseInt(match[2]);
        const target = `${val} kcal`;
        if (op === "<=") query["nutrients.calories"] = { $lte: target };
        if (op === ">=") query["nutrients.calories"] = { $gte: target };
        if (op === "=") query["nutrients.calories"] = target;
      }
    }

    if (req.query.total_time) {
      const match = req.query.total_time.match(/^([<>=]+)(\d+)/);
      if (match) {
        const op =
          match[1] === "=" ? "$eq" : "$" + (match[1] === "<=" ? "lte" : "gte");
        query.total_time = { [op]: parseInt(match[2]) };
      }
    }

    if (req.query.rating) {
      const match = req.query.rating.match(/^([<>=]+)([\d.]+)/);
      if (match) {
        const op =
          match[1] === "=" ? "$eq" : "$" + (match[1] === "<=" ? "lte" : "gte");
        query.rating = { [op]: parseFloat(match[2]) };
      }
    }

    const recipes = await Recipe.find(query)
      .sort({ rating: -1, _id: 1 })
      .lean();

    res.json({ data: recipes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
