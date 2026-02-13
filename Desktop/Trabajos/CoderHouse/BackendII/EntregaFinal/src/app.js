import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from 'passport'; 

import config from './config/config.js'; 

import usersRouter from './routes/userRouter.js'; 
import sessionsRouter from './routes/sessions.router.js'; 
import initializePassport from './config/passport.config.js'; 

import cartsRouter from './routes/carts.router.js';
import productsRouter from './routes/products.router.js';

const app = express();

const PORT = config.port || 8080; 

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); 
app.use('/api/carts', cartsRouter);
app.use('/api/products', productsRouter);

initializePassport(); 
app.use(passport.initialize()); 

// 3. Pasamos la URL directamente desde el config
console.log("Revisando URL de Mongo:", config.mongoUrl);
mongoose.connect(config.mongoUrl)
    .then(() => console.log("Conectado a Atlas (Nube)"))
    .catch(e => console.error("Error de conexión:", e));

app.use('/api/users', usersRouter);
app.use('/api/sessions', sessionsRouter); 

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});