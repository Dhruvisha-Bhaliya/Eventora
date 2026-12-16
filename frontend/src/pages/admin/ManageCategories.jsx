import React, { useState, useEffect } from 'react';
import { Search, Plus, ToggleLeft, ToggleRight, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
    getAdminCategories,
    createAdminCategory,
    updateAdminCategory,
    toggleAdminCategoryStatus,
    deleteAdminCategory,
} from '../../services/api';
import CategoryModal from '../../components/admin/CategoryModal';
import { showConfirmDialog, showErrorAlert, showSuccessToast } from '../../utils/alerts';
import '../../styles/admin/ManageEvents.css';
import '../../styles/admin/ManageCategories.css';

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null); // null = create mode

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getAdminCategories();
            setCategories(data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
            setError(err.message || 'Failed to load categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedStatus, rowsPerPage]);

    const openCreate = () => {
        setEditingCategory(null);
        setShowModal(true);
    };

    const openEdit = (category) => {
        setEditingCategory(category);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
    };

    // Called by CategoryModal. Throws on failure so the modal can show the error.
    const handleSave = async (payload, categoryId) => {
        if (categoryId) {
            await updateAdminCategory(categoryId, payload);
        } else {
            await createAdminCategory(payload);
        }
        closeModal();
        fetchCategories();
        await showSuccessToast(categoryId ? 'Category updated successfully!' : 'Category created successfully!');
    };

    const handleToggle = async (categoryId) => {
        try {
            const updated = await toggleAdminCategoryStatus(categoryId);
            setCategories((prev) =>
                prev.map((c) => (c.category_id === categoryId ? updated : c))
            );
        } catch (err) {
            await showErrorAlert('Status update failed', err.message || 'Failed to change status.');
        }
    };

    const handleDelete = async (category) => {
        const confirmed = await showConfirmDialog({
            title: 'Delete category?',
            text: `Delete "${category.name}"? This action cannot be undone.`,
            confirmButtonText: 'Delete',
        });
        if (!confirmed) return;

        try {
            await deleteAdminCategory(category.category_id);
            setCategories((prev) =>
                prev.filter((c) => c.category_id !== category.category_id)
            );
            await showSuccessToast('Category deleted successfully!');
        } catch (err) {
            await showErrorAlert('Delete failed', err.message || 'Failed to delete category.');
        }
    };

    const formatDate = (isoString) => {
        if (!isoString) return 'N/A';
        return new Date(isoString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const filteredCategories = categories.filter((cat) => {
        const query = searchQuery.toLowerCase();

        const matchesSearch =
            cat.name.toLowerCase().includes(query) ||
            (cat.description && cat.description.toLowerCase().includes(query));

        const matchesStatus =
            selectedStatus === 'All' ||
            (selectedStatus === 'ACTIVE' && cat.is_active) ||
            (selectedStatus === 'INACTIVE' && !cat.is_active);

        return matchesSearch && matchesStatus;
    });

    const totalPages = Math.max(1, Math.ceil(filteredCategories.length / rowsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * rowsPerPage;
    const paginatedCategories = filteredCategories.slice(startIndex, startIndex + rowsPerPage);

    const getPageNumbers = () => {
        const maxButtons = 5;
        let start = Math.max(1, safePage - Math.floor(maxButtons / 2));
        let end = start + maxButtons - 1;

        if (end > totalPages) {
            end = totalPages;
            start = Math.max(1, end - maxButtons + 1);
        }

        const pages = [];
        for (let i = start; i <= end; i++) pages.push(i);
        return pages;
    };
    return (
        <div className="manage-events-container">
            {/* Header */}
            <div className="manage-events-header">
                <div>
                    <h1 className="manage-events-title">Manage Categories</h1>
                    <p className="manage-events-subtitle">Create and manage event categories</p>
                </div>
                <button className="btn-create-event cat-icon-btn-text" onClick={openCreate}>
                    <Plus size={18} />
                    <span>Add Category</span>
                </button>
            </div>

            {/* Filters */}
            <div className="manage-events-card">
                <div className="filters-bar">
                    <div className="search-input-wrapper">
                        <span className="search-icon cat-search-icon">
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search categories..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="dropdown-filters">
                        <div className="filter-group">
                            <select
                                className="filter-select"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                            >
                                <option value="All">All Statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="manage-events-card">
                <div className="table-container">
                    <table className="events-table">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Description</th>
                                <th className="center-cell">Events</th>
                                <th>Created</th>
                                <th>Status</th>
                                <th className="center-cell">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="table-message">
                                        Fetching database records...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="6" className="table-message table-message-error">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredCategories.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="table-message">
                                        No categories found.
                                    </td>
                                </tr>
                            ) : (
                                paginatedCategories.map((cat) => (
                                    <tr key={cat.category_id}>
                                        <td>
                                            <h4 className="event-title">{cat.name}</h4>
                                        </td>

                                        <td>
                                            <p className="event-description-snippet">
                                                {cat.description || '—'}
                                            </p>
                                        </td>

                                        <td className="center-cell">{cat.event_count}</td>

                                        <td>{formatDate(cat.created_at)}</td>

                                        <td>
                                            <span
                                                className={`status-pill ${cat.is_active ? 'status-published' : 'status-draft'
                                                    }`}
                                            >
                                                <span className="status-dot"></span>
                                                {cat.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="action-buttons" style={{ justifyContent: 'center' }}>
                                                <button
                                                    className={`action-btn cat-action-btn ${cat.is_active ? 'cat-toggle-on' : 'cat-toggle-off'}`}
                                                    title={cat.is_active ? 'Active – click to deactivate' : 'Inactive – click to activate'}
                                                    onClick={() => handleToggle(cat.category_id)}
                                                >
                                                    {cat.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                                                </button>
                                                <button
                                                    className="action-btn action-btn-edit cat-action-btn"
                                                    title="Edit Category"
                                                    onClick={() => openEdit(cat)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="action-btn action-btn-delete cat-action-btn"
                                                    title="Delete Category"
                                                    onClick={() => handleDelete(cat)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="table-footer">
                    <span className="footer-info-text">
                        {filteredCategories.length === 0
                            ? 'No categories to show'
                            : `Showing ${startIndex + 1} - ${Math.min(startIndex + rowsPerPage, filteredCategories.length)} of ${filteredCategories.length} categories`}
                    </span>

                    <div className="cat-footer-right">
                        <select
                            className="cat-rows-select"
                            value={rowsPerPage}
                            onChange={(e) => setRowsPerPage(Number(e.target.value))}
                        >
                            <option value={5}>5 / page</option>
                            <option value={10}>10 / page</option>
                            <option value={20}>20 / page</option>
                            <option value={50}>50 / page</option>
                        </select>

                        <div className="pagination-controls">
                            <button
                                className="pagination-btn"
                                disabled={safePage === 1}
                                onClick={() => setCurrentPage(safePage - 1)}
                            >
                                <ChevronLeft size={16} />
                            </button>

                            {getPageNumbers().map((page) => (
                                <button
                                    key={page}
                                    className={`pagination-btn ${page === safePage ? 'active' : ''}`}
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                className="pagination-btn"
                                disabled={safePage === totalPages}
                                onClick={() => setCurrentPage(safePage + 1)}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {showModal && (
                <CategoryModal
                    category={editingCategory}
                    onSave={handleSave}
                    onClose={closeModal}
                />
            )}
        </div>
    );
};

export default ManageCategories;