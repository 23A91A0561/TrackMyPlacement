const xlsx = require('xlsx')
const bcrypt = require('bcryptjs')
const Student = require('../models/Student')

/**
 * Parse a CSV or Excel buffer and return rows as objects.
 */
function parseFile(buffer, mimetype, originalname) {
  const workbook = xlsx.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' })
  return rows
}

/**
 * Column name normalizer — handles case/space variations.
 */
function normalizeKey(key) {
  return key.toLowerCase().replace(/[\s_\-\/]+/g, '')
}

function getField(row, ...keys) {
  const normalized = {}
  for (const k of Object.keys(row)) {
    normalized[normalizeKey(k)] = row[k]
  }
  for (const key of keys) {
    const val = normalized[normalizeKey(key)]
    if (val !== undefined && val !== '') return String(val).trim()
  }
  return ''
}

/**
 * Import students from parsed rows.
 * Returns { inserted, updated, failed, errors }
 */
async function importStudents(rows, proctorId) {
  let inserted = 0
  let updated  = 0
  let failed   = 0
  const errors = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    try {
      const rollNumber    = getField(row, 'Roll.No', 'Roll No', 'Roll Number', 'RollNumber', 'rollno')
      const name          = getField(row, 'Student Name', 'Name', 'studentname')
      const college       = getField(row, 'COLLEGE', 'College', 'college')
      const branch        = getField(row, 'Branch', 'branch', 'Department', 'Dept')
      const sscCgpa       = parseFloat(getField(row, 'SSC CGPA', 'SSCCGPA', '10th CGPA', 'CGPA10', 'cgpa10')) || 0
      const interPercent  = parseFloat(getField(row, 'Inter %', 'Inter%', 'Inter Percent', 'IntermediatePercent', 'interpercent')) || 0
      const diplomaCgpa   = parseFloat(getField(row, 'Diploma', 'Diploma CGPA', 'diplomacgpa')) || 0
      const btechCgpa     = parseFloat(getField(row, 'B.TECH CGPA', 'BTech CGPA', 'CGPA', 'btechcgpa', 'cgpabtec')) || 0
      const backlogs      = parseInt(getField(row, 'BL', 'Backlogs', 'backlogs', 'bl'), 10) || 0
      const gender        = getField(row, 'Gender', 'gender')
      const studentMobile = getField(row, 'Mobile.No', 'Mobile No', 'Mobile', 'Phone', 'mobileno')
      const parentMobile  = getField(row, 'Parent Mobile', 'parentmobile')
      const collegeEmail  = getField(row, 'College Email Id', 'College Email', 'Email', 'collegeemailid', 'collegeemail')
      const section       = getField(row, 'Section', 'section')

      if (!rollNumber || !name || !collegeEmail) {
        failed++
        errors.push(`Row ${i + 2}: Missing required fields (Roll.No, Student Name, or College Email Id)`)
        continue
      }

      const existing = await Student.findOne({ rollNumber: rollNumber.toUpperCase() })

      if (existing) {
        // Update existing student
        existing.name          = name
        existing.college       = college
        existing.branch        = branch
        existing.department    = branch   // keep department in sync with branch
        existing.section       = section
        existing.gender        = gender
        existing.collegeEmail  = collegeEmail.toLowerCase()
        existing.studentMobile = studentMobile
        existing.parentMobile  = parentMobile
        existing.sscCgpa       = sscCgpa
        existing.interPercent  = interPercent
        existing.diplomaCgpa   = diplomaCgpa
        existing.btechCgpa     = btechCgpa
        existing.backlogs      = backlogs
        await existing.save()
        updated++
      } else {
        // Create new student — password = Roll Number (hashed by pre-save hook)
        await Student.create({
          rollNumber:    rollNumber.toUpperCase(),
          name,
          college,
          branch,
          department:    branch,    // keep department in sync with branch
          section,
          gender,
          collegeEmail:  collegeEmail.toLowerCase(),
          password:      rollNumber.toUpperCase(),
          studentMobile,
          parentMobile,
          sscCgpa,
          interPercent,
          diplomaCgpa,
          btechCgpa,
          backlogs,
          proctorId,
        })
        inserted++
      }
    } catch (err) {
      failed++
      errors.push(`Row ${i + 2}: ${err.message}`)
    }
  }

  return { inserted, updated, failed, errors }
}

/**
 * Parse eligible roll numbers from a CSV/Excel file.
 * Expects a single column with roll numbers.
 */
function parseEligibleRollNumbers(buffer) {
  const workbook = xlsx.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' })

  const rollNumbers = []
  for (const row of rows) {
    // Take first non-empty cell in each row
    const val = row.find(cell => String(cell).trim() !== '')
    if (val) {
      const rn = String(val).trim().toUpperCase()
      if (rn && rn !== 'ROLL NUMBER' && rn !== 'ROLLNUMBER' && rn !== 'ROLL NO') {
        rollNumbers.push(rn)
      }
    }
  }
  return rollNumbers
}

module.exports = { parseFile, importStudents, parseEligibleRollNumbers }
