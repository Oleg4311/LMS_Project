const { Router } = require ('express')
const fileMiddleware = require('../middleware/file')
const { UserInfo } = require("../db/models");

const router = Router ()

router.post('/uploadavatar', fileMiddleware.single('avatar'), async (req,res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'PNG or JPEG image is required' })
    }
    try {
        await UserInfo.update(
            { photo: req.file.filename },
            { where: { user_id: req.session.currentUserId } },
        )
        res.json(req.file.filename)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Upload failed' })
    }
})

module.exports = router
