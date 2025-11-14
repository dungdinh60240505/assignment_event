const { sha512 } = require('js-sha512');
const User = require('../../models/user-manager/user');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { signRefreshToken, signAccessToken, verifyRefreshToken, hashToken } = require('../tokenControllers/tokenControllers');

exports.render_view_login = async (req, res) => {
    try{
        const error = req.session.error;
        return res.render('pages/auth/login', {
            error: error,
            title:"Login Site",
            layout: false
        })
    }catch(err){
        console.log("Lỗi khi load trang login ", err);
    }
}

exports.render_view_register = async (req, res) => {
    try{
        const error = req.session.error;
        return res.render('pages/auth/register', {
            error: error,
            layout: false
        })
    }catch(err){
        console.log("Lỗi khi load trang đăng kí ",err);
    }
}

const accessCookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',                   // dùng cho toàn bộ API
  maxAge: 15 * 60 * 1000       // 15 phút
};

const refreshCookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000
};

exports.login = async (req, res) => {
    try{
        const {username, password } = req.body;
        if(!username || !password) throw new Error('Chưa nhập đủ thông tin');
        const user = await User.findOne({username: username});

        if(!user) throw new Error('User chưa đăng kí tài khoản');
        //so sánh mật khẩu input với db
        const result = await bcrypt.compare(password,user.password);
        if(!result) throw new Error('Sai mật khẩu');
        delete user.password;

        const payload = { sub: String(user._id), username: user.username };
        
        // Tạo access token và lưu vào cookie
        const accessToken = signAccessToken(payload);
        //
        res.cookie(process.env.COOKIE_NAME_ACCESS, accessToken, accessCookieOpts);
        
        // Tạo refresh token và lưu vào cookie
        const jti = uuidv4();
        const refreshToken = signRefreshToken(payload, jti);
        const payloadDecode = jwt.decode(refreshToken);
        console.log("Dữ liệu decode>> ",payloadDecode);
        const expMs = payloadDecode.exp * 1000;
        user.refreshTokens.push({
            jti,
            hash: hashToken(refreshToken),
            exp: new Date(expMs)
        });
        await user.save();
        res.cookie(process.env.COOKIE_NAME_REFRESH, refreshToken, refreshCookieOpts );

        console.log("==========Đăng nhập thành công, đang chuyển hướng=====>");
        res.redirect('/home'); // chuyển sang trang chính là home -> render_view_home
    }catch(error){
        console.log("Lỗi xử lí đăng nhập ", error);
        req.session.error = error.message;
        return res.redirect('/login'); // nếu gặp lỗi thì trở lại login
    }
}

exports.register = async (req, res) => {
    try{
        const{username, password, confirmPassword, role} = req.body;
        if(!username || !password || !confirmPassword) throw new Error('Nhập thiếu thông tin!');
        if(password != confirmPassword) throw new Error('Nhập lại mật khẩu xác nhận');
        const newUser = new User({
            username: username,
            password: password,
            role: role
        });
        await newUser.save();
        return res.redirect('/login');// đăng kí xog trở lại login
    }catch(err){
        console.log("Lỗi xử lí đăng kí ", err);
        return res.redirect('/login');
    }
}

exports.refreshToken = async (req,res) => {
    try{
        const refreshToken = req.cookies[process.env.COOKIE_NAME_REFRESH];
        if(!refreshToken) return res.status(401).json({ message:'Không thấy refresh Token'});
        const payload = verifyRefreshToken(refreshToken);
        const user = await User.findById(payload.sub);
        if (!user) return res.status(401).json({ message: 'Không tìm thấy người dùng' });
        const hashedToken = hashToken(refreshToken);
        const record = user.refreshTokens.find(rt => rt.hash === hashedToken && !rt.revokeAt );
        if(!record){
            user.refreshTokens.forEach(rt => rt.revokedAt = rt.revokedAt || new Date());
            await user.save();
            res.clearCookie(process.env.COOKIE_NAME_REFRESH, refreshCookieOpts);
            return res.status(401).json({ message: 'Refresh token bị tái sử dụng. Đã thu hồi toàn bộ' });
        }
        record.revokedAt = new Date();

        //tạo token mới
        const newPayload = {sub:payload.sub, username:payload.username };
        const newAccessToken = signAccessToken(newPayload);
        res.cookie(process.env.COOKIE_NAME_ACCESS, newAccessToken, accessCookieOpts);

        const jti = uuidv4();
        const newRefreshToken = signRefreshToken(newPayload,jti);
        const decode = jwt.decode(newRefreshToken);
        const expMs = decode.exp * 1000;

        user.refreshTokens.push({
            jti,
            hash: hashToken(newRefreshToken),
            exp: new Date(expMs)
        });
        await user.save();
        res.cookie(process.env.COOKIE_NAME_REFRESH, newRefreshToken, refreshCookieOpts);
        return res.status(200).json('Refresh token thành công===========>>>>');
    } catch(error){
        return res.status(403).json({message:'Lỗi hệ thống khi refresh token'});
    }
}

exports.logout = async (req,res) => {
    const token = req.cookies[process.env.COOKIE_NAME_REFRESH];
    res.clearCookie(process.env.COOKIE_NAME_REFRESH, refreshCookieOpts);
    res.clearCookie(process.env.COOKIE_NAME_ACCESS, accessCookieOpts);
    if(token){
        try{
            const decode = verifyRefreshToken(token);
            const user = await User.findById(decode.sub);
            const hashedToken = hashToken(token);
            const record = user.refreshTokens.find(rt => rt.hash === hashedToken && !rt.revokeAt);
            if(record){
                record.revokedAt = new Date();
            }
            user.save();
        } catch(error){

        }
    }
    return res.status(200).json({message:'Đã đăng xuất'});
}