const express = require('express');
const multer = require('multer');
const path = require('path');
const {auth, adminAuth} = require('../middleware/auth');

const {
    uploadChart,
    getUserCharts,
    getAllCharts,
    deleteChart
} = require('../controllers/chartController');
const { route } = require('./auth');

const router = express.Router();

// configuring the multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads")); 
    },
    filename: (req, file, cb) => {
         cb(null, `${Date.now()}--${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['.xlsx', '.xls'];
        const fileExt = path.extname(file.originalname).toLowerCase();

        if(allowedTypes.includes(fileExt)){
            cb(null, true);
        } else{
            cb(new Error('Only excel files are allowed'), false);
        }
    },

    limits : {fileSize: 10 * 1024 * 1024}
});


router.post('/upload', auth, upload.single('excelFile'), uploadChart);
router.get('/my-charts', auth, getUserCharts);
router.get('/all', auth, adminAuth, getAllCharts);
router.delete('/:id', auth, deleteChart);

module.exports = router;