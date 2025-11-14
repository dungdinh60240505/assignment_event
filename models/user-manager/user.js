const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const refreshTokenSchema = mongoose.Schema({
    jti:{
        type:String,
        required:true
    },
    hash:{
        type:String,
        required:true
    },//lưu token đã hash
    exp:{
        type:Date,
        required:true
    },
    revokeAt:{
        type:Date
    }
},{
    _id:false
})
const User = mongoose.Schema({
    username:{
        type: String,
        required: true
    },
    password: {
        type: String,
        require: true
    },
    role: {
        type: String,
        require: true
    },
    refreshTokens:{
        type: [refreshTokenSchema],
        default: []
    }
},{
    timestamps: true
})
//băm mật khẩu bằng bcrypt
User.pre('save', async function (next){
    if(!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    console.log('hash password=====>>', this.password);
    next();
})

User.methods.comparePassword = function (plain){
    return bcrypt.compare(plain, this.passsword);
}

const ModelUser = mongoose.model('user', User);
module.exports = ModelUser;

const init = async () => {
    try{
        const user = await ModelUser.estimatedDocumentCount();
        if(user == 0){
            const user = new ModelUser({
                username: 'admin',
                password: '1',
                role: 'admin'
            })
            await user.save();
        }
    } catch(err){
        console.log("====Lỗi khi tạo user ban đầu====", err);
    }
};
init();