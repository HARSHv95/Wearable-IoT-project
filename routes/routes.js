const express = require('express');
const router = express.Router();
const { RegisterUser, loginFunction, getLatestStats, getAdminStats, getPastStats, storeVitals, storeMenstrualTrack, addAccessUser, updateStats, superAdminStats,getAllPrevMensesStats} = require('../controller/controller');
const loginMiddleware = require('../middlewares/loginmiddleware');
const adminMiddleware = require('../middlewares/adminmiddleware');
const superadminMiddleware = require('../middlewares/superadminmiddleware');

router.post('/register', RegisterUser); 
router.post('/login', loginFunction);
router.get('/admin/stats', loginMiddleware, adminMiddleware, getAdminStats);
router.get('/stats/latest', loginMiddleware, getLatestStats);
router.get('/stats/past', loginMiddleware, getPastStats);
router.post('/store/vitals', loginMiddleware, storeVitals);
router.post('/add/accessUsers', loginMiddleware, addAccessUser);
router.post('/store/menstrualTrack', loginMiddleware, storeMenstrualTrack);
router.put('/stats/update', loginMiddleware,updateStats);
router.get('/superadmin/stats', loginMiddleware, superadminMiddleware, superAdminStats);
router.get('/stats/mensesTrack', loginMiddleware, getAllPrevMensesStats);

module.exports = router;