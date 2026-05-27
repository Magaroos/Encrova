const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
    uploadFile,
    getMyFiles,
    shareFile,
    downloadFile,
    deleteFile,
    getSharedWithMe,
    getFileLogs,
    getAllLogs,
    getAdminStats,
    getDashboardStats,
    getFileInfo,
    revokeAccess,
    getDownloadHistory,
    getShareHistory,
    shareFileGroup,
    getGroupsSharedWithMe,
    downloadGroup,
    getMyGroups,
    revokeGroup,
    revokeFileFromGroup
} = require('../controllers/fileController')

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/upload', protect, upload.array('files', 10), uploadFile);
router.get('/myfiles', protect, getMyFiles);
router.post('/share', protect, shareFile);
router.post('/download/:fileId', protect, downloadFile);
router.delete('/:fileId', protect, deleteFile);
router.get('/sharedwithme', protect, getSharedWithMe);
router.get('/logs/:fileId', protect, getFileLogs);
router.get('/admin/logs', protect, adminOnly, getAllLogs);
router.get('/admin/stats', protect, adminOnly, getAdminStats);
router.get('/stats', protect, getDashboardStats)
router.get('/info/:fileId', getFileInfo)
router.post('/revoke/:fileId', protect, revokeAccess)
router.get('/downloadhistory', protect, getDownloadHistory)
router.get('/sharehistory', protect, getShareHistory)
router.post('/sharegroup', protect, shareFileGroup)
router.get('/groupssharedwithme', protect, getGroupsSharedWithMe)
router.post('/downloadgroup/:groupId', protect, downloadGroup)
router.get('/mygroups', protect, getMyGroups)
router.post('/revokegroup/:groupId', protect, revokeGroup)
router.post('/revokefilefromgroup/:groupId/:fileId', protect, revokeFileFromGroup)

module.exports = router;