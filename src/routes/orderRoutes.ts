import { Router } from 'express';
import { createOrder, getOrders } from '../controllers/orderController.js';

const router = Router();

// Endpoint to fetch all orders (for Admin Dashboard)
router.get('/', getOrders);

// Endpoint to submit a new order (from Landing Page)
router.post('/', createOrder);

export default router;
