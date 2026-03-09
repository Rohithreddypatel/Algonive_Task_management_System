const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.use(protect);

// POST /api/teams - Create a team
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Team name is required' });

    const team = await Team.create({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });

    // Assign team to the creator
    await User.findByIdAndUpdate(req.user._id, { team: team._id, role: 'admin' });

    await team.populate('members.user', 'name email avatar');
    res.status(201).json({ team });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/teams/my - Get user's team
router.get('/my', async (req, res) => {
  try {
    if (!req.user.team) return res.status(404).json({ message: 'Not part of a team' });

    const team = await Team.findById(req.user.team)
      .populate('members.user', 'name email avatar lastSeen')
      .populate('owner', 'name email avatar');

    res.json({ team });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/teams/join - Join team via invite code
router.post('/join', async (req, res) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode) return res.status(400).json({ message: 'Invite code required' });

    const team = await Team.findOne({ inviteCode: inviteCode.toUpperCase() });
    if (!team) return res.status(404).json({ message: 'Invalid invite code' });

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) return res.status(400).json({ message: 'Already a team member' });

    team.members.push({ user: req.user._id, role: 'member' });
    await team.save();

    await User.findByIdAndUpdate(req.user._id, { team: team._id });

    await team.populate('members.user', 'name email avatar');
    res.json({ team });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/teams/leave - Leave a team
router.delete('/leave', async (req, res) => {
  try {
    if (!req.user.team) return res.status(400).json({ message: 'Not part of a team' });

    const team = await Team.findById(req.user.team);
    if (!team) return res.status(404).json({ message: 'Team not found' });

    if (team.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Team owner cannot leave. Transfer ownership or delete the team.' });
    }

    team.members = team.members.filter(
      (m) => m.user.toString() !== req.user._id.toString()
    );
    await team.save();

    await User.findByIdAndUpdate(req.user._id, { team: null, role: 'member' });
    res.json({ message: 'Left team successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/teams/members - Get team members list
router.get('/members', async (req, res) => {
  try {
    if (!req.user.team) return res.json({ members: [] });

    const team = await Team.findById(req.user.team).populate(
      'members.user',
      'name email avatar lastSeen role'
    );

    res.json({ members: team.members });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
