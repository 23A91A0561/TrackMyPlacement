const Registration = require('../models/Registration')
const Opportunity  = require('../models/Opportunity')

// @desc  Verify a registration (Claimed → Verified)
// @route PUT /api/registrations/:id/verify
// @access Proctor
const verifyRegistration = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id).populate('opportunityId')
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found' })
    }

    // Ensure this proctor owns the opportunity
    if (reg.opportunityId.proctorId.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    reg.status = 'Verified'
    await reg.save()

    res.json({ success: true, message: 'Registration verified', data: reg })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Send reminder (logs timestamp)
// @route POST /api/registrations/:id/remind
// @access Proctor
const sendReminder = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id).populate('opportunityId')
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found' })
    }

    if (reg.opportunityId.proctorId.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    reg.lastReminder = new Date()
    await reg.save()

    res.json({ success: true, message: 'Reminder sent', lastReminder: reg.lastReminder })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

module.exports = { verifyRegistration, sendReminder }
