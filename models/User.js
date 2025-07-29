const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username : {
        type: String,
        required: true,
        unique: true
    },

    email : {
        type : String,
        required: true,
        unique: true
    },

    password : {
        type: String,
        required: true
    },

    PhoneNumber : {
        type: String,
        required: true
    },
    role : {
        type : String,
        require: true,
        enum : ["user", "admin", "super-admin"]
    },
    loginType : {
        type : String,
        required: true,
        enum : ["local", "google"]
        
    }
})

module.exports = mongoose.model('User', userSchema);