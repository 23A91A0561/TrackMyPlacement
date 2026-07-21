const User    = require('../models/User')
const Student = require('../models/Student')
const generateToken = require('../utils/generateToken')

// @desc  Login user (admin/proctor/student)
// @route POST /api/auth/login
// @access Public
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide email, password and role' })
    }

    if (role === 'student') {
      // Student: email = collegeEmail, password = rollNumber
      const student = await Student.findOne({ collegeEmail: email.toLowerCase() }).select('+password')
      if (!student) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' })
      }
      const isMatch = await student.matchPassword(password)
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' })
      }
      const token = generateToken(student._id, 'student')
      return res.json({
        success: true,
        token,
        user: {
          _id: student._id,
          name: student.name,
          email: student.collegeEmail,
          rollNumber: student.rollNumber,
          department: student.department,
          section: student.section,
          role: 'student',
        },
      })
    }

    // Admin or Proctor
    const user = await User.findOne({ email: email.toLowerCase(), role }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }
    const token = generateToken(user._id, user.role)
    return res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Get current user profile
// @route GET /api/auth/me
// @access Private
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user })
}

module.exports = { login, getMe }
