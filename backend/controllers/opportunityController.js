const Opportunity  = require('../models/Opportunity')
const Student      = require('../models/Student')
const Registration = require('../models/Registration')
const { parseEligibleRollNumbers } = require('../services/csvService')

// @desc  Get proctor's opportunities
// @route GET /api/proctor/opportunities
// @access Proctor
const getOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find({ proctorId: req.userId }).sort({ createdAt: -1 })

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

// @desc  Create opportunity
// @route POST /api/proctor/opportunities
// @access Proctor
const createOpportunity = async (req, res) => {
  try {
    const {
      companyName, companyLogo, type, description,
      eligibility, deadline, registrationLink, documents, status,
    } = req.body

    let eligibleRollNumbers = []
    if (req.file) {
      eligibleRollNumbers = parseEligibleRollNumbers(req.file.buffer)
    }

    // documents can come as JSON string or array
    let docsArray = []
    if (documents) {
      try {
        docsArray = typeof documents === 'string' ? JSON.parse(documents) : documents
      } catch {
        docsArray = documents.split(',').map(d => d.trim())
      }
    }

    const opportunity = await Opportunity.create({
      companyName,
      companyLogo: companyLogo || '',
      type,
      description,
      eligibility,
      deadline: new Date(deadline),
      registrationLink: registrationLink || '',
      documents: docsArray,
      status: status || 'Open',
      eligibleRollNumbers,
      proctorId: req.userId,
    })

    res.status(201).json({ success: true, message: 'Opportunity created', data: opportunity })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: err.message || 'Server error' })
  }
}

// @desc  Update opportunity
// @route PUT /api/proctor/opportunities/:id
// @access Proctor
const updateOpportunity = async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, proctorId: req.userId })
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Opportunity not found or access denied' })
    }

    const fields = ['companyName', 'companyLogo', 'type', 'description', 'eligibility', 'deadline', 'registrationLink', 'status']
    fields.forEach(f => { if (req.body[f] !== undefined) opp[f] = req.body[f] })

    if (req.body.documents) {
      try {
        opp.documents = typeof req.body.documents === 'string'
          ? JSON.parse(req.body.documents)
          : req.body.documents
      } catch {
        opp.documents = req.body.documents.split(',').map(d => d.trim())
      }
    }

    // Update eligible roll numbers if new file uploaded
    if (req.file) {
      opp.eligibleRollNumbers = parseEligibleRollNumbers(req.file.buffer)
    }

    await opp.save()
    res.json({ success: true, message: 'Opportunity updated', data: opp })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Delete opportunity
// @route DELETE /api/proctor/opportunities/:id
// @access Proctor
const deleteOpportunity = async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, proctorId: req.userId })
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Opportunity not found or access denied' })
    }
    await Opportunity.findByIdAndDelete(req.params.id)
    await Registration.deleteMany({ opportunityId: req.params.id })
    res.json({ success: true, message: 'Opportunity deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Get eligible students for an opportunity with registration status
// @route GET /api/proctor/opportunities/:id/students
// @access Proctor
const getOpportunityStudents = async (req, res) => {
  try {
    const opp = await Opportunity.findOne({ _id: req.params.id, proctorId: req.userId })
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Opportunity not found or access denied' })
    }

    // Find students whose roll numbers are in eligible list
    const students = await Student.find({
      rollNumber: { $in: opp.eligibleRollNumbers },
    })

    // Get registrations for this opportunity
    const registrations = await Registration.find({ opportunityId: opp._id })

    const result = students.map(s => {
      const reg = registrations.find(r => r.studentId.toString() === s._id.toString())
      return {
        _id: s._id,
        rollNumber: s.rollNumber,
        name: s.name,
        collegeEmail: s.collegeEmail,
        studentMobile: s.studentMobile,
        department: s.department,
        cgpaBTech: s.cgpaBTech,
        registrationId: reg ? reg._id : null,
        status: reg ? reg.status : 'Pending',
        lastReminder: reg ? reg.lastReminder : null,
      }
    })

    res.json({ success: true, data: result })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

module.exports = { getOpportunities, createOpportunity, updateOpportunity, deleteOpportunity, getOpportunityStudents }
