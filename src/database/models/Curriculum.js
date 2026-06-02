const mongoose = require('mongoose');

const CurriculumSchema = new mongoose.Schema({
  day: { type: Number, required: true, unique: true },
  dsaTopic: { type: String },
  systemDesignTopic: { type: String },
  aiTopic: { type: String },
  lessonType: { 
    type: String, 
    enum: ['weekday', 'saturday', 'sunday'], 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Curriculum', CurriculumSchema);
