// // server/config/db.js
// const mongoose = require('mongoose');

// const connectDB = async () => {
//   try {
//     const conn = await mongoose.connect(process.env.MONGODB_URI, {
//       // These options are no longer needed in Mongoose 6+ but are good to know
//       // useNewUrlParser: true,
//       // useUnifiedTopology: true,
//     });

//     console.log(`MongoDB Connected: ${conn.connection.host}`);
//   } catch (error) {
//     console.error(`Error: ${error.message}`);
//     process.exit(1); // Exit process with failure
//   }
// };

// module.exports = connectDB;
// server/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = "mongodb://localhost:27017/stat-edu";
    console.log(uri);
    if (!uri) {
      throw new Error(
        "MONGO_URI is not defined in your .env file. Add it like: MONGO_URI=mongodb://localhost:27017/stat-edu"
      );
    }

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
