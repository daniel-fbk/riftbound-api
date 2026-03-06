import app from "./app.js";
import { config } from "./config/config.js";

app.listen(Number(config.PORT), () => {
  console.log(`Server running on port http://localhost:${config.PORT}/cards`);
});
