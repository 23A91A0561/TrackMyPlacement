const mongoose = require('mongoose')

const opportunitySchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, 'Company Name is required'],
    trim: true,
  },
  companyLogo: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['Full-time', 'Internship', 'Contract', 'Part-time'],
    required: [true, 'Opportunity type is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  eligibility: {
    type: String,
    required: [true, 'Eligibility criteria is required'],
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required'],
  },
  registrationLink: {
    type: String,
    default: '',
  },
  documents: {
    type: [String],
    default: [],
  },
  status: {
    type: String,
    enum: ['Open', 'Closed'],
    default: 'Open',
  },
  eligibleRollNumbers: {
    type: [String],
    default: [],
  },
  proctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true })

module.exports = mongoose.model('Opportunity', opportunitySchema)
