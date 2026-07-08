import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

// Zod schema for validation
const orderSchema = z.object({
  customerName: z.string().min(2, "Name is too short"),
  phoneNumber: z.string().min(11, "Valid phone number is required"),
  whatsappNumber: z.string().optional(),
  district: z.string().optional(),
  fullAddress: z.string().min(5, "Address is required"),
  packageType: z.enum(['1kg', '2kg', '3kg', 'combo1', 'combo2']),
  paymentMethod: z.enum(['COD', 'BKASH']).default('COD'),
});

const pricingMap: Record<string, number> = {
  '1kg': 1190 + 130,
  '2kg': 2290 + 130,
  '3kg': 3300 + 130,
  'combo1': 1790 + 130,
  'combo2': 2190 + 130,
};

export const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate request body
    const validatedData = orderSchema.parse(req.body);

    const totalAmount = pricingMap[validatedData.packageType];

    // Save to database
    const newOrder = await prisma.order.create({
      data: {
        customerName: validatedData.customerName,
        phoneNumber: validatedData.phoneNumber,
        whatsappNumber: validatedData.whatsappNumber,
        district: validatedData.district,
        fullAddress: validatedData.fullAddress,
        packageType: validatedData.packageType,
        paymentMethod: validatedData.paymentMethod,
        totalAmount,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully!',
      order: newOrder,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
       res.status(400).json({ success: false, errors: error.errors });
       return;
    }
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
