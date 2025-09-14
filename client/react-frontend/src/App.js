

// ============================================================================
// FILE: client/react-frontend/src/App.js
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useSocket } from './hooks/useSocket';
import { orderAPI } from './services/api';
import ConnectionStatus from './components/ConnectionStatus';
import OrderForm from './components/OrderForm';
import OrderList from './components/OrderList';

function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updateLog, setUpdateLog] = useState([]);
  
  const {
    isConnected,
    connectionError,
    lastUpdate,
    requestOrders,
    subscribeToOrderUpdates,
    subscribeToInitialOrders
  } = useSocket();

  // Handle order updates from WebSocket
  const handleOrderUpdate = useCallback((update) => {
    console.log('Received order update:', update);
    
    // Add to update log
    setUpdateLog(prev => [
      {
        id: Date.now(),
        ...update,
        timestamp: new Date().toISOString()
      },
      ...prev.slice(0, 9) // Keep only last 10 updates
    ]);

    // Update orders state based on operation type
    setOrders(prevOrders => {
      switch (update.operationType) {
        case 'insert':
          // Add new order if not already exists
          if (!prevOrders.find(order => order._id === update.fullDocument._id)) {
            return [update.fullDocument, ...prevOrders];
          }
          return prevOrders;

        case 'update':
          // Update existing order
          return prevOrders.map(order =>
            order._id === update.documentKey._id
              ? { ...order, ...update.fullDocument }
              : order
          );

        case 'delete':
          // Remove deleted order
          return prevOrders.filter(order => order._id !== update.documentKey._id);

        case 'replace':
          // Replace entire document
          return prevOrders.map(order =>
            order._id === update.documentKey._id
              ? update.fullDocument
              : order
          );

        default:
          return prevOrders;
      }
    });
  }, []);

  // Handle initial orders from WebSocket
  const handleInitialOrders = useCallback((data) => {
    console.log('Received initial orders:', data.count);
    setOrders(data.orders);
    setLoading(false);
  }, []);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (isConnected) {
          // Request orders via WebSocket
          requestOrders();
        } else {
          // Fallback to REST API if WebSocket not connected
          const response = await orderAPI.getAllOrders();
          setOrders(response.data);
        }
      } catch (err) {
        console.error('Failed to load orders:', err);
        setError(err.error || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [isConnected, requestOrders]);

  // Subscribe to WebSocket events
  useEffect(() => {
    const unsubscribeUpdates = subscribeToOrderUpdates(handleOrderUpdate);
    const unsubscribeInitial = subscribeToInitialOrders(handleInitialOrders);

    return () => {
      if (unsubscribeUpdates) unsubscribeUpdates();
      if (unsubscribeInitial) unsubscribeInitial();
    };
  }, [subscribeToOrderUpdates, subscribeToInitialOrders, handleOrderUpdate, handleInitialOrders]);

  // Handle successful order creation
  const handleOrderCreated = useCallback((newOrder) => {
    console.log('Order created via form:', newOrder);
    // Note: The order will be added via WebSocket update, so we don't need to update state here
  }, []);

  // Handle order update (from OrderCard)
  const handleOrderUpdated = useCallback((updatedOrder) => {
    console.log('Order updated via form:', updatedOrder);
    // Note: The order will be updated via WebSocket update, so we don't need to update state here
  }, []);

  // Handle order deletion (from OrderCard)
  const handleOrderDeleted = useCallback((deletedOrderId) => {
    console.log('Order deleted via form:', deletedOrderId);
    // Note: The order will be removed via WebSocket update, so we don't need to update state here
  }, []);

  const formatUpdateTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getUpdateIcon = (operationType) => {
    const icons = {
      insert: '➕',
      update: '✏️',
      delete: '🗑️',
      replace: '🔄'
    };
    return icons[operationType] || '❓';
  };

  const appStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f5f5f5',
    minHeight: '100vh'
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '30px',
    color: '#333'
  };

  const updateLogStyle = {
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '15px',
    marginBottom: '20px',
    maxHeight: '200px',
    overflowY: 'auto'
  };

  const updateItemStyle = {
    fontSize: '12px',
    padding: '5px 0',
    borderBottom: '1px solid #eee',
    color: '#666'
  };

  const loadingStyle = {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#666'
  };

  const errorStyle = {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #f5c6cb'
  };

  if (loading) {
    return (
      <div style={appStyle}>
        <div style={loadingStyle}>
          <div>🔄 Loading orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={appStyle}>
      <header style={headerStyle}>
        <h1>🚀 Real-time Order Management System</h1>
        <p style={{ color: '#666', margin: '10px 0 0 0' }}>
          Built with React, Node.js, MongoDB, and WebSockets
        </p>
      </header>

      <ConnectionStatus
        isConnected={isConnected}
        connectionError={connectionError}
        lastUpdate={lastUpdate}
      />

      {error && (
        <div style={errorStyle}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <OrderForm onOrderCreated={handleOrderCreated} />

      {updateLog.length > 0 && (
        <div style={updateLogStyle}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#333' }}>
            📡 Real-time Updates Log
          </h3>
          {updateLog.map(update => (
            <div key={update.id} style={updateItemStyle}>
              <span style={{ marginRight: '8px' }}>
                {getUpdateIcon(update.operationType)}
              </span>
              <span style={{ fontWeight: 'bold' }}>
                [{formatUpdateTime(update.timestamp)}]
              </span>
              <span style={{ marginLeft: '8px' }}>
                {update.operationType.toUpperCase()}
              </span>
              {update.message && (
                <span style={{ marginLeft: '8px', fontStyle: 'italic' }}>
                  - {update.message}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginBottom: '20px', color: '#333' }}>
          📦 Orders ({orders.length})
        </h2>
        <OrderList
          orders={orders}
          onOrderUpdated={handleOrderUpdated}
          onOrderDeleted={handleOrderDeleted}
        />
      </div>

      <footer style={{
        textAlign: 'center',
        marginTop: '40px',
        padding: '20px',
        color: '#666',
        fontSize: '14px'
      }}>
        <p>
          Real-time updates powered by MongoDB Change Streams and WebSockets
        </p>
        <p style={{ margin: '5px 0 0 0' }}>
          Connected clients receive instant notifications when data changes
        </p>
      </footer>
    </div>
  );
}

export default App;