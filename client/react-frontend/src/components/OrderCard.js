// ============================================================================
// FILE: client/react-frontend/src/components/OrderCard.js
// ============================================================================

import React, { useState } from 'react';
import { orderAPI } from '../services/api';

const OrderCard = ({ order, onOrderUpdated, onOrderDeleted }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      shipped: '#17a2b8',
      delivered: '#28a745'
    };
    return colors[status] || '#6c757d';
  };

  const getStatusEmoji = (status) => {
    const emojis = {
      pending: '⏳',
      shipped: '🚚',
      delivered: '✅'
    };
    return emojis[status] || '❓';
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === order.status) return;
    
    setIsUpdating(true);
    setError(null);

    try {
      const response = await orderAPI.updateOrder(order._id, { status: newStatus });
      if (onOrderUpdated) {
        onOrderUpdated(response.data);
      }
    } catch (error) {
      setError(error.error || 'Failed to update order');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this order?')) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      await orderAPI.deleteOrder(order._id);
      if (onOrderDeleted) {
        onOrderDeleted(order._id);
      }
    } catch (error) {
      setError(error.error || 'Failed to delete order');
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '15px',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s ease-in-out',
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  };

  const titleStyle = {
    margin: 0,
    color: '#333',
    fontSize: '18px'
  };

  const infoRowStyle = {
    display: 'flex',
    marginBottom: '8px',
    fontSize: '14px'
  };

  const labelStyle = {
    fontWeight: 'bold',
    minWidth: '100px',
    color: '#555'
  };

  const valueStyle = {
    color: '#333'
  };

  const statusStyle = {
    color: getStatusColor(order.status),
    fontWeight: 'bold'
  };

  const buttonRowStyle = {
    display: 'flex',
    gap: '10px',
    marginTop: '15px',
    paddingTop: '15px',
    borderTop: '1px solid #eee'
  };

  const selectStyle = {
    padding: '6px 10px',
    borderRadius: '4px',
    border: '1px solid #ddd',
    fontSize: '14px',
    cursor: isUpdating ? 'not-allowed' : 'pointer'
  };

  const deleteButtonStyle = {
    backgroundColor: isDeleting ? '#6c757d' : '#dc3545',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: isDeleting ? 'not-allowed' : 'pointer',
    fontSize: '12px'
  };

  return (
    <div style={cardStyle}>
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '8px',
          borderRadius: '4px',
          marginBottom: '15px',
          fontSize: '12px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      <div style={headerStyle}>
        <h3 style={titleStyle}>
          Order #{order._id.slice(-6)}
        </h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          {formatDate(order.updated_at)}
        </div>
      </div>

      <div style={infoRowStyle}>
        <span style={labelStyle}>Customer:</span>
        <span style={valueStyle}>{order.customer_name}</span>
      </div>

      <div style={infoRowStyle}>
        <span style={labelStyle}>Product:</span>
        <span style={valueStyle}>{order.product_name}</span>
      </div>

      <div style={infoRowStyle}>
        <span style={labelStyle}>Status:</span>
        <span style={statusStyle}>
          {getStatusEmoji(order.status)} {order.status.toUpperCase()}
        </span>
      </div>

      <div style={buttonRowStyle}>
        <select
          value={order.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          disabled={isUpdating || isDeleting}
          style={selectStyle}
        >
          <option value="pending">⏳ Pending</option>
          <option value="shipped">🚚 Shipped</option>
          <option value="delivered">✅ Delivered</option>
        </select>

        <button
          onClick={handleDelete}
          disabled={isDeleting || isUpdating}
          style={deleteButtonStyle}
        >
          {isDeleting ? 'Deleting...' : '🗑️ Delete'}
        </button>
      </div>
    </div>
  );
};

export default OrderCard;
