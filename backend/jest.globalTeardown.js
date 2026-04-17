module.exports = async () => {
  await global.__MONGOINSTANCE__.stop();
};
