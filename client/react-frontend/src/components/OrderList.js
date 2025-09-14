
// ============================================================================
// FILE: client/react-frontend/src/components/OrderList.js
// ============================================================================

import React, { useState, useEffect } from 'react';
import OrderCard from './OrderCard';

const OrderList = ({ orders, onOrderUpdated, onOrderDeleted }) => {
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    let filtered = [...orders];

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.customer_name.toLowerCase().includes(term) ||
        order.product_name.toLowerCase().includes(term) ||
        order._id.includes(term)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'updated_at' || sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredOrders(filtered);
  }, [orders, statusFilter, searchTerm, sortBy, sortOrder]);

  const getStatusCount = (status) => {
    return orders.filter(order => order.status === status).length;
  };

  const filterBarStyle = {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    flexWrap: 'wrap'
  };

  const inputStyle = {
    padding: '8px 12px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px'
  };

  const selectStyle = {
    padding: '8px 12px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    cursor: 'pointer'
  };

  const statsStyle = {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    padding: '15px 20px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    textAlign: 'center',
    minWidth: '120px'
  };

  const statNumberStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '0 0 5px 0'
  };

  const statLabelStyle = {
    fontSize: '12px',
    color: '#666',
    textTransform: 'uppercase',
    margin: 0
  };

  return (
    <div>
      <div style={statsStyle}>
        <div style={statCardStyle}>
          <div style={statNumberStyle}>{orders.length}</div>
          <div style={statLabelStyle}>Total Orders</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ ...statNumberStyle, color: '#ffc107' }}>
            {getStatusCount('pending')}
          </div>
          <div style={statLabelStyle}>Pending</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ ...statNumberStyle, color: '#17a2b8' }}>
            {getStatusCount('shipped')}
          </div>
          <div style={statLabelStyle}>Shipped</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ ...statNumberStyle, color: '#28a745' }}>
            {getStatusCount('delivered')}
          </div>
          <div style={statLabelStyle}>Delivered</div>
        </div>
      </div>

      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="Search orders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ ...inputStyle, minWidth: '200px' }}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending ({getStatusCount('pending')})</option>
          <option value="shipped">Shipped ({getStatusCount('shipped')})</option>
          <option value="delivered">Delivered ({getStatusCount('delivered')})</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={selectStyle}
        >
          <option value="updated_at">Sort by Updated</option>
          <option value="createdAt">Sort by Created</option>
          <option value="customer_name">Sort by Customer</option>
          <option value="product_name">Sort by Product</option>
          <option value="status">Sort by Status</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          style={selectStyle}
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>

        <div style={{ marginLeft: 'auto', fontSize: '14px', color: '#666' }}>
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      <div>
        {filteredOrders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#666',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            {orders.length === 0 ? (
              <>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>📦</div>
                <div>No orders yet. Create your first order above!</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
                <div>No orders match your current filters.</div>
              </>
            )}
          </div>
        ) : (
          filteredOrders.map(order => (
            <OrderCard
              key={order._id}
              order={order}
              onOrderUpdated={onOrderUpdated}
              onOrderDeleted={onOrderDeleted}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default OrderList;