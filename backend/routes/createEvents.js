const express = require('express');
const route = express.Router();
const { createevent } = require('../controllers/createevent')
const { requireTeacher } = require('../middleware/auth')

route
    .post('/createevent', requireTeacher, createevent)


module.exports = route;