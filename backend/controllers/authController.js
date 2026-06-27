const { User } = require('../models/index');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc  Register
// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role = 'candidate', companyName } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, role, companyName });

    sendEmail({
      to: email,
      subject: 'Welcome to Job Board!',
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#2563eb;">Welcome to Job Board, ${name}!</h2>
        <p>Your account has been created as a <strong>${role}</strong>.</p>
        <p>Start ${role === 'employer' ? 'posting jobs' : 'exploring opportunities'} today!</p>
      </div>`,
    }).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token: generateToken(user.id),
      user: { _id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.companyName },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Login
// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Please provide email and password' });

    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    res.json({
      success: true,
      token: generateToken(user.id),
      user: { _id: user.id, name: user.name, email: user.email, role: user.role, companyName: user.companyName, resume: user.resume },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get current user
// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
