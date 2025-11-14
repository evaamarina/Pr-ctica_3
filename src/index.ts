import express, { Request, Response, NextFunction} from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectToMongoDB } from "./mongo";

import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";
import cartRoutes from "./routes/cart";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// JSON inválido
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  return res.status(400).send("Invalid JSON body");
});


connectToMongoDB();

// Rutas
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);


//ruta no existente middleware
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});



app.listen(process.env.PORT, () => {
  console.log("Servidor activo en puerto " + process.env.PORT);
});
