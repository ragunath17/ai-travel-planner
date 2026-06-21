const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const tripController = require('../controllers/tripController');

router.post('/generate', auth, tripController.generateNewTrip);
router.get('/', auth, tripController.getUserTrips);
router.put('/:id', auth, tripController.updateTripDetails);

module.exports = router;