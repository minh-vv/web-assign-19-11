const API_URL = 'https://jsonplaceholder.typicode.com/users';

// State
let users = [];
let filteredUsers = [];
let currentPage = 1;
const itemsPerPage = 5;
let currentSearch = '';

// DOM Elements
const userTableBody = document.getElementById('userTableBody');
const searchInput = document.getElementById('searchInput');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const pageInfo = document.getElementById('pageInfo');
const errorContainer = document.getElementById('errorContainer');
const modal = document.getElementById('userModal');
const addUserBtn = document.getElementById('addUserBtn');
const closeModalSpans = document.querySelectorAll('.close, .close-modal');
const userForm = document.getElementById('userForm');
const modalTitle = document.getElementById('modalTitle');
const toast = document.getElementById('toast');

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
});

// --- API Functions ---

async function fetchUsers() {
    try {
        showLoading(true);
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Không thể tải danh sách người dùng');
        
        const data = await response.json();
        users = data;
        filterUsers();
    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

async function createUser(userData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(userData),
            headers: {
                'Content-type': 'application/json; charset=UTF-8',
            },
        });
        
        if (!response.ok) throw new Error('Không thể tạo người dùng mới');
        
        const newUser = await response.json();
        
        // Mock ID correction because mock API often returns duplicate IDs (always 11)
        // In a real app, the server provides a unique ID.
        newUser.id = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        
        // Manual update UI
        users.push(newUser);
        filterUsers();
        showToast('Thêm người dùng thành công!', 'success');
        return true;
    } catch (error) {
        showToast(error.message, 'error');
        return false;
    }
}

async function updateUser(id, updatedData) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedData),
            headers: {
                'Content-type': 'application/json; charset=UTF-8',
            },
        });

        if (!response.ok) throw new Error('Không thể cập nhật thông tin người dùng');

        // Even if API fails (404 for local items), we proceed for the assignment demo 
        // if we want to simulate local changes persisting, but strictly we should respect API.
        // Since jsonplaceholder doesn't actually save data, we just trust the success 
        // or simulate success for created items that don't exist on server.

        // Manual Update UI
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedData };
            filterUsers();
            showToast('Cập nhật thành công!', 'success');
            return true;
        }
        return false;
    } catch (error) {
        // Fallback for items we created locally (which don't exist on the mock server)
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
             // Simulate success for local-only items
            users[index] = { ...users[index], ...updatedData };
            filterUsers();
            showToast('Cập nhật thành công (Local)!', 'success');
            return true;
        }
        showToast(error.message, 'error');
        return false;
    }
}

async function deleteUser(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) throw new Error('Không thể xóa người dùng');

        // Manual Update UI
        users = users.filter(user => user.id !== id);
        
        // Adjust pagination if deleting the last item on a page
        const totalPages = Math.ceil(users.length / itemsPerPage);
        if (currentPage > totalPages && currentPage > 1) {
            currentPage = totalPages;
        }

        filterUsers();
        showToast('Xóa thành công!', 'success');
    } catch (error) {
        // Fallback for items we created locally
        users = users.filter(user => user.id !== id);
        filterUsers();
        showToast('Xóa thành công (Local)!', 'success');
    }
}

// --- UI Logic ---

function filterUsers() {
    const term = currentSearch.toLowerCase();
    filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(term)
    );
    renderTable();
    renderPagination();
}

function renderTable() {
    userTableBody.innerHTML = '';
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = filteredUsers.slice(startIndex, endIndex);

    if (pageData.length === 0) {
        userTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Không tìm thấy dữ liệu</td></tr>';
        return;
    }

    pageData.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>
                <button class="btn btn-warning action-btn" onclick="openEditModal(${user.id})">
                    <i class="fas fa-edit"></i> Sửa
                </button>
                <button class="btn btn-danger action-btn" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash"></i> Xóa
                </button>
            </td>
        `;
        userTableBody.appendChild(row);
    });
}

function renderPagination() {
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
    
    pageInfo.textContent = `Trang ${currentPage} / ${totalPages}`;
    
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
}

function showLoading(isLoading) {
    if (isLoading) {
        userTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Đang tải...</td></tr>';
    }
}

function showError(message) {
    errorContainer.textContent = message;
    errorContainer.style.display = 'block';
    setTimeout(() => {
        errorContainer.style.display = 'none';
    }, 5000);
}

function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.className = toast.className.replace('show', '');
    }, 3000);
}

// --- Event Listeners ---

searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    currentPage = 1; // Reset to first page on search
    filterUsers();
});

prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
        renderPagination();
    }
});

nextPageBtn.addEventListener('click', () => {
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
        renderPagination();
    }
});

// Modal Handling
addUserBtn.addEventListener('click', () => {
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    modalTitle.textContent = 'Thêm người dùng mới';
    modal.style.display = 'block';
});

closeModalSpans.forEach(span => {
    span.addEventListener('click', () => {
        modal.style.display = 'none';
    });
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Form Submit
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('userId').value;
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
    };

    let success = false;
    const submitBtn = document.getElementById('saveBtn');
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Đang lưu...';
    submitBtn.disabled = true;

    if (id) {
        // Edit mode
        // Preserve other fields that we aren't editing
        const originalUser = users.find(u => u.id == id);
        const updatedUser = { ...originalUser, ...formData };
        success = await updateUser(parseInt(id), updatedUser);
    } else {
        // Create mode
        success = await createUser(formData);
    }

    submitBtn.textContent = originalBtnText;
    submitBtn.disabled = false;

    if (success) {
        modal.style.display = 'none';
    }
});

// Expose functions to global scope for HTML onclick attributes
window.deleteUser = deleteUser;
window.openEditModal = (id) => {
    const user = users.find(u => u.id === id);
    if (user) {
        document.getElementById('userId').value = user.id;
        document.getElementById('name').value = user.name;
        document.getElementById('email').value = user.email;
        document.getElementById('phone').value = user.phone;
        
        modalTitle.textContent = 'Chỉnh sửa thông tin';
        modal.style.display = 'block';
    }
};

