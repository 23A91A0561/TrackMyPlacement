const mongoose = require('mongoose')

const registrationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Claimed', 'Verified'],
    default: 'Pending',
  },
  lastReminder: {
    type: Date,
    default: null,
  },
  registeredAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true })

// Ensure one registration per student per opportunity
registrationSchema.index({ studentId: 1, opportunityId: 1 }, { unique: true })

module.exports = mongoose.model('Registration', registrationSchema)
