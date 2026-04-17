'use strict';

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

function getStartOfDay(date) {
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function getEndOfDay(date) {
  const d = date ? new Date(date) : new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

function calcDurationMinutes(entryTime, exitTime) {
  return Math.round((new Date(exitTime) - new Date(entryTime)) / MS_PER_MINUTE);
}

module.exports = {
  getStartOfDay,
  getEndOfDay,
  calcDurationMinutes,
  MS_PER_MINUTE,
  MS_PER_HOUR,
  MS_PER_DAY,
};
