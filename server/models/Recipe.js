const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
  cuisine: String,
  title: String,
  rating: { type: Number, default: null },
  prep_time: { type: Number, default: null },
  cook_time: { type: Number, default: null },
  total_time: { type: Number, default: null },
  description: String,
  nutirents: mongoose.Schema.Types.Mixed,
  serves: String,
});
module.exports = mongoose.model("Recipe", recipeSchema);
