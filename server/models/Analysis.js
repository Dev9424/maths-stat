// server/models/Analysis.js
const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name for this analysis'],
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['distribution', 'hypothesis', 'regression', 'data'],
  },
  parameters: {
    type: mongoose.Schema.Types.Mixed, // Allows for flexible parameter objects
    required: true,
  },
  results: {
    type: mongoose.Schema.Types.Mixed, // Flexible results object
  },
  // We'll add a user reference later when we implement authentication
  // user: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: 'User',
  //   required: true,
  // },
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Analysis', analysisSchema);