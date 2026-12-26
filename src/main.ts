import express from "express";
import globalErrorMiddleware from "./Middleware/error.middleware";
import authRouter from "./Module/Authentication/auth.controller";
import NotFoundMiddleware from "./Middleware/notFound.middleware";
import { port } from "./config.service";
import { bootstrapDB } from "./DB/connectionDB";
// import * as config from "./config.service";

const app = express();

const bootstrap = async () => {
  // connect to database
  await bootstrapDB(app, port);

  // logger middleware

  // middlewares
  app.use(express.json());
  //   app.use(express.json(), cors(), helmet());

  // rate limit middleware
  // app.use(rateLimitMiddleware());

  // Routes
  app.use("/auth", authRouter);

  // Home route
  app.get("/", (req, res) => {
    res.send("Welcome to the Social App API");
  });

  //   // 404 route
  app.use("{/*demo}", NotFoundMiddleware);

  // global error handler
  app.use(globalErrorMiddleware);

  // start server
  // app.listen(port, () => {
  //   console.log(`app listening on port ${port}`);
  // });
};

bootstrap();
export default bootstrap;
