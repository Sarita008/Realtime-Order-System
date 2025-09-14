const io = require('socket.io-client');
const axios = require('axios');

class CLIOrderClient {
  constructor() {
    this.socket = io('http://localhost:9000');
    this.orders = new Map();
    this.init();
  }

  init() {
    console.log('🚀 Starting Real-time Order CLI Client...');
    console.log('=====================================');
    
    this.setupSocketListeners();
    this.requestInitialOrders();
  }

  setupSocketListeners() {
    this.socket.on('connect', () => {
      console.log('✅ Connected to server');
      console.log('📡 Listening for real-time updates...\n');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
    });

    this.socket.on('initialOrders', (data) => {
      console.log(`📦 Loaded ${data.count} existing orders:`);
      console.log('=====================================');
      
      this.orders.clear();
      data.orders.forEach(order => {
        this.orders.set(order._id, order);
        this.displayOrder(order);
      });
      
      if (data.orders.length === 0) {
        console.log('No orders found. Waiting for new orders...');
      }
      console.log('=====================================\n');
    });

    this.socket.on('orderUpdate', (update) => {
      this.handleOrderUpdate(update);
    });

    this.socket.on('error', (error) => {
      console.error('❌ Socket error:', error.message);
    });
  }

  requestInitialOrders() {
    this.socket.emit('requestOrders');
  }

  handleOrderUpdate(update) {
    const timestamp = new Date().toLocaleTimeString();
    const orderId = update.documentKey._id.slice(-6);

    switch (update.operationType) {
      case 'insert':
        console.log(`\n🆕 [${timestamp}] NEW ORDER CREATED - #${orderId}`);
        this.orders.set(update.fullDocument._id, update.fullDocument);
        this.displayOrder(update.fullDocument);
        break;

      case 'update':
        console.log(`\n📝 [${timestamp}] ORDER UPDATED - #${orderId}`);
        if (this.orders.has(update.documentKey._id)) {
          const oldOrder = this.orders.get(update.documentKey._id);
          this.orders.set(update.documentKey._id, update.fullDocument);
          this.displayOrderUpdate(oldOrder, update.fullDocument);
        }
        break;

      case 'delete':
        console.log(`\n🗑️  [${timestamp}] ORDER DELETED - #${orderId}`);
        if (this.orders.has(update.documentKey._id)) {
          const deletedOrder = this.orders.get(update.documentKey._id);
          console.log(`   Customer: ${deletedOrder.customer_name}`);
          console.log(`   Product: ${deletedOrder.product_name}`);
          this.orders.delete(update.documentKey._id);
        }
        break;
    }
    console.log('---');
  }

  displayOrder(order) {
    const statusEmoji = this.getStatusEmoji(order.status);
    console.log(`   Order #${order._id.slice(-6)}`);
    console.log(`   Customer: ${order.customer_name}`);
    console.log(`   Product: ${order.product_name}`);
    console.log(`   Status: ${statusEmoji} ${order.status.toUpperCase()}`);
    console.log(`   Updated: ${new Date(order.updated_at).toLocaleString()}`);
  }

  displayOrderUpdate(oldOrder, newOrder) {
    console.log(`   Customer: ${newOrder.customer_name}`);
    console.log(`   Product: ${newOrder.product_name}`);
    
    if (oldOrder.status !== newOrder.status) {
      const oldEmoji = this.getStatusEmoji(oldOrder.status);
      const newEmoji = this.getStatusEmoji(newOrder.status);
      console.log(`   Status: ${oldEmoji} ${oldOrder.status.toUpperCase()} → ${newEmoji} ${newOrder.status.toUpperCase()}`);
    } else {
      const statusEmoji = this.getStatusEmoji(newOrder.status);
      console.log(`   Status: ${statusEmoji} ${newOrder.status.toUpperCase()}`);
    }
    
    console.log(`   Updated: ${new Date(newOrder.updated_at).toLocaleString()}`);
  }

  getStatusEmoji(status) {
    const emojis = {
      pending: '⏳',
      shipped: '🚚',
      delivered: '✅'
    };
    return emojis[status] || '❓';
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down CLI client...');
  process.exit(0);
});

// Start the CLI client
new CLIOrderClient();