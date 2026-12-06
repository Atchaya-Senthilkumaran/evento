const mongoose = require('mongoose');
const { Event, EVENT_STATUSES } = require('../models/Event');

/**
 * Escapes special regex characters so user search input cannot break regex matching.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validates and extracts event fields from a request body.
 */
const parseEventPayload = (body) => {
  const payload = {};
  if (body.name !== undefined) payload.name = String(body.name).trim();
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.dateTime !== undefined) payload.dateTime = body.dateTime;
  if (body.venue !== undefined) payload.venue = String(body.venue).trim();
  if (body.organizer !== undefined) payload.organizer = String(body.organizer).trim();
  if (body.maxParticipants !== undefined) {
    const parsed = Number(body.maxParticipants);
    payload.maxParticipants = Number.isNaN(parsed) ? body.maxParticipants : parsed;
  }
  if (body.status !== undefined) payload.status = String(body.status).trim().toLowerCase();
  return payload;
};

/**
 * @desc    Get all events with optional search (by name) and status filter
 * @route   GET /api/events
 * @access  Public
 */
const getEvents = async (req, res, next) => {
  try {
    const { search = '', status = 'all' } = req.query;
    const query = {};

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      query.name = { $regex: escapeRegex(trimmedSearch), $options: 'i' };
    }

    const normalizedStatus = String(status).trim().toLowerCase();
    if (normalizedStatus && normalizedStatus !== 'all') {
      if (!EVENT_STATUSES.includes(normalizedStatus)) {
        res.status(400);
        throw new Error(`Invalid status filter "${status}". Use all, upcoming, completed, or cancelled.`);
      }
      query.status = normalizedStatus;
    }

    const events = await Event.find(query).sort({ dateTime: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get event statistics and highlights for the dashboard
 * @route   GET /api/events/stats
 * @access  Public
 */
const getEventStats = async (req, res, next) => {
  try {
    const [statusBreakdown, upcomingHighlights, recentCompleted, totalCapacityAgg] =
      await Promise.all([
        Event.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              capacity: { $sum: '$maxParticipants' },
            },
          },
        ]),
        Event.find({ status: 'upcoming' }).sort({ dateTime: 1 }).limit(5),
        Event.find({ status: 'completed' }).sort({ dateTime: -1 }).limit(5),
        Event.aggregate([
          {
            $group: {
              _id: null,
              totalCapacity: { $sum: '$maxParticipants' },
              avgParticipants: { $avg: '$maxParticipants' },
            },
          },
        ]),
      ]);

    const counts = {
      upcoming: 0,
      completed: 0,
      cancelled: 0,
    };
    const capacityByStatus = {
      upcoming: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const item of statusBreakdown) {
      if (Object.prototype.hasOwnProperty.call(counts, item._id)) {
        counts[item._id] = item.count;
        capacityByStatus[item._id] = item.capacity;
      }
    }

    const totalEvents = counts.upcoming + counts.completed + counts.cancelled;
    const totalCapacity = totalCapacityAgg[0]?.totalCapacity || 0;
    const avgParticipants = Math.round(totalCapacityAgg[0]?.avgParticipants || 0);
    const completionRate =
      totalEvents > 0 ? Math.round((counts.completed / totalEvents) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalEvents,
        upcomingEvents: counts.upcoming,
        completedEvents: counts.completed,
        cancelledEvents: counts.cancelled,
        totalCapacity,
        upcomingCapacity: capacityByStatus.upcoming,
        avgParticipants,
        completionRate,
        upcomingHighlights,
        recentCompleted,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single event by ID
 * @route   GET /api/events/:id
 * @access  Public
 */
const getEventById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid event ID format');
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Public
 */
const createEvent = async (req, res, next) => {
  try {
    const payload = parseEventPayload(req.body);
    const event = await Event.create(payload);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing event
 * @route   PUT /api/events/:id
 * @access  Public
 */
const updateEvent = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid event ID format');
    }

    const payload = parseEventPayload(req.body);

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updatedEvent) {
      res.status(404);
      throw new Error('Event not found');
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: updatedEvent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an event
 * @route   DELETE /api/events/:id
 * @access  Public
 */
const deleteEvent = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400);
      throw new Error('Invalid event ID format');
    }

    const deletedEvent = await Event.findByIdAndDelete(req.params.id);
    if (!deletedEvent) {
      res.status(404);
      throw new Error('Event not found');
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: { id: deletedEvent._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventStats,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
