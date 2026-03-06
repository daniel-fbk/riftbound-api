import express from "express";
import cardsRouter from "./routes/cards.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

// Routes
app.use("/cards", cardsRouter);

// Error handling
app.use(errorHandler);

export default app;
