import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import path from 'path';
import bodyParser from "body-parser";

const app = express();


app.use(helmet());
app.use(compression());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(bodyParser.urlencoded())

app.use(bodyParser.json())

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));

app.use(express.json({ limit: "100mb" }));


export default app;