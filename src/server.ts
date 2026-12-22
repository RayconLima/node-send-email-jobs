import "reflect-metadata";
import 'dotenv/config';
import './database';
import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import swaggerUi from "swagger-ui-express";
import swaggerFile from "./swagger.json";

import cors from 'cors';
import express from 'express';
import { route } from './routes';
import { routesUsers } from './modules/users/routes';
import { mailQueue } from "./queues/mailQueue";

const port  = 3333 || process.env.PORT;
const app   = express();
const serverAdapter = new ExpressAdapter();

serverAdapter.setBasePath("/admin/queues");
createBullBoard({
  queues: [new BullAdapter(mailQueue)],
  serverAdapter,
});

app.use(cors())
app.use(express.json());
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));
app.use("/admin/queues", serverAdapter.getRouter());
app.use(route);

app.listen(port, () => {
  console.log(`Running on port ${port}.`)
  console.log(`For the UI, open http://localhost:${port}/admin/queues.`)
  console.log(`Make sure Redis is running on port ${process.env.REDIS_PORT} by default.`)
});

export { app }