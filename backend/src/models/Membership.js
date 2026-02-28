const mongoose = require('mongoose');

/**
 * Membership tiers available for subscription.
 * e.g. Hot Desk Plan, Dedicated Desk Plan, Private Office Plan
 */
const membershipSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Membership name is required'],
      unique: true,
      trim: true,
    },
    description: { type: String },
    price: {
      type: Number,
      required: [true, 'Price is required'],
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'monthly',
    },
    resourceType: {
      type: String,
      enum: ['hot_desk', 'dedicated_desk', 'private_office', 'all'],
      default: 'hot_desk',
    },
    bookingHoursPerMonth: { type: Number, default: 0 }, // 0 = unlimited
    meetingRoomCredits: { type: Number, default: 0 },   // hours included
    amenities: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Membership', membershipSchema);
