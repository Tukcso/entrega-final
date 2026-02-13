import { Router } from 'express';
import cartModel from '../models/cartModel.js'; // Ajusta la ruta si es distinta
import productModel from '../models/productModel.js'; // Ajusta la ruta si es distinta
import ticketModel from '../models/ticket.model.js';
import passport from 'passport';
import { authorizeRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint de compra - Protegido: Solo usuarios logueados con rol 'user'
router.post('/:cid/purchase', passport.authenticate('jwt', { session: false }), authorizeRole(['user']), async (req, res) => {
    try {
        const cartId = req.params.cid;
        const cart = await cartModel.findById(cartId);
        
        if (!cart) return res.status(404).send({ status: "error", error: "Carrito no encontrado" });

        let totalAmount = 0;
        let outOfStock = [];
        let purchasedProducts = [];

        // 1. Verificación de Stock
        for (const item of cart.products) {
            const product = await productModel.findById(item.product);
            
            if (product && product.stock >= item.quantity) {
                
                product.stock -= item.quantity;
                await product.save();
                totalAmount += (product.price * item.quantity);
                purchasedProducts.push(item.product);
            } else {
                
                outOfStock.push(item);
            }
        }

        
        let ticket = null;
        if (purchasedProducts.length > 0) {
            ticket = await ticketModel.create({
                amount: totalAmount,
                purchaser: req.user.email 
            });
        }

        
        cart.products = outOfStock;
        await cart.save();

        // 4. Respuesta al cliente
        if (outOfStock.length > 0) {
            return res.status(206).send({ 
                status: "partial_success", 
                message: "Algunos productos no tenían stock suficiente",
                ticket,
                outOfStockProducts: outOfStock
            });
        }

        res.send({ status: "success", message: "Compra completada con éxito", ticket });

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

export default router;