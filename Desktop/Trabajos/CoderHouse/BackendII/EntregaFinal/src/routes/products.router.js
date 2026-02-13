import { Router } from 'express';
import productModel from '../models/productModel.js';
import passport from 'passport';
import { authorizeRole } from '../middlewares/auth.middleware.js';

const router = Router();

// GET: Todos pueden ver los productos
router.get('/', async (req, res) => {
    try {
        const products = await productModel.find();
        res.send({ status: "success", payload: products });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

// POST: Crear producto 
router.post('/', passport.authenticate('jwt', { session: false }), authorizeRole(['admin']), async (req, res) => {
    try {
        const result = await productModel.create(req.body);
        res.send({ status: "success", payload: result });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

// PUT: Actualizar producto (SOLO ADMIN)
router.put('/:pid', passport.authenticate('jwt', { session: false }), authorizeRole(['admin']), async (req, res) => {
    try {
        const { pid } = req.params;
        // El { new: true } es para que Mongoose devuelva el objeto ya actualizado
        const updatedProduct = await productModel.findByIdAndUpdate(pid, req.body, { new: true });
        
        if (!updatedProduct) return res.status(404).send({ status: "error", error: "Producto no encontrado" });
        res.send({ status: "success", payload: updatedProduct });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

// DELETE: Eliminar producto (SOLO ADMIN)
router.delete('/:pid', passport.authenticate('jwt', { session: false }), authorizeRole(['admin']), async (req, res) => {
    try {
        const { pid } = req.params;
        const deletedProduct = await productModel.findByIdAndDelete(pid);
        
        if (!deletedProduct) return res.status(404).send({ status: "error", error: "Producto no encontrado" });
        res.send({ status: "success", message: "Producto eliminado exitosamente" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

export default router;