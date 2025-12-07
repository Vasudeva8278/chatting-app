const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    moblieNumber:{
        type:String,
        required:true
    },
    otp:{
        type:String,
        default:"1234"
    }
},{ timestamps: true })

module.exports = mongoose.model("User",userSchema);