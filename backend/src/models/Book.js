'use strict';
const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    author: {
      type: String,
      trim: true,
      default: null,
    },
    isbn: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,   // allows multiple null values
      default: null,
    },
    totalCopies: {
      type: Number,
      required: [true, 'Total copies is required'],
      min: [0, 'Total copies cannot be negative'],
      default: 1,
    },
    availableCopies: {
      type: Number,
      required: [true, 'Available copies is required'],
      min: [0, 'Available copies cannot be negative'],
      default: 1,
    },
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', author: 'text', isbn: 1 });

const Book = mongoose.model('Book', bookSchema);
module.exports = Book;
