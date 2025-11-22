import React from 'react';

const Header = ({ searchTerm, setSearchTerm, onAddClick }) => {
  return (
    <header>
      <h1>Quản lý người dùng</h1>
      <div className="controls">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input 
            type="text" 
            placeholder="Tìm kiếm theo tên..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={onAddClick}>
          <i className="fas fa-plus"></i> Thêm người dùng
        </button>
      </div>
    </header>
  );
};

export default Header;

