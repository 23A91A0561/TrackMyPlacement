const express = require('express')
const router  = express.Router()
const { protect }   = require('../middleware/auth')
const { authorize } = require('../middleware/role')
const { getDashboard, openRegistration, claimRegistration } = require('../controllers/studentController')

const guard = [protect, authorize('student')]

router.get('/dashboard',         ...guard, getDashboard)
router.post('/register/:oppId',  ...guard, openRegistration)
router.put('/claim/:oppId',      ...guard, claimRegistration)

module.exports = router
