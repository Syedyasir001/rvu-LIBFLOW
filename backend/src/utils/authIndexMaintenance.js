'use strict';

const Staff = require('../models/Staff');
const Student = require('../models/Student');

async function syncAuthIndexes() {
  // Reconcile schema indexes with MongoDB so legacy unique indexes, such as
  // an old `phone` constraint, do not keep breaking auth registration.
  await Promise.all([
    Staff.syncIndexes(),
    Student.syncIndexes(),
  ]);
}

module.exports = {
  syncAuthIndexes,
};
