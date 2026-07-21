const express = require('express')
const multer  = require('multer')
const router  = express.Router()
const { protect }   = require('../middleware/auth')
const { authorize } = require('../middleware/role')
const {
  getOpportunities, createOpportunity, updateOpportunity,
  deleteOpportunity, getOpportunityStudents,
} = require('../controllers/opportunityController')

const upload = multer({ storage: multer.memoryStorage() })
const guard  = [protect, authorize('proctor')]

router.get('/',                      ...guard, getOpportunities)
router.post('/',                     ...guard, upload.single('eligibleFile'), createOpportunity)
router.put('/:id',                   ...guard, upload.single('eligibleFile'), updateOpportunity)
router.delete('/:id',                ...guard, deleteOpportunity)
router.get('/:id/students',          ...guard, getOpportunityStudents)

module.exports = router
