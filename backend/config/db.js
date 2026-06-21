const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        console.log('MongoDB Atlas Connected Successfully...');
    } catch (err) {
        console.error('Database Connection Failure:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;