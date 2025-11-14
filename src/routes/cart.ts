import { Router } from "express";
import { getDB } from "../mongo";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";
import { ObjectId } from "mongodb";

const router = Router();

// array de items necesario para cart
type CartItem = {
    productId: string,
    quantity: number
};

type Cart = {
    _id?: ObjectId,
    userId: string,
    items: CartItem[]
};

const coleccionCarts = () => getDB().collection<Cart>("carts");
const coleccionProducts = () => getDB().collection("products");

//put
router.put("/add", verifyToken, async (req: AuthRequest, res) => {
    try {
        const userId = (req.user as any).id;

        const { productId, quantity } = req.body as CartItem;

        if (!productId || !quantity) {
            return res.status(400).json({ message: "Incompleto" });
        }

        const products = coleccionProducts();
        const product = await products.findOne({ _id: new ObjectId(productId) });
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stock < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        const carts = coleccionCarts();
        const cart = await carts.findOne({ userId });

        if (!cart) {
            const newCart: Cart = {
                userId,
                items: [{ productId, quantity }]
            };

            await carts.insertOne(newCart);
        } else {
            await carts.updateOne(
                { userId },
                { $push: { items: { productId, quantity } } }
            );
        }

        return res.status(200).json({ message: "Updated cart" });

    } catch (err) {
        console.error("Error en ADD CART:", err);
    }
});

//get
router.get("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        const userId = (req.user as any).id;

        const carts = coleccionCarts();
        const cart = await carts.findOne({ userId });

        if (!cart) {
            return res.json({ items: [] });
        }

        return res.json(cart);

    } catch (err) {
        console.error("Error en GET CART:", err);
    }
});

export default router;
