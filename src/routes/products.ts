import { Router } from "express";
import { getDB } from "../mongo";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";
import { ObjectId } from "mongodb";

const router = Router();

type Product = {
    _id?: ObjectId,
    name: string,
    description?: string,
    price: number,
    stock: number,
    createdAt: Date
};


const coleccion = () => getDB().collection<Product>("products");

//get
router.get("/", async (req, res) => {
    try {
        const allProducts = await coleccion().find().toArray();
        return res.status(200).json(allProducts);

    } catch (err) {
        console.error("Error en GET PRODUCTS:", err);
    }
});

//post
router.post("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        const { name, description, price, stock } = req.body as Product;
        const products = coleccion();

        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({ message: "Incompleto" });
        }

        if (typeof price !== "number" || price <= 0) {
            return res.status(400).json({ message: "El precio tiene que ser mayor a 0" });
        }

        if (typeof stock !== "number" || stock < 0) {
            return res.status(400).json({ message: "El stock tinee que ser mayor a 0" });
        }

        const newProduct: Product = {
            name,
            description,
            price,
            stock,
            createdAt: new Date()
        };

        const insert = await products.insertOne(newProduct);

        return res.status(201).json({
            _id: insert.insertedId,
            ...newProduct
        });

    } catch (err) {
        console.error("Error en CREATE PRODUCT:", err);
    }
});

export default router;
