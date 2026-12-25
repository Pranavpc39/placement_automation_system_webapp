// Loads .env first: app.js reads settings such as CORS_ORIGINS when imported
import "dotenv/config";
import colors from "colors";
// when not working with react need to use .js extension for java-script files other than npm modules
import connectDB from "./config/db.js";
import app from "./app.js";

connectDB();

const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(
    `Express listening on Port: ${PORT} in ${process.env.NODE_ENV} mode`.magenta
      .italic
  );
});
