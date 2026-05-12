const bcrypt = require('bcryptjs');
const { AppDataSource } = require('../config/database');
const { User } = require('../entities/User');

const getUserRepository = () => AppDataSource.getRepository(User);

// POST /users — Create a new user
const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Name, email, and password are required',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Invalid email format',
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Password must be at least 6 characters',
      });
    }

    const userRepo = getUserRepository();

    // Check for duplicate email
    const existingUser = await userRepo.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A user with this email already exists',
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create and save user
    const newUser = userRepo.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    const savedUser = await userRepo.save(newUser);

    // Return user without password
    const { password: _, ...userWithoutPassword } = savedUser;
    return res.status(201).json({
      message: 'User created successfully',
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create user',
    });
  }
};

// GET /users — Fetch all users (JWT protected)
const getAllUsers = async (req, res) => {
  try {
    const userRepo = getUserRepository();
    const users = await userRepo.find({
      select: ['id', 'name', 'email', 'createdAt', 'updatedAt'],
      order: { createdAt: 'DESC' },
    });

    return res.status(200).json({
      message: 'Users fetched successfully',
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch users',
    });
  }
};

module.exports = { createUser, getAllUsers };
