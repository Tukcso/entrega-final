import mongoose from 'mongoose';

const cartCollection = 'carts';

const cartSchema = new mongoose.Schema({
    products: {
        type: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "products" 
                },
                quantity: {
                    type: Number,
                    default: 1,
                    required: true
                }
            }
        ],
        default: []
    }
});

// Middleware: Hace que al buscar un carrito, traiga los datos del producto automáticamente
cartSchema.pre('findOne', function () {
    this.populate('products.product');
});

const cartModel = mongoose.model(cartCollection, cartSchema);
export default cartModel;