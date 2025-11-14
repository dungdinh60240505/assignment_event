const { verifyAccessToken } = require('../controllers/tokenControllers/tokenControllers');
exports.authenToken = async (req, res, next) => {
    try{
        console.log("========đang chạy middleware auth=============>>");
        const token = req.cookies[process.env.COOKIE_NAME_ACCESS]; // lấy token trong cookie hiện tại
        if(!token){
            throw new Error('Không tìm thấy token');
        }
        const decode = verifyAccessToken(token);
        // xác thực jwt
        if(!decode){
            throw new Error('Không xác thực được tài khoản');
        }
        
        req.user = { id: decode.sub, username: decode.username};
        // gắn thông tin auth, user, token vào request, khi này phần xử lí có thể xử lí tt ng dùng
        next();
    } catch(err){
        console.log("============Lỗi khi xác thực token==========", err);
        res.clearCookie(COOKIE_NAME_ACCESS);
        req.session.error = err.message;
        return res.redirect('/login')
    }
}