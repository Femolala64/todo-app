const errorHandler = (err, req, res, next) => {
  console.log(error);
  if (err.code === 11000) {
    return res.redirect("/SignUp");
  }
  res.status(500).send("Something went wrong");
};

module.exports = errorHandler;
