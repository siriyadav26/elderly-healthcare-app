const mongoose = require('mongoose');

const faceDescriptorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  descriptor: { type: [Number], required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('FaceDescriptor', faceDescriptorSchema);