const express = require('express');
const route = express.Router();
const { allVotes, createVote, deleteVote, getVoteById, createVoteAnswer } = require('../controllers/votes');
const { requireTeacher } = require('../middleware/auth');

route
    .get('/api/votes', allVotes)
    .post('/api/votes', requireTeacher, createVote)
    .delete('/api/votes/:id', requireTeacher, deleteVote)
    .get('/api/votes/:id', getVoteById)
    .post('/api/votes/:id', createVoteAnswer)

module.exports = route;
