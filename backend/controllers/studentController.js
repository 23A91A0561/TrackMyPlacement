const Opportunity  = require('../models/Opportunity')
const Registration = require('../models/Registration')
const Student      = require('../models/Student')

// @desc  Get student's eligible opportunities
// @route GET /api/student/dashboard
// @access Student
const getDashboard = async (req, res) => {
  try {
    const student = req.user

    // Find opportunities where student's roll number is in eligibleRollNumbers
    const opportunities = await Opportunity.find({
      eligibleRollNumbers: student.rollNumber,
      status: 'Open',
    }).sort({ deadline: 1 })

    // Get this student's registrations
    const registrations = await Registration.find({ studentId: student._id })

    const result = opportunities.map(opp => {
      const reg = registrations.find(r => r.opportunityId.toString() === opp._id.toString())
      return {
        ...opp.toObject(),
        registration: reg
          ? { _id: reg._id, status: reg.status, registeredAt: reg.registeredAt }
          : null,
      }
    })

    const stats = {
      total:    result.length,
      pending:  registrations.filter(r => r.status === 'Pending').length,
      claimed:  registrations.filter(r => r.status === 'Claimed').length,
      verified: registrations.filter(r => r.status === 'Verified').length,
    }

    res.json({ success: true, data: result, stats })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Student opens registration (creates Pending record)
// @route POST /api/student/register/:oppId
// @access Student
const openRegistration = async (req, res) => {
  try {
    const student = req.user
    const { oppId } = req.params

    const opp = await Opportunity.findOne({
      _id: oppId,
      eligibleRollNumbers: student.rollNumber,
      status: 'Open',
    })

    if (!opp) {
      return res.status(403).json({ success: false, message: 'Not eligible or opportunity not found' })
    }

    // Upsert registration record
    let reg = await Registration.findOne({ studentId: student._id, opportunityId: oppId })
    if (!reg) {
      reg = await Registration.create({
        studentId: student._id,
        opportunityId: oppId,
        status: 'Pending',
      })
    }

    res.json({ success: true, data: reg, registrationLink: opp.registrationLink })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Student claims registration (Pending → Claimed)
// @route PUT /api/student/claim/:oppId
// @access Student
const claimRegistration = async (req, res) => {
  try {
    const student = req.user
    const { oppId } = req.params

    let reg = await Registration.findOne({ studentId: student._id, opportunityId: oppId })

    if (!reg) {
      // Auto-create then claim
      reg = await Registration.create({
        studentId: student._id,
        opportunityId: oppId,
        status: 'Claimed',
      })
    } else {
      if (reg.status === 'Verified') {
        return res.status(400).json({ success: false, message: 'Registration already verified' })
      }
      reg.status = reg.status === 'Claimed' ? 'Pending' : 'Claimed'
      await reg.save()
    }

    res.json({ success: true, data: reg })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

module.exports = { getDashboard, openRegistration, claimRegistration }
