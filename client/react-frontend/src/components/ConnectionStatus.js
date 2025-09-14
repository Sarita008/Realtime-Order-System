import React from 'react';

const ConnectionStatus = ({ isConnected, connectionError, lastUpdate }) => {
  const getStatusStyle = () => {
    if (isConnected) {
      return {
        backgroundColor: '#d4edda',
        color: '#155724',
        border: '1px solid #c3e6cb'
      };
    } else {
      return {
        backgroundColor: '#f8d7da',
        color: '#721c24',
        border: '1px solid #f5c6cb'
      };
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div 
      style={{
        ...getStatusStyle(),
        padding: '12px 16px',
        borderRadius: '6px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '14px'
      }}
    >
      <div>
        <span style={{ fontWeight: 'bold' }}>
          {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </span>
        {connectionError && (
          <span style={{ marginLeft: '10px' }}>
            Error: {connectionError}
          </span>
        )}
      </div>
      
      {lastUpdate && isConnected && (
        <div style={{ fontSize: '12px', opacity: 0.8 }}>
          Last update: {formatTime(lastUpdate.timestamp)} 
          ({lastUpdate.operationType})
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;