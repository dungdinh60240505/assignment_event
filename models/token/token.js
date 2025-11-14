const mongoose = require('mongoose');
const Token = new mongoose.Schema({
    user_id:{
        type: String,
        required: true
    },
    refresh_token: {
        type: String,
        require: true
    },
    jti: {
        type: String,
        require: true,
        unique: true
    },
    role: {
        type: String,
        require: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
})
const ModelToken = mongoose.model('token', Token);
module.exports = ModelToken;