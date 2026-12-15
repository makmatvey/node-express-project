const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const publicPath = path.join(__dirname, "..", "public");

module.exports = { PORT, publicPath };
