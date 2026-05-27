const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const File = require('../models/File');
const ShareHistory = require('../models/ShareHistory');
const ShareGroup = require('../models/ShareGroup');
const AuditLog = require('../models/AuditLog');
const { sendAccountDeletionNotification } = require('../utils/emailService');
const DeletedAccount = require('../models/DeletedAccount');


// Register
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword, role: role || 'user' });
        res.status(201).json({ message: 'User registered successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid email or password' });
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid email or password' });
        const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.status(200).json({ message: 'Login successful', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Name
const updateName = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name || name.trim() === '') return res.status(400).json({ message: 'Name cannot be empty' });
        const user = await User.findByIdAndUpdate(req.user.id, { name: name.trim() }, { new: true }).select('-password');
        res.status(200).json({ message: 'Name updated successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Password
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        if (newPassword !== confirmPassword) return res.status(400).json({ message: 'New passwords do not match' });
        if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
        const user = await User.findById(req.user.id);
        const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordCorrect) return res.status(400).json({ message: 'Current password is incorrect' });
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Check if account can be deleted
// Block if user has active shares (not expired, not revoked)
const checkDeleteEligibility = async (req, res) => {
    try {
        const userId = req.user.id;
        const now = new Date();

        const activeShares = await ShareHistory.find({
            owner: userId,
            isRevoked: false,
            $or: [
                { expiryDate: null },
                { expiryDate: { $gt: now } }
            ]
        });

        if (activeShares.length > 0) {
            return res.status(200).json({
                canDelete: false,
                reason: `You have ${activeShares.length} active shared file(s) that have not expired yet. Please wait for them to expire or revoke access before deleting your account.`,
                activeShareCount: activeShares.length
            });
        }

        res.status(200).json({ canDelete: true, activeShareCount: 0 });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete Account
const deleteAccount = async (req, res) => {
    try {
        const { password, reason } = req.body;
        const userId = req.user.id;
        const now = new Date();

        // 1. Verify password
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) return res.status(400).json({ message: 'Incorrect password' });

        // 2. Check for active shares — block deletion if any exist
        const activeShares = await ShareHistory.find({
            owner: userId,
            isRevoked: false,
            $or: [
                { expiryDate: null },
                { expiryDate: { $gt: now } }
            ]
        });

        if (activeShares.length > 0) {
            return res.status(400).json({
                message: `Cannot delete account. You have ${activeShares.length} active shared file(s). Please wait for them to expire or revoke access first.`
            });
        }

        // 3. Get all user files
        const userFiles = await File.find({ owner: userId });
        const fileIds = userFiles.map(f => f._id);

        // 4. Count before deleting (for admin report)
        const filesDeleted = userFiles.length
        const sharesDeleted = await ShareHistory.countDocuments({ owner: userId })

        // 5. Delete everything
        await AuditLog.deleteMany({ fileId: { $in: fileIds } });
        await ShareHistory.deleteMany({ owner: userId });
        await ShareGroup.deleteMany({ owner: userId });
        await File.deleteMany({ owner: userId });
        await User.findByIdAndDelete(userId);

        console.log(`Account deleted: ${user.email} | Reason: ${reason}`);

        // 6. Save deletion record to DB for Admin Panel
        await DeletedAccount.create({
            userName: user.name,
            userEmail: user.email,
            reason: reason || 'No reason provided',
            filesDeleted,
            sharesDeleted
        });

        // 7. Notify admin by email
        await sendAccountDeletionNotification({
            userName: user.name,
            userEmail: user.email,
            reason: reason || 'No reason provided',
            filesDeleted,
            sharesDeleted
        });

        res.status(200).json({ message: 'Account deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { register, login, updateName, updatePassword, checkDeleteEligibility, deleteAccount };