const path = require('path')
const multer = require('multer')
const { FILES_DIR, decodeOriginalName } = require('../utils/files')

const storage = multer.diskStorage({
    destination(req,file,cb){
        cb(null, FILES_DIR)
    },
    filename(req,file,cb){
        file.originalname = path.basename(decodeOriginalName(file.originalname))
        cb(null, file.originalname)
    }
})

const types = ['application/pdf','application/zip','application/x-zip-compressed','application/vnd.rar']

const fileFilter = (req,file,cb) => {
    cb(null, types.includes(file.mimetype))
}

module.exports = multer({storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 }})
