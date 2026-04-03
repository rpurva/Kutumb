const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

mongoose.connect("mongodb://127.0.0.1:27017/kutumb");

(async () => {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  await User.create({
    name: "Society Admin",
    email: "admin@kutumb.com",
    password: hashedPassword,
    role: "admin"
  });

  console.log("Admin created");
  process.exit();
})();
