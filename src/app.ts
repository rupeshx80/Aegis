import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import path from 'path';
import bodyParser from "body-parser";

import userRouter from "./users/routes/user.routes"
import jwksRouter from "./packages/identity/routes/keys.router"
const app = express();


app.use(helmet());
app.use(compression());
app.use(express.static('public'));

app.use(bodyParser.urlencoded({ extended: true }));



app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true,
}));


app.use(express.json({ limit: "100mb" }));

app.use("/api/v1/keys", jwksRouter);
app.use("/api/v1/users", userRouter)


export default app;