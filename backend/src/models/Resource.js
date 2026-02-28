const mongoose = require('mongoose');

/**
 * Resource = a bookable item in the co-working space
 * Types: hot_desk | dedicated_desk | private_office | meeting_room
 */
const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Resource name is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['hot_desk', 'dedicated_desk', 'private_office', 'meeting_room'],
      required: true,
    },
    description: { type: String },
    capacity: { type: Number, default: 1 },
    floor: { type: Number },
    locationLabel: { type: String, trim: true }, // e.g. "Zone A - Desk 3"
    hourlyRate: { type: Number, default: 0 },
    dailyRate: { type: Number, default: 0 },
    amenities: [{ type: String }], // e.g. ["Whiteboard", "TV", "Video Conference"]
    status: {
      type: String,
      enum: ['available', 'in_use', 'booked', 'maintenance'],
      default: 'available',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', resourceSchema);
