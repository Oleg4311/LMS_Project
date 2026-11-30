const { FILES_DIR, safeFilePath } = require('../utils/files');

exports.downloadfile = async (req, res) => {
    const file = safeFilePath(FILES_DIR, req.params.id);
    if (!file) return res.status(400).json({ message: 'Bad file name' });
    res.download(file, (error) => {
        if (error && !res.headersSent) res.status(404).json({ message: 'File not found' });
    });
}
