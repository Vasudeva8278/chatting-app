const Category = require("../models/categorymodel");
const User = require("../models/usermodel");
const Message = require("../models/messagemodel");
const jwt = require("jsonwebtoken");

module.exports = {

addcategory:async(req,res)=>{
    try{
        console.log("Request body:", req.body);
        console.log("Content-Type:", req.headers['content-type']);
        console.log("Raw body keys:", Object.keys(req.body));
        const {name,description} = req.body;

        if(!name){
            return res.status(400).json({
                Status: 400,
                message: "Name is required"
            });
        }

        const newCategory = new Category({
            name,description
        })
        await newCategory.save();
       
        global.io.emit("category",{newCategory,message:"new category found"})
        


        return res.status(200).json({
            Status: 200,
            message: "Category created successfully",
            category: newCategory
          });

    }catch(error){
        console.error("Error creating category:", error);
        return res.status(400).json({
            Status:400,
            message:"failed to create category",
            error: error.message
        })
    }
},

userlogin:async(req,res)=>{
    try{
        const { mobileNumber } = req.body;

        if(!mobileNumber){
            return res.status(401).json({
                Status:401,
                message:"moblieNumber is required"
            })
        }

        // Check if user already exists
        let user = await User.findOne({ moblieNumber: mobileNumber });
        
        if (!user) {
            // Create new user only if they don't exist
            user = new User({
                name: mobileNumber, // Using mobileNumber as name since schema requires name
                moblieNumber: mobileNumber // Note: schema has typo 'moblieNumber'
            });
            await user.save();
        }

        return res.status(200).json({
            Status:200,
            message:"verify otpp plz "
        })
    }catch(error){
        console.error("Error in userlogin:", error);
        return res.status(400).json({
            Status:400,
            message:"failed to login try again",
            error: error.message
        })
    }
},

veriyotp: async(req,res)=>{
    try{
        const {mobileNumber,otp} =req.body;
        if(!mobileNumber || !otp){
            return res.status(401).json({
                Status:401,
                message:"all fields required"
            })
        }
        const user = await User.findOne({moblieNumber: mobileNumber, otp})
        if (!user) {
            return res.status(400).json({
              Status: 400,
              message: "Invalid OTP or mobile number"
            });
          }
          const token = jwt.sign(
            { userId: user._id, mobileNumber: user.moblieNumber },
            "MY_SECRET_KEY",       // change to env later
            { expiresIn: "7d" }
          );
          return res.status(200).json({
            Status: 200,
            message: "OTP verified successfully",
            user,
            token: token,
          });
        
    }catch(error){
        console.error("Error in veriyotp:", error);
        return res.status(400).json({
            Status:400,
            message:"failed to verify otp",
            error: error.message
        })
    }
},

getalluser: async(req,res)=>{
    try{
        const Users = await User.find();
        return res.status(200).json({
            Status:200,
            message:"get all users successfully",
            Users
        })
    }catch(error){
        console.error("Error in getalluser:", error);
        return res.status(400).json({
            Status:400,
            message:"failed get users",
            error: error.message
        })
    }
},

sendMessage: async(req,res)=>{
    try{
        const { receiverId, message } = req.body;
        const senderId = req.user.userId; // From auth middleware

        if(!receiverId || !message){
            return res.status(400).json({
                Status:400,
                message:"receiverId and message are required"
            })
        }

        // Get sender info
        const sender = await User.findById(senderId);
        if(!sender){
            return res.status(404).json({
                Status:404,
                message:"Sender not found"
            })
        }

        // Create roomId from both user IDs
        const roomId = [senderId, receiverId].sort().join('_');

        // Save message to database
        const newMessage = new Message({
            senderId,
            receiverId,
            message,
            roomId
        });
        await newMessage.save();

        const senderName = sender.name || sender.moblieNumber;

        // Emit socket event for real-time messaging
        global.io.to(receiverId).emit("private_message", {
            message,
            from: senderId,
            senderName: senderName,
            timestamp: new Date()
        });

        global.io.to(roomId).emit("receive_message", {
            message,
            senderId,
            senderName: senderName,
            timestamp: new Date()
        });

        return res.status(200).json({
            Status:200,
            message:"Message sent successfully",
            data: newMessage
        })
    }catch(error){
        console.error("Error in sendMessage:", error);
        return res.status(400).json({
            Status:400,
            message:"failed to send message",
            error: error.message
        })
    }
},

getMessages: async(req,res)=>{
    try{
        const { receiverId } = req.query;
        const senderId = req.user.userId; // From auth middleware

        if(!receiverId){
            return res.status(400).json({
                Status:400,
                message:"receiverId is required"
            })
        }

        // Create roomId from both user IDs
        const roomId = [senderId, receiverId].sort().join('_');

        // Get all messages between sender and receiver
        const messages = await Message.find({ roomId })
            .populate('senderId', 'name moblieNumber')
            .populate('receiverId', 'name moblieNumber')
            .sort({ createdAt: 1 });

        return res.status(200).json({
            Status:200,
            message:"Messages retrieved successfully",
            messages
        })
    }catch(error){
        console.error("Error in getMessages:", error);
        return res.status(400).json({
            Status:400,
            message:"failed to get messages",
            error: error.message
        })
    }
}

};