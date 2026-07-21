const mongoose = require('mongoose')

const seedDefaultAdmin = async () => {
  try {
    const User = require('../models/User')
    const adminCount = await User.countDocuments({ role: 'admin' })
    if (adminCount === 0) {
      await User.create({
        name: 'Admin',
        email: 'admin@gmail.com',
        password: '1234',
        role: 'admin',
      })
      console.log('✅ Default Admin user created: admin@gmail.com / 1234')
    }
  } catch (err) {
    console.error('⚠️ Admin auto-seed error:', err.message)
  }
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`✅ MongoDB connected: ${conn.connection.host}`)
    await seedDefaultAdmin()
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`)
    process.exit(1)
  }
}

module.exports = connectDB

