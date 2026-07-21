const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Student = require('../models/Student')

const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId   = decoded.id
    req.userRole = decoded.role

    if (decoded.role === 'student') {
      req.user = await Student.findById(decoded.id).select('-password')
    } else {
      req.user = await User.findById(decoded.id).select('-password')
    }

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' })
    }

    next()
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' })
  }
}

module.exports = { protect }
