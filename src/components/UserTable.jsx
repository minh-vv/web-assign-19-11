import React from 'react';

const UserTable = ({ users, loading, onEdit, onDelete }) => {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Tên</th>
            <th>Email</th>
            <th>Số điện thoại</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="5" style={{textAlign: 'center'}}>Đang tải...</td></tr>
          ) : users.length === 0 ? (
            <tr><td colSpan="5" style={{textAlign: 'center'}}>Không tìm thấy dữ liệu</td></tr>
          ) : (
            users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>
                  <button 
                    className="btn btn-warning action-btn"
                    onClick={() => onEdit(user)}
                  >
                    <i className="fas fa-edit"></i> Sửa
                  </button>
                  <button 
                    className="btn btn-danger action-btn"
                    onClick={() => onDelete(user.id)}
                  >
                    <i className="fas fa-trash"></i> Xóa
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;

