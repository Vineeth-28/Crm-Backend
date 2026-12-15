import express, { Express, Request, Response } from "express";
import cors from "cors";
import { StatusCodes } from "http-status-codes";
import { PORT } from "./config/server.config.js";
import v1router from "./routes/v1/index.js";
import { AppError, InternalServerError } from "./errors/app.error.js";

//  import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", v1router);

app.get("/ping", (req: Request, res: Response) => {
  return res.status(StatusCodes.OK).json({
    success: true,
    data: { id: 1, name: "Vineet" },
  });
});

app.use((_req: Request, res: Response) => {
  return res.status(StatusCodes.NOT_FOUND).json({
    success: false,
    message: "Route not found",
    data: null,
    error: { message: "The requested endpoint does not exist" },
  });
});

app.use(
  (
    error: unknown,
    _req: Request,
    res: Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: null,
        error: { message: error.message },
      });
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "type" in error &&
      error.type === "entity.parse.failed"
    ) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Invalid JSON request body",
        data: null,
        error: { message: "Request body contains malformed JSON" },
      });
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: "A user with this email already exists",
        data: null,
        error: { message: "A user with this email already exists" },
      });
    }

    console.error("Unhandled server error", error);
    const internalError = new InternalServerError();
    return res.status(internalError.statusCode).json({
      success: false,
      message: internalError.message,
      data: null,
      error: { message: internalError.message },
    });
  },
);

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);

// const newUser = await prisma.user.create({
//     data: {
//       email: "alex@example.com",
//       name: "Alex",
//       password: "hashed_password_here", // Remember to hash passwords (e.g., with bcrypt)
//       // roles is optional because it defaults to [USER], or you can pass:
//       // roles: [Role.USER, Role.ADMIN],
//     },
//   });
//   console.log("Created user:", newUser);
})
