const express = require('express')
const router  = express.Router()
const { protect }   = require('../middleware/auth')
const { authorize } = require('../middleware/role')
const {
  getDashboard, getProctors, createProctor,
  updateProctor, deleteProctor, getAllOpportunities,
} = require('../controllers/adminController')

const guard = [protect, authorize('admin')]

router.get('/dashboard',           ...guard, getDashboard)
router.get('/proctors',            ...guard, getProctors)
router.post('/proctors',           ...guard, createProctor)
router.put('/proctors/:id',        ...guard, updateProctor)
router.delete('/proctors/:id',     ...guard, deleteProctor)
router.get('/opportunities',       ...guard, getAllOpportunities)

module.exports = router
