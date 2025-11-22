import React, { useState, useEffect } from 'react';

const UserModal = ({ isOpen, onClose, currentUser, onSave, isSaving }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    if (isOpen) {
      if (currentUser) {
        setFormData({ 
          name: currentUser.name, 
          email: currentUser.email, 
          phone: currentUser.phone 
        });
      } else {
        setFormData({ name: '', email: '', phone: '' });
      }
    }
  }, [currentUser, isOpen]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => { if(e.target.className === 'modal-overlay') onClose(); }}>
      <div className="modal-content">
        <span className="close" onClick={onClose}>&times;</span>
        <h2>{currentUser ? 'Chỉnh sửa thông tin' : 'Thêm người dùng mới'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Tên:</label>
            <input 
              type="text" 
              id="name" 
              required 
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input 
              type="email" 
              id="email" 
              required 
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Số điện thoại:</label>
            <input 
              type="text" 
              id="phone" 
              required 
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;

