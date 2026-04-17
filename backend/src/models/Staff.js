'use strict';
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const SALT_ROUNDS = 12;

const staffSchema = new mongoose.Schema(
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
      select: false,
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
      enum: ['staff'],
      default: 'staff',
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    staffId: {
      type: String,
      required: [true, 'Staff ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^RVU-[A-Z]+-\d{3}$/, 'Staff ID format must be RVU-XXX-000 (e.g. RVU-LIB-001)'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Hash password before saving if it has been modified
staffSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  next();
});

// Hash password on findOneAndUpdate if password is in the update
staffSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  const newPassword = update.$set && update.$set.password;
  if (newPassword) {
    update.$set.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
  }
  next();
});

const Staff = mongoose.model('Staff', staffSchema);
module.exports = Staff;
