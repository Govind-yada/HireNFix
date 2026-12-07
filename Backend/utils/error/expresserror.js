class ExpressError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.statusCode = status;
    this.message = message;
  }
}

module.exports = ExpressError;