
import { Router } from 'express';
import userModel from '../models/userModel.js';
import { createHash, isValidPassword, generateToken, sendRecoveryMail } from '../utils.js';
import passport from 'passport';
import UserRepository from '../repositories/user.repository.js';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';

const userRepository = new UserRepository();
const router = Router();

// REGISTER
router.post('/register', async (req, res) => {
    const { first_name, last_name, email, age, password } = req.body;
    try {
        const exists = await userModel.findOne({ email });
        if (exists) return res.status(400).send({ status: "error", error: "El usuario ya existe" });
        
        const newUser = {
            first_name,
            last_name,
            email,
            age,
            password: createHash(password),
            role: 'user'
        };
        
        const result = await userModel.create(newUser);
        const token = generateToken(result);

        res.cookie('jwtCookie', token, { maxAge: 900000, httpOnly: true })
           .send({ status: "success", payload: result });

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.status(400).send({ status: "error", error: "Credenciales inválidas" });

        if (!isValidPassword(user, password)) return res.status(403).send({ status: "error", error: "Contraseña incorrecta" });

        const token = generateToken(user);
        
        res.cookie('jwtCookie', token, { maxAge: 900000, httpOnly: true })
           .send({ status: "success", message: "Logueado correctamente" });

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

// Solicitar recuperación
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    const user = await userRepository.getUserByEmail(email);
    if (!user) return res.status(404).send({ status: "error", error: "Usuario no encontrado" });

    //válido por 1 hora
    const recoveryToken = jwt.sign({ email }, config.jwtSecret, { expiresIn: '1h' });
    
    await sendRecoveryMail(email, recoveryToken);
    res.send({ status: "success", message: "Correo de recuperación enviado" });
});

// Procesar nueva contraseña
router.post('/reset-password/:token', async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        const user = await userRepository.getUserByEmail(decoded.email);

        if (isValidPassword(user, newPassword)) {
            return res.status(400).send({ status: "error", error: "No puedes usar la misma contraseña anterior" });
        }

        const hashedPass = createHash(newPassword);
        await userRepository.updatePassword(decoded.email, hashedPass);

        res.send({ status: "success", message: "Contraseña actualizada correctamente" });
    } catch (error) {
        res.status(400).send({ status: "error", error: "Token inválido o expirado. Solicita uno nuevo." });
    }
});

router.get('/current', passport.authenticate('jwt', { session: false }), (req, res) => {
    const safeUser = userRepository.getCurrentUser(req.user);
    res.send({ status: "success", payload: safeUser });
});
export default router;