const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
  getProfile,
  updateProfile
} = require('../controllers/UserController');

const router = express.Router();

// Profile routes (accessible by authenticated users)
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);

// Admin only routes
router.get('/', auth, adminAuth, getAllUsers);
router.get('/stats', auth, adminAuth, getUserStats);
router.get('/:id', auth, adminAuth, getUserById);
router.put('/:id', auth, adminAuth, updateUser);
router.delete('/:id', auth, adminAuth, deleteUser);

module.exports = router;