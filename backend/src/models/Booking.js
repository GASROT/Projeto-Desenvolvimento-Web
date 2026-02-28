const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
      default: 'pending',
    },
    totalPrice: { type: Number, default: 0 },
    notes: { type: String },
    services: [
      {
        name: { type: String },   // e.g. "Coffee", "Printing", "Mail Handling"
        price: { type: Number },
        quantity: { type: Number, default: 1 },
      },
    ],
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invoice',
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent double-bookings on the same resource at overlapping times
bookingSchema.index({ resource: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
