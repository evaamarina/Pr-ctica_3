import {Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB} from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const router = Router();
const SECRET = process.env.SECRET;

type User = {
    _id?: ObjectId,
    username: string,
    email: string,
    passwordHash: string,
    createdAt: Date
};

// coleccion de mi bd PruebaMongo
const coleccion = () => getDB().collection<User>("users");

//register
router.post("/register", async (req, res) => {
    try {
        // OJO: en el body viene "password", NO passwordHash
        const { username, email, password } = req.body;

        const users = coleccion();

        // obligatorios
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Incompleto" });
        }

        // validación email
        if (!email.includes("@") || !email.includes(".")) {
            return res.status(400).json({ message: "Email no válido" });
        }

        // existe ya el usuario
        const existing = await users.findOne({ email });
        if (existing) {
            return res.status(409).json({ message: "Ya existe un usuario con dicho email" });
        }

        // encriptar contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // usuario
        await users.insertOne({
            username,
            email,
            passwordHash,
            createdAt: new Date()
        });

        return res.status(201).json({ message: "User created" });

    } catch (err) {
        console.error("Error en REGISTER:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

//login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const users = coleccion();

        if (!email || !password) {
            return res.status(400).json({ message: "Incompleto" });
        }

        // buscar usuario por email
        const user = await users.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "Usuario not found" });
        }

        // comparar contraseñas 
        const passOk = await bcrypt.compare(password, user.passwordHash);
        if (!passOk) {
            return res.status(401).json({ message: "Token inválido" });
        }

        // crear token JWT
        const token = jwt.sign(
            { id: user._id?.toString(), email },
            SECRET as string,
            { expiresIn: "1h" }
        );

        return res.status(200).json({ token });

    } catch (err) {
        console.error("Error en LOGIN:", err);
    }
});

export default router;
