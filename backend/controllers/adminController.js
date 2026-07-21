const User         = require('../models/User')
const Student      = require('../models/Student')
const Opportunity  = require('../models/Opportunity')
const Registration = require('../models/Registration')

// @desc  Get admin dashboard stats
// @route GET /api/admin/dashboard
// @access Admin
const getDashboard = async (req, res) => {
  try {
    const [totalStudents, totalProctors, totalOpportunities, totalRegistrations] = await Promise.all([
      Student.countDocuments(),
      User.countDocuments({ role: 'proctor' }),
      Opportunity.countDocuments(),
      Registration.countDocuments(),
    ])

    const pendingCount  = await Registration.countDocuments({ status: 'Pending' })
    const verifiedCount = await Registration.countDocuments({ status: 'Verified' })
    const openOpps      = await Opportunity.countDocuments({ status: 'Open' })

    const now = new Date()
    const todayStart = new Date(now.setHours(0,0,0,0))
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
    const todayDeadlines = await Opportunity.countDocuments({
      deadline: { $gte: todayStart, $lte: threeDaysLater },
    })

    res.json({
      success: true,
      data: {
        totalStudents,
        totalProctors,
        totalOpportunities,
        totalRegistrations,
        pendingCount,
        verifiedCount,
        openOpps,
        todayDeadlines,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Get all proctors
// @route GET /api/admin/proctors
// @access Admin
const getProctors = async (req, res) => {
  try {
    const proctors = await User.find({ role: 'proctor' }).sort({ createdAt: -1 })

    // Attach student count per proctor
    const proctorsWithStats = await Promise.all(
      proctors.map(async (p) => {
        const studentCount   = await Student.countDocuments({ proctorId: p._id })
        const oppIds         = await Opportunity.find({ proctorId: p._id }).distinct('_id')
        const studentIds     = await Student.find({ proctorId: p._id }).distinct('_id')

        const matchFilter = {
          $or: [
            { opportunityId: { $in: oppIds } },
            { studentId: { $in: studentIds } },
          ],
        }

        const pendingCount  = await Registration.countDocuments({ ...matchFilter, status: 'Pending' })
        const verifiedCount = await Registration.countDocuments({ ...matchFilter, status: 'Verified' })

        return {
          _id: p._id,
          name: p.name,
          email: p.email,
          phone: p.phone,
          department: p.department,
          isActive: p.isActive,
          createdAt: p.createdAt,
          studentCount,
          pendingCount,
          verifiedCount,
        }
      })
    )

    res.json({ success: true, data: proctorsWithStats })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Create a proctor account
// @route POST /api/admin/proctors
// @access Admin
const createProctor = async (req, res) => {
  try {
    const { name, email, password, department, phone } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already in use' })
    }

    const proctor = await User.create({
      name,
      email,
      password,
      role: 'proctor',
      department,
      phone,
    })

    res.status(201).json({
      success: true,
      message: 'Proctor account created',
      data: {
        _id: proctor._id,
        name: proctor.name,
        email: proctor.email,
        department: proctor.department,
        phone: proctor.phone,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Update proctor
// @route PUT /api/admin/proctors/:id
// @access Admin
const updateProctor = async (req, res) => {
  try {
    const { name, email, department, phone, isActive } = req.body
    const proctor = await User.findById(req.params.id)

    if (!proctor || proctor.role !== 'proctor') {
      return res.status(404).json({ success: false, message: 'Proctor not found' })
    }

    if (name)       proctor.name       = name
    if (email)      proctor.email      = email
    if (department) proctor.department = department
    if (phone)      proctor.phone      = phone
    if (isActive !== undefined) proctor.isActive = isActive

    await proctor.save()
    res.json({ success: true, message: 'Proctor updated', data: proctor })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Delete proctor
// @route DELETE /api/admin/proctors/:id
// @access Admin
const deleteProctor = async (req, res) => {
  try {
    const proctor = await User.findById(req.params.id)
    if (!proctor || proctor.role !== 'proctor') {
      return res.status(404).json({ success: false, message: 'Proctor not found' })
    }
    await User.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Proctor deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Get all opportunities (admin view)
// @route GET /api/admin/opportunities
// @access Admin
const getAllOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find()
      .populate('proctorId', 'name email department')
      .sort({ createdAt: -1 })

    const withStats = await Promise.all(
      opportunities.map(async (opp) => {
        const regs = await Registration.find({ opportunityId: opp._id })
        const totalEligible = opp.eligibleRollNumbers ? opp.eligibleRollNumbers.length : 0
        const claimedCount  = regs.filter(r => r.status === 'Claimed').length
        const verifiedCount = regs.filter(r => r.status === 'Verified').length
        const pendingCount  = Math.max(0, totalEligible - claimedCount - verifiedCount)
        return {
          ...opp.toObject(),
          registeredCount: regs.length,
          pendingCount,
          claimedCount,
          verifiedCount,
        }
      })
    )

    res.json({ success: true, data: withStats })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

module.exports = { getDashboard, getProctors, createProctor, updateProctor, deleteProctor, getAllOpportunities }
