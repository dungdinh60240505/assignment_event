const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const bodyParser = require('body-parser');
const logger = require('morgan');
const expressLayouts = require('express-ejs-layouts');
const port = 3000;
require('dotenv').config();
const app = express();
app.use(bodyParser.json({ limit: '50mb '}));
app.use(bodyParser.urlencoded({
    extended: true,
    limit: '50mb',
    parameterLimit: 10000
}))
app.use(cors());
app.use(
    session({
        secret: 'secretkeyString',
        resave: false,
        saveUninitialized: true,
        cookie: { maxAge: 1000 * 60 * 60 * 24, }
    })
)
app.use(cookieParser());
app.set('views', './views');
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layouts/main'); // đã cài default layout
app.use(express.static('public'));
app.use(express.static('upload'));
app.use(logger('dev'));

app.listen(port, () => {
    console.log(`Server dang lang nghe cong ${port}`);
})

require('./database/init');
require('./models/init_model');
const routers = require('./routers/index');
app.use(routers);