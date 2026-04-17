'use strict';
const mongoose = require('mongoose');

const entryLogSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
    entryTime: {
      type: Date,
      required: [true, 'Entry time is required'],
      default: Date.now,
    },
    exitTime: {
      type: Date,
      default: null,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Recording staff ID is required'],
    },
  },
  { timestamps: true }
);

// Index for efficient querying by student and active session status
entryLogSchema.index({ studentId: 1, exitTime: 1 });
entryLogSchema.index({ entryTime: 1 });

const EntryLog = mongoose.model('EntryLog', entryLogSchema);
module.exports = EntryLog;
