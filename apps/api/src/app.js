
// import express from "express";
// import cors from "cors";
// import helmet from "helmet";
// import authRoutes from "./routes/authRoutes.js";
// import { errorMiddleware } from "./middleware/errorMiddleware.js";

// const app = express();

// app.use(helmet());

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL || "http://localhost:3000",
//   })
// );

// app.use(express.json({ limit: "1mb" }));

// app.get("/api/health", (req, res) => {
//   res.status(200).json({ status: "ok" });
// });

// app.use("/api/auth", authRoutes);

// app.use((req, res) => {
//   res.status(404).json({ message: "Route not found" });
// });

// app.use(errorMiddleware);

// export default app;








import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import { errorMiddleware } from "./middleware/errorMiddleware.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use("/api/matches", matchRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

app.use(errorMiddleware);

export default app;
