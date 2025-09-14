// ============================================================================
// FILE: client/react-frontend/src/components/OrderForm.js
// ============================================================================

import React, { useState } from 'react';
import { orderAPI } from '../services/api';

const OrderForm = ({ onOrderCreated }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    product_name: '',
    status: 'pending'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await orderAPI.createOrder(formData);
      
      // Reset form
      setFormData({
        customer_name: '',
        product_name: '',
        status: 'pending'
      });
      
      // Notify parent component
      if (onOrderCreated) {
        onOrderCreated(response.data);
      }
      
    } catch (error) {
      setError(error.error || 'Failed to create order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    marginBottom: '10px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#333'
  };

  const buttonStyle = {
    backgroundColor: isSubmitting ? '#6c757d' : '#007bff',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '4px',
    cursor: isSubmitting ? 'not-allowed' : 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  };

  return (
    <div style={{
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '8px',
      marginBottom: '30px'
    }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>Create New Order</h2>
      
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '10px',
          borderRadius: '4px',
          marginBottom: '15px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="customer_name" style={labelStyle}>
            Customer Name
          </label>
          <input
            type="text"
            id="customer_name"
            name="customer_name"
            value={formData.customer_name}
            onChange={handleInputChange}
            required
            disabled={isSubmitting}
            style={inputStyle}
            placeholder="Enter customer name"
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="product_name" style={labelStyle}>
            Product Name
          </label>
          <input
            type="text"
            id="product_name"
            name="product_name"
            value={formData.product_name}
            onChange={handleInputChange}
            required
            disabled={isSubmitting}
            style={inputStyle}
            placeholder="Enter product name"
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="status" style={labelStyle}>
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleInputChange}
            disabled={isSubmitting}
            style={inputStyle}
          >
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          style={buttonStyle}
        >
          {isSubmitting ? 'Creating...' : 'Create Order'}
        </button>
      </form>
    </div>
  );
};

export default OrderForm;

