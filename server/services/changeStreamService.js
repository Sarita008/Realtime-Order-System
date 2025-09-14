const Order = require('../models/Order');

class ChangeStreamService {
  constructor(io) {
    this.io = io;
    this.changeStream = null;
  }

  startWatching() {
    try {
      // Create change stream to watch the orders collection
      this.changeStream = Order.watch([], { 
        fullDocument: 'updateLookup',
        fullDocumentBeforeChange: 'whenAvailable'
      });

      this.changeStream.on('change', (change) => {
        console.log(`Database change detected: ${change.operationType} on ${change.ns.coll}`);
        
        const updateData = {
          operationType: change.operationType,
          timestamp: new Date().toISOString(),
          documentKey: change.documentKey,
          clusterTime: change.clusterTime
        };

        switch (change.operationType) {
          case 'insert':
            updateData.fullDocument = change.fullDocument;
            updateData.message = `New order created for ${change.fullDocument.customer_name}`;
            break;
          
          case 'update':
            updateData.fullDocument = change.fullDocument;
            updateData.updatedFields = change.updateDescription?.updatedFields;
            updateData.removedFields = change.updateDescription?.removedFields;
            updateData.message = `Order updated: ${Object.keys(change.updateDescription?.updatedFields || {}).join(', ')}`;
            break;
          
          case 'delete':
            updateData.documentId = change.documentKey._id;
            updateData.message = `Order deleted`;
            break;
          
          case 'replace':
            updateData.fullDocument = change.fullDocument;
            updateData.message = `Order replaced`;
            break;
        }

        // Broadcast to all connected clients
        this.io.emit('orderUpdate', updateData);
        console.log(`Broadcasted ${change.operationType} to ${this.io.engine.clientsCount} clients`);
      });

      this.changeStream.on('error', (error) => {
        console.error('Change stream error:', error);
        // Attempt to restart change stream after error
        setTimeout(() => {
          console.log('Attempting to restart change stream...');
          this.startWatching();
        }, 5000);
      });

      this.changeStream.on('close', () => {
        console.log('Change stream closed');
      });

      console.log('Change stream started successfully');
      
    } catch (error) {
      console.error('Failed to start change stream:', error);
    }
  }

  stopWatching() {
    if (this.changeStream) {
      this.changeStream.close();
      console.log('Change stream stopped');
    }
  }
}

module.exports = ChangeStreamService;