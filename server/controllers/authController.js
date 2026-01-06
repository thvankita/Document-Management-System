import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ===== Signup (Secretary, NSL, GA, QoS) =====
const signup = async (req, res) => {
  console.log("📥 [Signup Attempt] Body:", req.body);

  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      console.log("❌ [Signup] Missing fields");
      return res.status(400).json({
        success: false,
        error: 'All fields (name, email, password, role) are required',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("❌ [Signup] Email already in use:", email);
      return res.status(400).json({ success: false, error: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ name, email, password: hashedPassword, role });

    await newUser.save();
    console.log("✅ [Signup] User created:", newUser.email);

    const token = jwt.sign({ _id: newUser._id }, process.env.JWT_KEY, {
      expiresIn: '10d',
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error('🔥 [Signup Error]', err);
    res.status(500).json({ success: false, error: err.message || 'Server error' });
  }
};

// ===== Login (Secretary & Divisions) =====
const login = async (req, res) => {
  console.log("📥 [Login Attempt] Body:", req.body);

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ [Login] User not found:", email);
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("❌ [Login] Incorrect password for:", email);
      return res.status(401).json({ success: false, error: 'Incorrect password' });
    }

    const token = jwt.sign({ _id: user._id }, process.env.JWT_KEY, {
      expiresIn: '10d',
    });

    console.log("✅ [Login] Successful for:", email);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('🔥 [Login Error]', err);
    res.status(500).json({ success: false, error: err.message || 'Server error' });
  }
};

export { signup, login };
