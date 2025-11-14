const mongoose = require('mongoose');

const option = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    autoIndex: true
}

mongoose
exports.optsValidation = {
    runValidators: true,
    new: true
}
mongoose.set('strictQuery', true);

// đây là câu lệnh kết nối chính, trong mongoose.connect(db_connection: uri + db_name: trong .env, option)
mongoose
    .connect(process.env.DB_CONNECTION + process.env.DB_NAME, option)
    .then(()=>{
        console.log(`db ${process.env.DB_NAME} is connected`);
        console.log(`=================${process.env.DB_NAME} is running ============`);
    })
    .catch((err) => console.log("Lỗi file connectDB", err));

