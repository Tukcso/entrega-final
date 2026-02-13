import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import config from './config/config.js';

const PRIVATE_KEY = "CoderKeySecret"; 

const transport = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: config.emailUser,
        pass: config.emailPass
    }
});


export const createHash = (password) => {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(10));
};


export const isValidPassword = (user, password) => {
    return bcrypt.compareSync(password, user.password);
};


export const generateToken = (user) => {
    return jwt.sign({ id: user._id, email: user.email, role: user.role }, PRIVATE_KEY, { expiresIn: '24h' });
};


export const sendRecoveryMail = async (email, token) => {
    const link = `http://localhost:${config.port}/api/sessions/reset-password/${token}`;
    
    // Guardamos el resultado del envío en una variable
    const info = await transport.sendMail({
        from: config.emailUser,
        to: email,
        subject: 'Recuperación de Contraseña',
        html: `<div>
                <h1>Restablecer tu contraseña</h1>
                <p>Haz clic en el siguiente enlace para cambiar tu contraseña. Expirará en 1 hora.</p>
                <a href="${link}">Restablecer Contraseña</a>
               </div>`
    });

    // Esta línea es clave: imprimirá en la consola el link para ver el correo falso
    console.log("Correo de recuperación enviado. URL para verlo: ", nodemailer.getTestMessageUrl(info));
};

export { PRIVATE_KEY };