const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const signAccessToken = (payload) => {
    return jwt.sign(payload,process.env.ACCESS_TOKEN_SECRET,{ expiresIn: process.env.ACCESS_TOKEN_TTL });
};

const verifyAccessToken = (token) => {
    return jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
};

const signRefreshToken = (payload,jti) => {
    return jwt.sign( {...payload,jti} , process.env.REFRESH_TOKEN_SECRET , { expiresIn: process.env.REFRESH_TOKEN_TTL });

};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
};

const hashToken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken, hashToken};