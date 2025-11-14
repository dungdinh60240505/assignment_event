const express = require('express');
const { authenToken } = require('../middleware/auth');
const router = express.Router();

const home = require('../controllers/home/home');
const user = require('../controllers/user/user');

router.get("/", user.render_view_login);
router.get("/register", user.render_view_register);
router.get("/login", user.render_view_login);
router.post("/login", user.login);
router.post("/register", user.register);
router.post("/logout", user.logout);
//ban đầu không có token hoặc token không hợp lệ sẽ vào site login trước
//nếu chưa có tài khoản thì chọn đăng kí, vào site đăng kí

router.get("/home", authenToken, home.render_view_dashboard);
router.get("/dashboard", authenToken, home.render_view_dashboard);
router.get("/events", authenToken, home.render_view_events);
router.get("/assignment", authenToken, home.render_view_assignment);
router.get("/department", authenToken, home.render_view_department);
router.get("/employee-list", authenToken, home.render_view_employee_list);
router.get("/reports", authenToken, home.render_view_reports);
router.get("/settings", authenToken, home.render_view_settings);
router.get("/profile", authenToken, home.render_view_profile);

//refresh token
router.post("/auth/refresh", user.refreshToken);

module.exports = router;