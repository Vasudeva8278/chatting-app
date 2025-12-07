const mongoose = require("mongoose");


const mongourl = process.env.MONGO_URL || "mongodb+srv://vasudev:vasu%401234@cluster0.q0spo.mongodb.net/Portfolio?retryWrites=true&w=majority&appName=Cluster0"

const connectDB = async () =>{
    try{
        await mongoose.connect(mongourl);
        console.log("Connected to MongoDB");
    }catch(error){
        console.error("Failed to connect to MongoDB:", error.message)
    }
}

module.exports = { connectDB };