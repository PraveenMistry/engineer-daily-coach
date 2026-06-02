const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserProfile', required: true },
  currentDay: { type: Number, default: 1 },
  lastLessonSent: { type: Date },
  completedLessons: [{ type: Number }]
}, { timestamps: true });

module.exports = mongoose.model('Progress', ProgressSchema);
