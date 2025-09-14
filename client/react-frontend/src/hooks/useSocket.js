import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_SERVER_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3000';

export const useSocket = () => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SOCKET_SERVER_URL, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
    });

    const socket = socketRef.current;

    // Connection event handlers
    socket.on('connect', () => {
      console.log('Connected to server:', socket.id);
      setIsConnected(true);
      setConnectionError(null);
    });

    socket.on('disconnect', (reason) => {
      console.log('Disconnected from server:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnectionError(error.message);
      setIsConnected(false);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
      setConnectionError(error.message || 'Unknown socket error');
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  // Request initial orders
  const requestOrders = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('requestOrders');
    }
  }, []);

  // Subscribe to order updates
  const subscribeToOrderUpdates = useCallback((callback) => {
    if (!socketRef.current) return;

    const handleOrderUpdate = (update) => {
      setLastUpdate({
        ...update,
        receivedAt: new Date().toISOString()
      });
      callback(update);
    };

    socketRef.current.on('orderUpdate', handleOrderUpdate);
    
    // Return unsubscribe function
    return () => {
      socketRef.current?.off('orderUpdate', handleOrderUpdate);
    };
  }, []);

  // Subscribe to initial orders
  const subscribeToInitialOrders = useCallback((callback) => {
    if (!socketRef.current) return;

    socketRef.current.on('initialOrders', callback);
    
    // Return unsubscribe function
    return () => {
      socketRef.current?.off('initialOrders', callback);
    };
  }, []);

  // Send ping to test connection
  const ping = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('ping');
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    connectionError,
    lastUpdate,
    requestOrders,
    subscribeToOrderUpdates,
    subscribeToInitialOrders,
    ping,
  };
};