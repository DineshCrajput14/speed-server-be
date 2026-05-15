const app = require("./server");
require("dotenv").config();
const http = require("http");

const PORT = process.env.PORT || 8800;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
