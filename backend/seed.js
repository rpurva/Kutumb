const mongoose = require("mongoose");
const Facility = require("./models/Facility");

mongoose.connect("mongodb://127.0.0.1:27017/kutumb")
  .then(async () => {
    console.log("Connected to DB, seeding facilities...");

    const facilities = [
      { name: "Gym / Fitness Center", description: "Treadmill, weights, yoga area", isActive: true, openingTime: "06:00", closingTime: "22:00", maxBookingsPerSlot: 1 },
      { name: "Swimming Pool", description: "25m pool, supervised", isActive: true, openingTime: "07:00", closingTime: "20:00", maxBookingsPerSlot: 5 },
      { name: "Community Clubhouse", description: "Hall for events and meetings", isActive: true, openingTime: "09:00", closingTime: "21:00", maxBookingsPerSlot: 1 }
    ];

    await Facility.deleteMany({});
    await Facility.insertMany(facilities);

    console.log("Facilities seeded successfully");
    mongoose.disconnect();
  })
  .catch(err => console.error(err));
