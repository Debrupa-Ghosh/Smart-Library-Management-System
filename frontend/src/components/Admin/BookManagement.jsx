import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '', author: '', category: '', cover_image: '', quantity: 1
  });

  const fetchBooks = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/books`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBooks(res.data);
    } catch (err) { toast.error('Failed to fetch books'); }
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      if (editingBook) {
        await axios.put(`${API_BASE_URL}/api/admin/books`, { ...formData, id: editingBook.id }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Book updated');
      } else {
        await axios.post(`${API_BASE_URL}/api/admin/books`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Book added');
      }
      setShowModal(false);
      setEditingBook(null);
      setFormData({ title: '', author: '', category: '', cover_image: '', quantity: 1 });
      fetchBooks();
    } catch (err) { toast.error('Operation failed'); }
  };

  const deleteBook = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/api/admin/books?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book deleted');
      fetchBooks();
    } catch (err) { toast.error('Delete failed'); }
  };

  return (
    <div className="management-container">
      <div className="management-header" style={{ marginBottom: '4.5rem', flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem' }}>
        <h2>Manage Books</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={18} /> Add Book
        </button>
      </div>

      <div className="table-container glass">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.id}>
                <td>
                  <img 
                    src={book.cover_image && book.cover_image.includes('http') ? book.cover_image : 'https://images.unsplash.com/photo-1543005120-a1bb3ea60a30?q=80&w=150&auto=format&fit=crop'} 
                    alt="" 
                    className="table-img" 
                    onError={(e) => { 
                      e.target.onerror = null; 
                      e.target.src = 'https://images.unsplash.com/photo-1543005120-a1bb3ea60a30?q=80&w=150&auto=format&fit=crop'; 
                    }}
                  />
                </td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td>{book.available_quantity}/{book.quantity}</td>
                <td>
                  <div className="table-actions">
                    <button onClick={() => { setEditingBook(book); setFormData(book); setShowModal(true); }} className="action-btn edit">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => deleteBook(book.id)} className="action-btn delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
              <X className="close-icon" onClick={() => setShowModal(false)} />
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <input 
                placeholder="Title" value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})} required 
              />
              <input 
                placeholder="Author" value={formData.author} 
                onChange={e => setFormData({...formData, author: e.target.value})} required 
              />
              <input 
                placeholder="Category" value={formData.category} 
                onChange={e => setFormData({...formData, category: e.target.value})} required 
              />
              <input 
                placeholder="Cover Image URL" value={formData.cover_image} 
                onChange={e => setFormData({...formData, cover_image: e.target.value})} 
              />
              <input 
                type="number" placeholder="Quantity" value={formData.quantity} 
                onChange={e => setFormData({...formData, quantity: e.target.value})} required 
              />
              <button type="submit" className="btn btn-primary w-100" style={{ marginTop: '1rem' }}>
                {editingBook ? 'Update Book' : 'Save Book'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookManagement;
