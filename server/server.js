const express = require('express');
const mongoose = require('mongoose');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const Order = require('./models/Order');
const ChangeStreamService = require('./services/changeStreamService');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3001", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: ["http://localhost:3001", "http://localhost:3000"],
  credentials: true
}));
app.use(express.json());
app.use(express.static('public'));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/realtime_orders';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
  console.log('Database:', mongoose.connection.name);
  
  // Start change stream service after DB connection
  const changeStreamService = new ChangeStreamService(io);
  changeStreamService.startWatching();
  
  // Graceful shutdown
  const gracefulShutdown = () => {
    console.log('\nShutting down gracefully...');
    changeStreamService.stopWatching();
    mongoose.connection.close(() => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  };
  
  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
  
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// REST API Routes

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ updated_at: -1 });
    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get single order
app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Create new order
app.post('/api/orders', async (req, res) => {
  try {
    const orderData = {
      customer_name: req.body.customer_name?.trim(),
      product_name: req.body.product_name?.trim(),
      status: req.body.status || 'pending'
    };

    // Validation
    if (!orderData.customer_name || !orderData.product_name) {
      return res.status(400).json({
        success: false,
        error: 'Customer name and product name are required'
      });
    }

    const order = new Order(orderData);
    await order.save();
    
    res.status(201).json({
      success: true,
      data: order,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Update order
app.put('/api/orders/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id; // Remove _id from update data
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { 
        new: true, 
        runValidators: true,
        useFindAndModify: false
      }
    );
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }
    
    res.json({
      success: true,
      data: order,
      message: 'Order updated successfully'
    });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Delete order
app.delete('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: 'Order not found' 
      });
    }
    res.json({ 
      success: true, 
      message: 'Order deleted successfully',
      data: { deletedId: req.params.id }
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    connections: io.engine.clientsCount
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id} (Total: ${io.engine.clientsCount})`);
  
  socket.on('disconnect', (reason) => {
    console.log(`Client disconnected: ${socket.id} (Reason: ${reason})`);
  });
  
  // Send current orders to newly connected client
  socket.on('requestOrders', async () => {
    try {
      const orders = await Order.find().sort({ updated_at: -1 });
      socket.emit('initialOrders', {
        orders,
        count: orders.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error sending initial orders:', error);
      socket.emit('error', { 
        message: 'Failed to load orders',
        error: error.message 
      });
    }
  });

  // Handle client ping for connection testing
  socket.on('ping', () => {
    socket.emit('pong', { timestamp: new Date().toISOString() });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready for connections`);
  console.log(`🌐 CORS enabled for React frontend`);
});

module.exports = { app, server, io };