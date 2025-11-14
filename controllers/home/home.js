const { authenToken } = require('../../middleware/auth');
exports.render_view_dashboard = (req, res) => {
    return res.render('pages/dashboard/dashboard', {username: req.user.username});
}
exports.render_view_events = (req, res) => {
    return res.render('pages/events/events');
}
exports.render_view_assignment = (req, res) => {
    return res.render('pages/assignment/assignment');
}
exports.render_view_department = (req, res) => {
    return res.render('pages/department/department');
}
exports.render_view_employee_list = (req, res) => {
    return res.render('pages/employeeList/employeeList');
}
exports.render_view_reports = (req, res) => {
    return res.render('pages/reports/reports');
}
exports.render_view_settings = (req, res) => {
    return res.render('pages/settings/settings');
}
exports.render_view_profile = (req, res) => {
    return res.render('pages/profile/profile');
}