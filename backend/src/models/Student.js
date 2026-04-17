'use strict';
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const SALT_ROUNDS = 12;

const studentSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/@rvu\.edu\.in$/, 'Email must be an @rvu.edu.in address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,          // never returned by default
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      match: [/^\+91[6-9]\d{9}$/, 'Phone must be a valid Indian mobile in E.164 format'],
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['student'],
      default: 'student',
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    usn: {
      type: String,
      required: [true, 'USN is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
      uppercase: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Derive department from branch before saving
studentSchema.pre('save', function (next) {
  if (!this.department && this.branch) {
    this.department = this.branch;
  }
  next();
});

// Hash password before saving if it has been modified
studentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  next();
});

// Hash password on findOneAndUpdate if password is in the update
studentSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  const newPassword = update.$set && update.$set.password;
  if (newPassword) {
    update.$set.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
  }
  next();
});

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;
