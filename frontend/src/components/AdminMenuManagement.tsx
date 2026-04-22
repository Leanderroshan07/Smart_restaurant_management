import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, AlertCircle, Image as ImageIcon, Plus, Edit2, Trash2, X, Check, Maximize2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface MenuItem {
  _id?: string;
  name: string;
  description: string;
  category: string;
  price: number;
  isAvailable?: boolean;
  createdBy?: string;
  image?: string;
  updatedAt?: Date;
}

interface FormData {
  name: string;
  description: string;
  category: string;
  price: string;
  isAvailable: boolean;
  image?: string;
}

interface ResizeState {
  width: number;
  height: number;
  targetSize: 'small' | 'medium' | 'large';
}

const CATEGORIES = ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];

const initialFormData: FormData = {
  name: '',
  description: '',
  category: 'Mains',
  price: '',
  isAvailable: true,
  image: '',
};

const SIZE_PRESETS = {
  small: { width: 300, height: 225, label: 'Small (300×225)' },
  medium: { width: 400, height: 300, label: 'Medium (400×300)' },
  large: { width: 600, height: 450, label: 'Large (600×450)' },
};

export const AdminMenuManagement: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [showResizeTool, setShowResizeTool] = useState(false);
  const [resizeState, setResizeState] = useState<ResizeState>({ 
    width: 400, 
    height: 300, 
    targetSize: 'medium' 
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/menu/items');
      const data = await response.json();
      setMenuItems(data);
      setError(null);
    } catch (err) {
      setError('Failed to load menu items');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setOriginalImage(result);
        setShowResizeTool(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const resizeImage = () => {
    if (!canvasRef.current || !originalImage) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Calculate aspect ratio
      const aspectRatio = img.width / img.height;
      const targetAspectRatio = resizeState.width / resizeState.height;
      
      let sourceWidth = img.width;
      let sourceHeight = img.height;
      let sourceX = 0;
      let sourceY = 0;

      // Fit image to target dimensions while maintaining aspect ratio
      if (aspectRatio > targetAspectRatio) {
        // Image is wider - fit height
        sourceWidth = img.height * targetAspectRatio;
        sourceX = (img.width - sourceWidth) / 2;
      } else {
        // Image is taller - fit width
        sourceHeight = img.width / targetAspectRatio;
        sourceY = (img.height - sourceHeight) / 2;
      }

      canvas.width = resizeState.width;
      canvas.height = resizeState.height;
      
      ctx.drawImage(
        img,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        resizeState.width,
        resizeState.height
      );
      
      const resizedImage = canvas.toDataURL('image/jpeg', 0.92);
      setImagePreview(resizedImage);
      setFormData(prev => ({ ...prev, image: resizedImage }));
      setShowResizeTool(false);
      setOriginalImage(null);
      setSuccess('✅ Image resized successfully!');
      setTimeout(() => setSuccess(null), 2000);
    };
    img.src = originalImage;
  };

  const resetResize = () => {
    setShowResizeTool(false);
    setOriginalImage(null);
    setResizeState({ width: 400, height: 300, targetSize: 'medium' });
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setImagePreview(null);
    setOriginalImage(null);
    setShowResizeTool(false);
    setShowModal(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingId(item._id || null);
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price.toString(),
      isAvailable: item.isAvailable || true,
      image: item.image,
    });
    setImagePreview(item.image || null);
    setOriginalImage(null);
    setShowResizeTool(false);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description || !formData.category || !formData.price) {
      setError('❌ All fields are required');
      return;
    }

    if (!formData.image && !editingId) {
      setError('❌ Please upload and resize an image');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const method = editingId ? 'PUT' : 'POST';
      const endpoint = editingId 
        ? `http://localhost:5000/api/menu/items/${editingId}`
        : 'http://localhost:5000/api/menu/items';

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        price: parseFloat(formData.price),
        isAvailable: formData.isAvailable,
        image: formData.image,
      };

      console.log('Sending payload:', payload);

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();
      console.log('Response:', response.status, responseData);

      if (!response.ok) {
        throw new Error(responseData.error || `Failed to ${editingId ? 'update' : 'create'} menu item`);
      }

      await fetchMenuItems();
      setSuccess(editingId ? '✅ Menu item updated successfully!' : '✅ Menu item added successfully!');
      setShowModal(false);
      setFormData(initialFormData);
      setImagePreview(null);
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Operation failed';
      setError('❌ ' + errorMsg);
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/menu/items/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete menu item');

      await fetchMenuItems();
      setSuccess('Menu item deleted successfully!');
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete menu item');
    } finally {
      setLoading(false);
    }
  };

  // Toggle Out of Stock status
  const toggleOutOfStock = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`http://localhost:5000/api/menu/items/${id}/toggleAvailability`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update availability');
      }

      await fetchMenuItems();
      setSuccess('Stock status updated!');
      setTimeout(() => setSuccess(null), 2000);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item availability');
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 p-8">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold font-headline text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
            Menu Management
          </h1>
          <p className="text-gray-400 mt-1">Add, edit, and manage your restaurant menu items</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAddModal}
          className="px-6 py-3 bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 hover:from-cyan-500/50 hover:to-emerald-500/50 border border-cyan-500/50 rounded-xl text-cyan-200 font-bold flex items-center gap-2 transition-all"
        >
          <Plus size={20} /> Add Menu Item
        </motion.button>
      </div>

      {/* Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 glass-panel border-red-500/30 bg-red-500/10 rounded-xl text-red-200 flex items-center gap-2"
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 glass-panel border-emerald-500/30 bg-emerald-500/10 rounded-xl text-emerald-200 flex items-center gap-2"
          >
            <Check size={18} />
            {success}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.length === 0 ? (
          <div className="col-span-full text-center py-12 opacity-50">
            <ChefHat size={40} className="mx-auto mb-4" />
            <p>No menu items available. Click "Add Menu Item" to get started!</p>
          </div>
        ) : (
          menuItems.map((item) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel rounded-xl border border-cyan-500/10 hover:border-cyan-500/30 transition-all overflow-hidden flex flex-col group"
            >
              {/* Image Section */}
              <div className="h-48 w-full relative overflow-hidden bg-slate-800">
                {item.image ? (
                  <img 
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-slate-700 text-slate-500">
                    <ImageIcon size={40} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
              </div>

              {/* Content Section */}
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{item.name}</h3>

                <p className="text-gray-400 text-sm mb-2">Category: <span className="text-cyan-300">{item.category}</span></p>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-1 h-10">{item.description}</p>

                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-emerald-400">${item.price.toFixed(2)}</span>
                  <span className={`text-xs px-3 py-1 rounded-full ${
                    item.isAvailable 
                      ? 'bg-emerald-500/20 text-emerald-300' 
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openEditModal(item)}
                    className="flex-1 px-3 py-2 rounded-lg font-semibold text-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/40 transition-all flex items-center justify-center gap-2"
                  >
                    <Edit2 size={16} /> Edit
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleOutOfStock(item._id || '', item.isAvailable!)}
                    className={`flex-1 px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                      item.isAvailable
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40'
                        : 'bg-red-500/20 text-red-300 hover:bg-red-500/40'
                    }`}
                  >
                    {item.isAvailable ? 'In Stock' : 'Out Stock'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDelete(item._id || '')}
                    className="px-3 py-2 rounded-lg font-semibold text-sm bg-red-500/20 text-red-300 hover:bg-red-500/40 transition-all"
                  >
                    <Trash2 size={16} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel border border-cyan-500/30 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 flex justify-between items-center p-6 border-b border-cyan-500/10 bg-slate-900/50 backdrop-blur">
                <h2 className="text-2xl font-bold text-cyan-300">
                  {editingId ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h2>
                <motion.button
                  whileHover={{ rotate: 90 }}
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-all"
                >
                  <X size={24} className="text-gray-400" />
                </motion.button>
              </div>

              {/* Modal Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Image Upload */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-300">
                    Food Image
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="imageInput"
                    />
                    <label
                      htmlFor="imageInput"
                      className="flex cursor-pointer"
                    >
                      {imagePreview ? (
                        <div className="w-full space-y-3">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              document.getElementById('imageInput')?.click();
                            }}
                            className="w-full py-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-gray-300 text-sm font-medium transition-all flex items-center justify-center gap-2"
                          >
                            <Plus size={16} /> Change Image
                          </button>
                        </div>
                      ) : (
                        <div className="w-full h-48 border-2 border-dashed border-cyan-500/30 rounded-xl flex items-center justify-center bg-slate-800/50 hover:bg-slate-800 transition-all">
                          <div className="text-center">
                            <ImageIcon size={40} className="mx-auto text-gray-400 mb-2" />
                            <p className="text-gray-400 text-sm">Click to upload image</p>
                          </div>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-300">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleSubmit(e as any);
                    }}
                    placeholder="e.g., Grilled Salmon"
                    className="w-full px-4 py-3 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500/50 focus:outline-none transition-all"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-300">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleSubmit(e as any);
                    }}
                    placeholder="Describe the dish, ingredients, preparation..."
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500/50 focus:outline-none transition-all resize-none"
                  />
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-300">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white focus:border-cyan-500/50 focus:outline-none transition-all cursor-pointer"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-300">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleSubmit(e as any);
                    }}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500/50 focus:outline-none transition-all"
                  />
                </div>

                {/* Availability Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-800/50 border border-cyan-500/20 rounded-lg">
                  <label className="text-sm font-semibold text-gray-300">
                    Available for Sale
                  </label>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all ${
                      formData.isAvailable ? 'bg-emerald-500/40' : 'bg-red-500/40'
                    }`}
                  >
                    <motion.span
                      layout
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-all ${
                        formData.isAvailable ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </motion.button>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-6 border-t border-cyan-500/10 sticky bottom-0 bg-slate-900/50 backdrop-blur -m-6 p-6 mt-4">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-gray-300 font-semibold transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500/50 to-emerald-500/50 hover:from-cyan-500/70 hover:to-emerald-500/70 border border-cyan-400/50 rounded-lg text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                        Saving...
                      </span>
                    ) : (
                      <>✅ {editingId ? 'Update Item' : 'Add Item'} (Ctrl+Enter)</>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Resize Tool Modal */}
      <AnimatePresence>
        {showResizeTool && originalImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={resetResize}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel border border-cyan-500/30 rounded-2xl w-full max-w-2xl"
            >
            {/* Resize Header */}
            <div className="flex justify-between items-center p-6 border-b border-cyan-500/10 bg-slate-900/50 backdrop-blur">
              <h2 className="text-2xl font-bold text-cyan-300 flex items-center gap-2">
                <Maximize2 size={24} />
                Resize Food Image
              </h2>
              <motion.button
                whileHover={{ rotate: 90 }}
                onClick={resetResize}
                className="p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                <X size={24} className="text-gray-400" />
              </motion.button>
            </div>

            {/* Resize Content */}
              <div className="p-6 space-y-6 max-h-[calc(90vh-200px)] overflow-y-auto">
                {/* Preview with Auto-fit */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-300">Image Preview • Will auto-fit to dimensions below</label>
                  <div className="relative w-full bg-slate-900 rounded-lg overflow-hidden border border-cyan-500/20">
                    <img
                      ref={imageRef}
                      src={originalImage}
                      alt="Resize preview"
                      className="w-full max-h-72 object-contain bg-slate-950"
                      onLoad={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (img.width && img.height) {
                          // Auto-fit to medium size on load
                          setResizeState(prev => ({
                            ...prev,
                            width: 400,
                            height: 300,
                            targetSize: 'medium'
                          }));
                        }
                      }}
                    />
                  </div>
                  {imageRef.current && (
                    <p className="text-xs text-gray-500">
                      Original size: {imageRef.current.naturalWidth} × {imageRef.current.naturalHeight} px
                    </p>
                  )}
                </div>

                {/* Resize Dimensions */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-300">Width (px)</label>
                    <input
                      type="number"
                      min="50"
                      max="1200"
                      value={resizeState.width}
                      onChange={(e) => {
                        const val = Math.max(50, parseInt(e.target.value) || 0);
                        setResizeState(prev => ({ ...prev, width: val }));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') resizeImage();
                      }}
                      className="w-full px-4 py-2 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white focus:border-cyan-500/50 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-300">Height (px)</label>
                    <input
                      type="number"
                      min="50"
                      max="1200"
                      value={resizeState.height}
                      onChange={(e) => {
                        const val = Math.max(50, parseInt(e.target.value) || 0);
                        setResizeState(prev => ({ ...prev, height: val }));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') resizeImage();
                      }}
                      className="w-full px-4 py-2 bg-slate-800/50 border border-cyan-500/20 rounded-lg text-white focus:border-cyan-500/50 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Preset Resize Sizes */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-300">Quick Presets</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setResizeState({ width: 300, height: 225, targetSize: 'small' })}
                      className="py-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-sm text-gray-300 font-medium transition-all border border-slate-600/50"
                    >
                      Small 300×225
                    </button>
                    <button
                      type="button"
                      onClick={() => setResizeState({ width: 400, height: 300, targetSize: 'medium' })}
                      className="py-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-sm text-gray-300 font-medium transition-all border border-slate-600/50"
                    >
                      Medium 400×300
                    </button>
                    <button
                      type="button"
                      onClick={() => setResizeState({ width: 600, height: 450, targetSize: 'large' })}
                      className="py-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-sm text-gray-300 font-medium transition-all border border-slate-600/50"
                    >
                      Large 600×450
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">💡 Image auto-fits to dimensions while maintaining aspect ratio • Press Enter to apply</p>
                </div>

                {/* Hidden Canvas */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-cyan-500/10 sticky bottom-0 bg-slate-900/50 backdrop-blur -m-6 p-6 mt-auto">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={resetResize}
                    className="flex-1 px-4 py-3 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-gray-300 font-semibold transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={resizeImage}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500/50 to-emerald-500/50 hover:from-cyan-500/70 hover:to-emerald-500/70 border border-cyan-400/50 rounded-lg text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <Check size={18} /> Apply Resize (Enter)
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
