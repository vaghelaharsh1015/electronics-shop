const mongoose = require('mongoose');
const Product = require('../models/Product');

const validateProductInput = (body, isUpdate = false) => {
  const { name, sku, category, price, quantity, lowStockThreshold } = body;

  if (!isUpdate) {
    if (!name || !sku || !category || price === undefined || quantity === undefined || lowStockThreshold === undefined) {
      return 'All fields (name, sku, category, price, quantity, lowStockThreshold) are required';
    }
  }

  if (price !== undefined && (typeof Number(price) !== 'number' || Number.isNaN(Number(price)) || Number(price) <= 0)) {
    return 'Price must be a positive number greater than 0';
  }

  if (quantity !== undefined && (typeof Number(quantity) !== 'number' || Number.isNaN(Number(quantity)) || Number(quantity) < 0)) {
    return 'Quantity must be a non-negative number';
  }

  if (
    lowStockThreshold !== undefined &&
    (typeof Number(lowStockThreshold) !== 'number' || Number.isNaN(Number(lowStockThreshold)) || Number(lowStockThreshold) < 0)
  ) {
    return 'Low-stock threshold must be a non-negative number';
  }

  return null;
};

// GET /api/products?search=&category=&lowStock=
const getProducts = async (req, res, next) => {
  try {
    const { search = '', category = '', lowStock = '' } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }];
    }

    if (category.trim() && category.trim().toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$quantity', '$lowStockThreshold'] };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const validationError = validateProductInput(req.body, false);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { name, sku, category, price, quantity, lowStockThreshold } = req.body;

    const existingSku = await Product.findOne({ sku: sku.trim().toUpperCase() });
    if (existingSku) {
      return res.status(409).json({ message: `SKU "${sku.trim().toUpperCase()}" already exists` });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category: category.trim(),
      price: Number(price),
      quantity: Number(quantity),
      lowStockThreshold: Number(lowStockThreshold),
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const validationError = validateProductInput(req.body, true);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updates = {};
    const { name, sku, category, price, quantity, lowStockThreshold } = req.body;

    if (name !== undefined) updates.name = name.trim();
    if (sku !== undefined) updates.sku = sku.trim().toUpperCase();
    if (category !== undefined) updates.category = category.trim();
    if (price !== undefined) updates.price = Number(price);
    if (quantity !== undefined) updates.quantity = Number(quantity);
    if (lowStockThreshold !== undefined) updates.lowStockThreshold = Number(lowStockThreshold);

    if (updates.sku) {
      const existingSku = await Product.findOne({ sku: updates.sku, _id: { $ne: id } });
      if (existingSku) {
        return res.status(409).json({ message: `SKU "${updates.sku}" already exists` });
      }
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/products/:id/stock
const updateStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    if (!['in', 'out'].includes(action)) {
      return res.status(400).json({ message: 'Action must be "in" or "out"' });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be a positive number' });
    }

    if (action === 'in') {
      const product = await Product.findByIdAndUpdate(
        id,
        { $inc: { quantity: qty } },
        { returnDocument: 'after', runValidators: true }
      );
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }
      return res.status(200).json({
        message: `Added ${qty} unit(s) to stock`,
        product,
      });
    }

    // Atomic conditional update prevents selling more than available stock
    const updated = await Product.findOneAndUpdate(
      { _id: id, quantity: { $gte: qty } },
      { $inc: { quantity: -qty } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      const existing = await Product.findById(id);
      if (!existing) {
        return res.status(404).json({ message: 'Product not found' });
      }
      return res.status(400).json({
        message: `Insufficient stock. Available: ${existing.quantity}, requested: ${qty}`,
      });
    }

    return res.status(200).json({
      message: `Removed ${qty} unit(s) from stock`,
      product: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
};
