const express = require('express')
const router  = express.Router()
const { protect }   = require('../middleware/auth')
const { authorize } = require('../middleware/role')
const { verifyRegistration, sendReminder } = require('../controllers/registrationController')

const guard = [protect, authorize('proctor')]

router.put('/:id/verify',  ...guard, verifyRegistration)
router.post('/:id/remind', ...guard, sendReminder)

module.exports = router
