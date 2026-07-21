const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const studentSchema = new mongoose.Schema({

  // ── Identity ───────────────────────────────────────────────
  rollNumber: {
    type: String,
    required: [true, 'Roll Number is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  name: {
    type: String,
    required: [true, 'Student Name is required'],
    trim: true,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', ''],
    trim: true,
    default: '',
  },

  // ── Contact ────────────────────────────────────────────────
  collegeEmail: {
    type: String,
    required: [true, 'College Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  studentMobile: {
    type: String,
    trim: true,
    default: '',
  },
  parentMobile: {
    type: String,
    trim: true,
    default: '',
  },

  // ── Auth ───────────────────────────────────────────────────
  password: {
    type: String,
    select: false,
  },

  // ── Academic Info ─────────────────────────────────────────
  college: {
    type: String,                   // COLLEGE column (e.g. AUS)
    trim: true,
    default: '',
  },
  branch: {
    type: String,                   // Branch column (e.g. AI&ML)
    trim: true,
    default: '',
  },
  department: {
    type: String,                   // Mapped from Branch for display
    trim: true,
    default: '',
  },
  section: {
    type: String,
    trim: true,
    default: '',
  },

  // ── Academic Scores ───────────────────────────────────────
  sscCgpa: {
    type: Number,                   // SSC CGPA  (10th)
    min: 0,
    max: 10,
    default: 0,
  },
  interPercent: {
    type: Number,                   // Inter %
    min: 0,
    max: 100,
    default: 0,
  },
  diplomaCgpa: {
    type: Number,                   // Diploma (optional)
    min: 0,
    max: 100,
    default: 0,
  },
  btechCgpa: {
    type: Number,                   // B.TECH CGPA
    min: 0,
    max: 10,
    default: 0,
  },
  backlogs: {
    type: Number,                   // BL column
    min: 0,
    default: 0,
  },

  // ── Relationship ──────────────────────────────────────────
  proctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

}, { timestamps: true })

// ── Hash password (= Roll Number) before saving ────────────
studentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 12)
  }
  next()
})

// ── Compare password ───────────────────────────────────────
studentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

module.exports = mongoose.model('Student', studentSchema)
