const express = require('express')
const multer  = require('multer')
const router  = express.Router()
const { protect }   = require('../middleware/auth')
const { authorize } = require('../middleware/role')
const { getDashboard, getStudents, updateStudent, deleteStudent, importStudentsCSV } = require('../controllers/proctorController')

// multer — store in memory for xlsx parsing
const upload = multer({ storage: multer.memoryStorage() })
const guard  = [protect, authorize('proctor')]

router.get('/dashboard',             ...guard, getDashboard)
router.get('/students',              ...guard, getStudents)
router.put('/students/:id',          ...guard, updateStudent)
router.delete('/students/:id',       ...guard, deleteStudent)
router.post('/students/import',      ...guard, upload.single('file'), importStudentsCSV)

module.exports = router
