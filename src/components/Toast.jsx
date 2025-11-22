import React from 'react';

const Toast = ({ message, type, visible }) => {
  return (
    <div className={`toast ${visible ? 'show' : ''} ${type}`}>
      {message}
    </div>
  );
};

export default Toast;

