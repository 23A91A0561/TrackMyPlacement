require('dotenv').config()
const mongoose = require('mongoose')
const User     = require('../models/User')

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ Connected to MongoDB')

    // Clean up old admin if it exists
    await User.deleteOne({ email: 'admin@college.edu' })

    const email = 'admin@gmail.com'
    const password = '1234'

    const existing = await User.findOne({ email })
    if (existing) {
      console.log(`ℹ️  Admin ${email} already exists. Updating password...`)
      existing.password = password
      await existing.save()
      console.log('✅ Admin password updated successfully!')
    } else {
      await User.create({
        name: 'Admin',
        email,
        password,
        role: 'admin',
      })
      console.log('✅ Admin account created successfully!')
    }

    console.log(`   Email:    ${email}`)
    console.log(`   Password: ${password}`)
    console.log('')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seed failed:', error.message)
    process.exit(1)
  }
}

seedAdmin()
