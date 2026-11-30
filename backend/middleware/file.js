const multer = require('multer')
const { IMAGES_DIR } = require('../utils/files')

const extensions = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/jpg': '.jpg' }

const storage = multer.diskStorage({
    destination(req,file,cb){
        cb(null, IMAGES_DIR)
    },
    filename(req,file,cb){
        // имя и расширение задаёт сервер: нельзя перезаписать чужой файл или загрузить .html
        cb(null, `${req.session.currentUserId}-${Date.now()}${extensions[file.mimetype]}`)
    }
})

const fileFilter = (req,file,cb) => {
    cb(null, Object.prototype.hasOwnProperty.call(extensions, file.mimetype))
}

module.exports = multer({storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 }})
