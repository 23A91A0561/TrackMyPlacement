const Student      = require('../models/Student')
const Registration = require('../models/Registration')
const Opportunity  = require('../models/Opportunity')
const { parseFile, importStudents } = require('../services/csvService')

// @desc  Get proctor dashboard stats
// @route GET /api/proctor/dashboard
// @access Proctor
const getDashboard = async (req, res) => {
  try {
    const proctorId = req.userId

    const totalStudents = await Student.countDocuments({ proctorId })
    const myOpps        = await Opportunity.find({ proctorId }).select('_id deadline')
    const oppIds        = myOpps.map(o => o._id)
    const studentIds    = await Student.find({ proctorId }).distinct('_id')

    const matchFilter = {
      $or: [
        { opportunityId: { $in: oppIds } },
        { studentId: { $in: studentIds } },
      ],
    }

    const activeOpps       = await Opportunity.countDocuments({ proctorId, status: 'Open' })
    const pendingCount     = await Registration.countDocuments({ ...matchFilter, status: 'Pending' })
    const claimedCount     = await Registration.countDocuments({ ...matchFilter, status: 'Claimed' })
    const verifiedCount    = await Registration.countDocuments({ ...matchFilter, status: 'Verified' })

    const now = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
    const todayDeadlines = myOpps.filter(o => {
      const d = new Date(o.deadline)
      return d >= todayStart && d <= threeDaysLater
    }).length

    // Recent registrations (last 10)
    const recentRegs = await Registration.find({ opportunityId: { $in: oppIds } })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate('studentId', 'name rollNumber')
      .populate('opportunityId', 'companyName')

    // Closing soon (next 7 days)
    const closingSoon = await Opportunity.find({
      proctorId,
      deadline: { $gte: todayStart, $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
      status: 'Open',
    }).sort({ deadline: 1 }).limit(5)

    res.json({
      success: true,
      data: {
        totalStudents,
        activeOpps,
        pendingCount,
        claimedCount,
        verifiedCount,
        todayDeadlines,
        recentActivity: recentRegs,
        closingSoon,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Get proctor's students
// @route GET /api/proctor/students
// @access Proctor
const getStudents = async (req, res) => {
  try {
    const students = await Student.find({ proctorId: req.userId }).sort({ name: 1 })
    res.json({ success: true, data: students, count: students.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Update a student
// @route PUT /api/proctor/students/:id
// @access Proctor
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, proctorId: req.userId })
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found or access denied' })
    }

    const fields = [
      'name', 'collegeEmail', 'studentMobile', 'parentMobile',
      'college', 'branch', 'department', 'section', 'gender',
      'sscCgpa', 'interPercent', 'diplomaCgpa', 'btechCgpa', 'backlogs',
    ]
    fields.forEach(f => { if (req.body[f] !== undefined) student[f] = req.body[f] })

    await student.save()
    res.json({ success: true, message: 'Student updated', data: student })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Delete a student
// @route DELETE /api/proctor/students/:id
// @access Proctor
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, proctorId: req.userId })
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found or access denied' })
    }
    await Student.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Student deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Server error' })
  }
}

// @desc  Import students from CSV/Excel
// @route POST /api/proctor/students/import
// @access Proctor
const importStudentsCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' })
    }

    const rows = parseFile(req.file.buffer, req.file.mimetype, req.file.originalname)
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'File is empty or could not be parsed' })
    }

    const result = await importStudents(rows, req.userId)
    res.json({ success: true, ...result })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: err.message || 'Server error' })
  }
}

module.exports = { getDashboard, getStudents, updateStudent, deleteStudent, importStudentsCSV }
