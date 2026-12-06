const express = require('express');
const {
  getEvents,
  getEventStats,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const requireDbConnection = require('../middleware/dbCheckMiddleware');

const router = express.Router();

// Ensure MongoDB Atlas is connected before running database queries
router.use(requireDbConnection);

// Stats route must be defined before /:id so "stats" is not treated as an ID
router.get('/stats', getEventStats);

router.route('/').get(getEvents).post(createEvent);

router.route('/:id').get(getEventById).put(updateEvent).delete(deleteEvent);

module.exports = router;
