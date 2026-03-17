import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/apiService';
import { Package, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, CheckCircle2, X } from 'lucide-react';

export default function ProductsPage() {
    const { isAdmin } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [form, setForm] = useState({ ProductName: '', Description: '', Unit: '' });
    const [submitting, setSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        if (isAdmin) fetchData();
    }, [isAdmin]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await getProducts();
            setProducts(res);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        if (!form.ProductName.trim()) return alert('Product Name is required');
        setSubmitting(true);
        try {
            await createProduct(form);
            setIsAddOpen(false);
            setForm({ ProductName: '', Description: '', Unit: '' });
            showToast('Product created successfully');
            fetchData();
        } catch (e) {
            alert('Failed to create product');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!form.ProductName.trim()) return alert('Product Name is required');
        setSubmitting(true);
        try {
            await updateProduct(selectedProduct.ProductID, {
                ProductName: form.ProductName,
                Description: form.Description,
                Unit: form.Unit
            });
            setIsEditOpen(false);
            showToast('Product updated');
            fetchData();
        } catch (e) {
            alert('Update failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (productID) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(productID);
            showToast('Product deleted');
            fetchData();
        } catch (e) {
            alert('Delete failed');
        }
    };

    const handleToggleActive = async (product) => {
        try {
            await updateProduct(product.ProductID, { IsActive: !product.IsActive });
            showToast(`Product ${product.IsActive ? 'deactivated' : 'activated'}`);
            fetchData();
        } catch (e) {
            alert('Failed to update status');
        }
    };

    if (!isAdmin) return <Navigate to="/" replace />;
    if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading products...</div>;

    return (
        <div className="space-y-6">
            {toastMessage && (
                <div className="fixed top-20 right-4 z-50 bg-green-50 text-green-800 border border-green-200 px-4 py-3 rounded-lg flex items-center gap-3 animate-in fade-in">
                    <CheckCircle2 size={20} className="text-green-600" />
                    <span className="font-medium text-sm">{toastMessage}</span>
                </div>
            )}

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <Package className="text-primary" /> Products Catalog
                </h2>
                {isAdmin && (
                    <button
                        onClick={() => { setForm({ ProductName: '', Description: '', Unit: '' }); setIsAddOpen(true); }}
                        className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-800 transition-colors"
                    >
                        <Plus size={18} /> Add Product
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden text-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Product Name</th>
                                <th className="px-6 py-4 font-semibold">Description</th>
                                <th className="px-6 py-4 font-semibold">Unit</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map(product => (
                                <tr key={product.ProductID} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-900">{product.ProductName}</p>
                                        <p className="font-mono text-xs text-gray-400 mt-0.5">{product.ProductID}</p>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 max-w-xs">
                                        <p className="truncate">{product.Description || <span className="text-gray-300 italic">No description</span>}</p>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {product.Unit ? (
                                            <span className="px-2.5 py-1 rounded-full text-xs font-bold border bg-gray-100 text-gray-600 border-gray-200">
                                                {product.Unit}
                                            </span>
                                        ) : (
                                            <span className="text-gray-300 text-xs italic">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {product.IsActive === true || product.IsActive === 'TRUE' ? (
                                            <span className="flex items-center gap-1.5 font-bold text-green-600 text-xs">
                                                <span className="w-2 h-2 rounded-full bg-green-500"></span> Active
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 font-bold text-red-600 text-xs">
                                                <span className="w-2 h-2 rounded-full bg-red-500"></span> Inactive
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleToggleActive(product)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 bg-white border border-gray-200 hover:border-blue-200 rounded shadow-sm"
                                                title={product.IsActive ? 'Deactivate' : 'Activate'}
                                            >
                                                {product.IsActive === true || product.IsActive === 'TRUE'
                                                    ? <ToggleRight size={16} className="text-green-500" />
                                                    : <ToggleLeft size={16} />
                                                }
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedProduct(product);
                                                    setForm({ ProductName: product.ProductName, Description: product.Description || '', Unit: product.Unit || '' });
                                                    setIsEditOpen(true);
                                                }}
                                                className="p-1.5 text-gray-400 hover:text-primary bg-white border border-gray-200 hover:border-blue-200 rounded shadow-sm"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.ProductID)}
                                                className="p-1.5 text-red-400 hover:text-white hover:bg-red-500 bg-white border border-gray-200 hover:border-red-500 rounded shadow-sm"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center py-16 text-gray-400">
                                        <Package size={40} className="mx-auto mb-3 text-gray-300" />
                                        <p className="font-medium">No products yet. Click "Add Product" to get started.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- ADD MODAL --- */}
            {isAddOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                    <form onSubmit={handleAddSubmit} className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-base font-bold text-gray-800">Add New Product</h2>
                            <button type="button" onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Product Name <span className="text-red-500">*</span></label>
                                <input
                                    required
                                    type="text"
                                    value={form.ProductName}
                                    onChange={e => setForm({ ...form, ProductName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                    placeholder="e.g. AAC Blocks"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Description <span className="text-gray-400 font-normal ml-1">(Optional)</span></label>
                                <textarea
                                    value={form.Description}
                                    onChange={e => setForm({ ...form, Description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded h-20 resize-none focus:ring-primary focus:border-primary"
                                    placeholder="Brief product description..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Unit <span className="text-gray-400 font-normal ml-1">(Optional — e.g. Kg, Litre, Piece)</span></label>
                                <input
                                    type="text"
                                    value={form.Unit}
                                    onChange={e => setForm({ ...form, Unit: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                    placeholder="e.g. Kg, Litre, Piece, Bag"
                                />
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-2">
                            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 border border-gray-300 rounded font-bold text-sm bg-white hover:bg-gray-100">Cancel</button>
                            <button type="submit" disabled={submitting} className="px-5 py-2 bg-primary text-white rounded font-bold text-sm hover:bg-blue-800 disabled:opacity-50">
                                {submitting ? 'Creating...' : 'Create Product'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- EDIT MODAL --- */}
            {isEditOpen && selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                    <form onSubmit={handleEditSubmit} className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-base font-bold text-gray-800">Edit {selectedProduct.ProductName}</h2>
                            <button type="button" onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Product Name <span className="text-red-500">*</span></label>
                                <input
                                    required
                                    type="text"
                                    value={form.ProductName}
                                    onChange={e => setForm({ ...form, ProductName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-primary focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={form.Description}
                                    onChange={e => setForm({ ...form, Description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm h-20 resize-none focus:ring-primary focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                                <input
                                    type="text"
                                    value={form.Unit}
                                    onChange={e => setForm({ ...form, Unit: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-primary focus:border-primary"
                                    placeholder="e.g. Kg, Litre, Piece, Bag"
                                />
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-2">
                            <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 border border-gray-300 rounded font-bold text-sm bg-white hover:bg-gray-100">Cancel</button>
                            <button type="submit" disabled={submitting} className="px-5 py-2 bg-primary text-white rounded font-bold text-sm hover:bg-blue-800 disabled:opacity-50">
                                {submitting ? 'Saving...' : 'Update Product'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
