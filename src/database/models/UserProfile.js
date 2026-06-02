const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema({
  experience: { type: Number, required: true },
  role: { type: String, required: true },
  targetCompanies: [{ type: String }],
  weakTopics: [{ type: String }],
  strongTopics: [{ type: String }],
  dailyReadingTime: { type: Number, default: 20 }, // in minutes
  telegramId: { type: String, unique: true, required: true }
}, { timestamps: true });

module.exports = mongoose.model('UserProfile', UserProfileSchema);
