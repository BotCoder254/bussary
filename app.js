const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const session = require('express-session');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// EJS setup
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('layout', 'layouts/main');

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Basic session setup
app.use(
    session({
        secret: 'secret',
        resave: true,
        saveUninitialized: true
    })
);

// Simple message middleware
app.use((req, res, next) => {
    res.locals.success_msg = '';
    res.locals.error_msg = '';
    
    if (req.query.success) {
        res.locals.success_msg = decodeURIComponent(req.query.success);
    }
    if (req.query.error) {
        res.locals.error_msg = decodeURIComponent(req.query.error);
    }
    
    res.locals.user = req.session.user || null;
    next();
});

// Routes
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/admin', require('./routes/admin'));
app.use('/applications', require('./routes/applications'));

// Error handling
app.use((req, res, next) => {
    res.status(404).render('errors/404', { layout: 'layouts/error' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('errors/500', {
        layout: 'layouts/error',
        error: { message: 'Internal Server Error' }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));