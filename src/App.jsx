import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import UserTable from './components/UserTable';
import Pagination from './components/Pagination';
import UserModal from './components/UserModal';
import Toast from './components/Toast';

const API_URL = 'https://jsonplaceholder.typicode.com/users';
const ITEMS_PER_PAGE = 5;

function App() {
  // State
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null); // null for create, object for edit
  const [isSaving, setIsSaving] = useState(false);

  // Toast State
  const [toast, setToast] = useState({ message: '', type: '', visible: false });

  // --- Effects ---
  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  // --- API Functions ---
  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Không thể tải danh sách người dùng');
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveUser = async (userFormData) => {
    setIsSaving(true);
    
    try {
      if (currentUser) {
        // Update
        const response = await fetch(`${API_URL}/${currentUser.id}`, {
          method: 'PUT',
          body: JSON.stringify(userFormData),
          headers: { 'Content-type': 'application/json; charset=UTF-8' },
        });

        if (!response.ok) throw new Error('Không thể cập nhật thông tin người dùng');
        
        // Update local state
        setUsers(users.map(u => u.id === currentUser.id ? { ...u, ...userFormData } : u));
        showToast('Cập nhật thành công!', 'success');
      } else {
        // Create
        const response = await fetch(API_URL, {
          method: 'POST',
          body: JSON.stringify(userFormData),
          headers: { 'Content-type': 'application/json; charset=UTF-8' },
        });

        if (!response.ok) throw new Error('Không thể tạo người dùng mới');
        const newUser = await response.json();
        
        // Mock ID correction
        newUser.id = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        
        setUsers([...users, newUser]);
        showToast('Thêm người dùng thành công!', 'success');
      }
      closeModal();
    } catch (err) {
      // Fallback for local items or errors
      if (currentUser && users.some(u => u.id === currentUser.id)) {
          setUsers(users.map(u => u.id === currentUser.id ? { ...u, ...userFormData } : u));
          showToast('Cập nhật thành công (Local)!', 'success');
          closeModal();
      } else {
         showToast(err.message, 'error');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Không thể xóa người dùng');

      setUsers(users.filter(user => user.id !== id));
      
      // Adjust pagination
      const totalPages = Math.ceil((users.length - 1) / ITEMS_PER_PAGE);
      if (currentPage > totalPages && currentPage > 1) {
        setCurrentPage(totalPages);
      }
      
      showToast('Xóa thành công!', 'success');
    } catch (err) {
      // Fallback for local
      setUsers(users.filter(user => user.id !== id));
      showToast('Xóa thành công (Local)!', 'success');
    }
  };

  // --- UI Helpers ---
  const showToast = (message, type) => {
    setToast({ message, type, visible: true });
  };

  const openAddModal = () => {
    setCurrentUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setCurrentUser(user);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setCurrentUser(null);
  };

  // --- Filtering & Pagination ---
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset page on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="container">
      <Header 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm} 
        onAddClick={openAddModal} 
      />

      {error && <div className="error-message">{error}</div>}

      <UserTable 
        users={paginatedUsers} 
        loading={loading} 
        onEdit={openEditModal} 
        onDelete={deleteUser} 
      />

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} 
      />

      <UserModal 
        isOpen={modalOpen} 
        onClose={closeModal} 
        currentUser={currentUser} 
        onSave={saveUser} 
        isSaving={isSaving} 
      />

      <Toast 
        message={toast.message} 
        type={toast.type} 
        visible={toast.visible} 
      />
    </div>
  );
}

export default App;
