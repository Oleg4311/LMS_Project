const { Router } = require ('express')
const fileMiddleware = require('../middleware/filelectures')
const { requireTeacher } = require('../middleware/auth')
const { Lecture, File } = require("../db/models");

const router = Router ()

router.post('/uploadfile', requireTeacher, fileMiddleware.array('file',2), async (req,res) => {
    try {
        const lecture = await Lecture.create(
            { name: req.body.name, user_id: req.session.currentUserId, group_id: req.body.group_id }
        );
        const files = (req.files || []).map(item => ({
            name: item.filename,
            type: item.mimetype,
            description: req.body.name,
            url: req.body.url,
            lectures_id: lecture.id
        }))
        await File.bulkCreate(files);
        res.status(201).json({ id: lecture.id })
    } catch (error) {
        console.log(error)
        res.status(400).json({ message: 'Could not create lecture' })
    }
})

module.exports = router
