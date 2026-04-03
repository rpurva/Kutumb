const Booking = require("../models/ParkingBookings");

module.exports = async (slotId, startDate, endDate) => {
  const clash = await Booking.findOne({
    slot: slotId,
    status: "confirmed",
    startDate: { $lt: new Date(endDate) },
    endDate: { $gt: new Date(startDate) }
  });

  return !clash;
};