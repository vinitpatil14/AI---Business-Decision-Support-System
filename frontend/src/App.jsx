import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, ShoppingCart, Package, DollarSign, Brain, 
  Users, Settings, LogOut, Plus, RefreshCw, Trash2, Download, 
  AlertTriangle, FileText, CheckCircle, Clock, Bell, User, 
  ChevronRight, Check, X, ShieldAlert, Sparkles, Database, Landmark, Percent, Briefcase, Camera
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, CartesianGrid 
} from 'recharts';

// API Environment Safe URL Setup (Ready for Live Production Deployment)
const API_URL = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin);
axios.defaults.baseURL = API_URL;

const CHART_COLORS = ['#8B5CF6', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#EF4444'];

export default function App() {
  // Session States
  const [token, setToken] = useState(localStorage.getItem('bdss_token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('bdss_user') || 'null'));
  const [authError, setAuthError] = useState('');
  const [isLoginView, setIsLoginView] = useState(true);

  // App UI/Tab states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOffline, setIsOffline] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Custom Toast Notifications
  const [toasts, setToasts] = useState([]);

  // Business Configurations (Custom Business/Project profiles saved in settings)
  const [sysSettings, setSysSettings] = useState({
    companyName: 'AuraDecide AI',
    currency: '$',
    taxRate: '0.08',
    aiModel: 'llama3.1:8b'
  });

  // Auth Inputs
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');

  // Core Data States
  const [dashboardData, setDashboardData] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [profitability, setProfitability] = useState(null);
  const [employees, setEmployees] = useState([]);
  
  // Profile Update Form
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', avatar: '' });
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  // HTML5 Image Crop States
  const [cropImageSrc, setCropImageSrc] = useState('');
  const [zoom, setZoom] = useState(1);
  const [showCropModal, setShowCropModal] = useState(false);

  // Add Customer Form
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', address: '' });
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  // AI States
  const [aiReport, setAiReport] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [activeAiModule, setActiveAiModule] = useState('');

  // Form Inputs
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', price: '', cost: '', categoryId: '', supplierId: '', quantity: '10', minStockLevel: '5', maxStockLevel: '100', location: '' });
  const [newExpense, setNewExpense] = useState({ category: 'Marketing', amount: '', description: '' });
  const [newSale, setNewSale] = useState({ customerId: '', items: [], discount: '0', tax: '0', paymentStatus: 'PAID', paymentMethod: 'Cash', partialPaidAmount: '' });
  const [posItem, setPosItem] = useState({ productId: '', quantity: '1' });
  const [newEmployee, setNewEmployee] = useState({ name: '', email: '', password: '', role: 'STAFF', position: '', salary: '' });

  // Toast Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // JWT Token setup
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      checkApiHealth();
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Load database items on tab changes
  useEffect(() => {
    if (token) {
      fetchNotifications();
      fetchDashboardData();
      fetchProducts();
      fetchCategories();
      fetchSuppliers();
      fetchCustomers();
      fetchSales();
      fetchExpenses();
      fetchProfitability();
      fetchEmployees();
      fetchSettings();
      if (user) {
        setProfileForm({ 
          name: user.name, 
          email: user.email, 
          phone: user.phone || '',
          avatar: user.avatar || ''
        });
        setAvatarPreview(user.avatar || '');
      }
    }
  }, [token, activeTab]);

  const checkApiHealth = async () => {
    try {
      await axios.get('/health');
      setIsOffline(false);
    } catch (e) {
      console.warn('API is offline. Entering preview mode.');
      setIsOffline(true);
      loadMockData();
    }
  };

  const loadMockData = () => {
    setNotifications([
      { id: 1, message: 'Stock warning: Product "Ergonomic Mesh Chair" has dropped to low stock. Quantity: 6, Minimum: 10', type: 'Low Stock', isRead: false, createdAt: new Date() },
      { id: 2, message: 'Approval Needed: A high expense of $4200.00 is pending manager review.', type: 'High Expense', isRead: false, createdAt: new Date() }
    ]);
    setDashboardData({
      metrics: { sales30Days: 45843.96, salesCount30Days: 14, lowStockCount: 1, customersCount: 3, expenses30Days: 14700.50 },
      recentSales: [
        { id: 101, createdAt: new Date(), customer: { name: 'Acme Corporation' }, totalAmount: 12000, paymentStatus: 'PAID' },
        { id: 102, createdAt: new Date(), customer: { name: 'Nexus Retail Inc.' }, totalAmount: 9750, paymentStatus: 'PAID' },
        { id: 103, createdAt: new Date(), customer: { name: 'Jane Doe' }, totalAmount: 249.99, paymentStatus: 'PARTIAL' }
      ],
      weeklySales: [
        { week: 'Week 1', amount: 8400 },
        { week: 'Week 2', amount: 12545 },
        { week: 'Week 3', amount: 9840 },
        { week: 'Week 4', amount: 15058 }
      ],
      salesByCategory: [
        { category: 'Electronics', value: 27800 },
        { category: 'Furniture', value: 9540 },
        { category: 'Office Supplies', value: 8503 }
      ],
      expensesByCategory: [
        { category: 'Rent', value: 2500 },
        { category: 'Marketing', value: 5700 },
        { category: 'Utilities', value: 600 },
        { category: 'Salaries', value: 5000 },
        { category: 'Inventory', value: 900 }
      ]
    });
    setProducts([
      { id: 1, name: 'Titan Pro 15 Laptop', sku: 'PROD-LAPTOP-01', price: 1200, cost: 800, category: { name: 'Electronics' }, supplier: { name: 'TechDistributors' }, inventory: { quantity: 28, minStockLevel: 10, location: 'Aisle 3' } },
      { id: 2, name: 'AeroMax 5G Smartphone', sku: 'PROD-PHONE-02', price: 650, cost: 420, category: { name: 'Electronics' }, supplier: { name: 'TechDistributors' }, inventory: { quantity: 42, minStockLevel: 15, location: 'Aisle 3' } },
      { id: 3, name: 'Ergonomic Mesh Chair', sku: 'PROD-CHAIR-03', price: 249.99, cost: 130, category: { name: 'Furniture' }, supplier: { name: 'Luxe Furniture' }, inventory: { quantity: 6, minStockLevel: 10, location: 'Bulky Area' } }
    ]);
    setCategories([{ id: 1, name: 'Electronics' }, { id: 2, name: 'Office Supplies' }, { id: 3, name: 'Furniture' }]);
    setSuppliers([{ id: 1, name: 'TechDistributors Inc.' }, { id: 2, name: 'Global Office Goods' }, { id: 3, name: 'Luxe Furniture Ltd.' }]);
    setCustomers([
      { id: 1, name: 'Acme Corporation', email: 'procurement@acme.com', phone: '+1 555-111-2222', address: '123 Tech Parkway' },
      { id: 2, name: 'Jane Doe', email: 'jane.doe@personal.com', phone: '+1 555-333-4444', address: '456 Maple Rd' },
      { id: 3, name: 'Nexus Retail Inc.', email: 'billing@nexusretail.com', phone: '+1 555-555-6666', address: '789 Commercial Blvd' }
    ]);
    setExpenses([
      { id: 1, category: 'Rent', amount: 2500, description: 'Monthly main office lease', status: 'APPROVED', date: new Date() },
      { id: 2, category: 'Marketing', amount: 4200, description: 'Promotional Billboard Campaign', status: 'PENDING', date: new Date() },
      { id: 3, category: 'Utilities', amount: 600, description: 'Electric and Water bills', status: 'APPROVED', date: new Date() }
    ]);
    setProfitability({ totalRevenue: 45843.96, cogs: 28400, grossProfit: 17443.96, totalExpenses: 8100, netProfit: 9343.96, profitMargin: 20.38 });
    setEmployees([
      { id: 1, name: 'John Doe', email: 'admin@bdss.com', position: 'General Manager', salary: 95000, status: 'Active' },
      { id: 2, name: 'Sarah Smith', email: 'manager@bdss.com', position: 'Operations Lead', salary: 72000, status: 'Active' }
    ]);
  };

  // --- API DATA FETCHING ---
  const fetchNotifications = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchDashboardData = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/analytics/dashboard');
      setDashboardData(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchProducts = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/inventory/products');
      setProducts(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchCategories = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/inventory/categories');
      setCategories(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchSuppliers = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/inventory/suppliers');
      setSuppliers(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchCustomers = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/sales/customers');
      setCustomers(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchSales = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/sales');
      setSales(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchExpenses = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/finance/expenses');
      setExpenses(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchProfitability = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/finance/profitability');
      setProfitability(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchEmployees = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/employees');
      setEmployees(res.data);
    } catch (e) { checkApiHealth(); }
  };

  const fetchSettings = async () => {
    if (isOffline) return;
    try {
      const res = await axios.get('/api/settings');
      if (Object.keys(res.data).length > 0) {
        setSysSettings(prev => ({ ...prev, ...res.data }));
      }
    } catch (e) { checkApiHealth(); }
  };

  // --- ACTIONS ---

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await axios.post('/api/auth/login', { email: authEmail, password: authPassword });
      const { token, user } = res.data;
      localStorage.setItem('bdss_token', token);
      localStorage.setItem('bdss_user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      showToast(`Welcome back, ${user.name}! Authentication verified.`, 'success');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Authentication credentials refused. Verify server connection.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await axios.post('/api/auth/register', { 
        email: authEmail, 
        password: authPassword, 
        name: authName, 
        role: 'ADMIN',
        position: 'System Administrator',
        salary: '100000'
      });
      const { token, user } = res.data;
      localStorage.setItem('bdss_token', token);
      localStorage.setItem('bdss_user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      showToast('Administrative account registered successfully!', 'success');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Registration failed.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bdss_token');
    localStorage.removeItem('bdss_user');
    setToken('');
    setUser(null);
    showToast('Session terminated successfully.', 'info');
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (isOffline) {
      const updatedUser = { ...user, name: profileForm.name, email: profileForm.email, avatar: profileForm.avatar };
      localStorage.setItem('bdss_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      showToast('Profile name updated locally.', 'success');
      return;
    }
    try {
      const res = await axios.put('/api/auth/profile', profileForm);
      const updatedUser = res.data.user;
      localStorage.setItem('bdss_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      showToast('Profile settings saved successfully.', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update profile.', 'error');
    }
  };

  // HTML5 Profile Cropper trigger
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCropImageSrc(reader.result);
        setZoom(1);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropSave = () => {
    const img = new Image();
    img.src = cropImageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const size = 150; // standard output size
      
      canvas.width = size;
      canvas.height = size;
      
      const cx = img.width / 2;
      const cy = img.height / 2;
      const s = Math.min(img.width, img.height) / zoom;
      
      const sx = cx - s / 2;
      const sy = cy - s / 2;
      
      ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
      
      const base64 = canvas.toDataURL('image/png');
      setProfileForm(prev => ({ ...prev, avatar: base64 }));
      setAvatarPreview(base64);
      setShowCropModal(false);
      showToast('Profile picture cropped! Click "Update Profile Name" to save.', 'info');
    };
  };

  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    if (isOffline) {
      const mockCust = {
        id: Date.now(),
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        address: newCustomer.address
      };
      setCustomers(prev => [...prev, mockCust]);
      setNewCustomer({ name: '', email: '', phone: '', address: '' });
      setShowCustomerModal(false);
      showToast('Customer registered locally.', 'success');
      return;
    }
    try {
      const res = await axios.post('/api/sales/customers', newCustomer);
      setCustomers(prev => [...prev, res.data]);
      setNewCustomer({ name: '', email: '', phone: '', address: '' });
      setShowCustomerModal(false);
      showToast('New client profile added to database.', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to register customer.', 'error');
    }
  };

  const markNotificationRead = async (id) => {
    if (isOffline) {
      setNotifications(prev => prev.filter(n => n.id !== id));
      showToast('Notification cleared.', 'info');
      return;
    }
    try {
      await axios.put(`/api/notifications/${id}/read`);
      fetchNotifications();
      fetchDashboardData();
      showToast('Notification cleared.', 'info');
    } catch (e) { console.error(e); }
  };

  const clearAllNotifications = async () => {
    if (isOffline) {
      setNotifications([]);
      showToast('All notifications cleared.', 'info');
      return;
    }
    try {
      await axios.put('/api/notifications/read-all');
      fetchNotifications();
      fetchDashboardData();
      showToast('All notifications cleared.', 'info');
    } catch (e) { console.error(e); }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (isOffline) {
      const newProd = {
        id: Date.now(),
        name: newProduct.name,
        sku: newProduct.sku,
        price: parseFloat(newProduct.price),
        cost: parseFloat(newProduct.cost),
        category: { name: categories.find(c => c.id === parseInt(newProduct.categoryId))?.name || 'Misc' },
        supplier: { name: suppliers.find(s => s.id === parseInt(newProduct.supplierId))?.name || 'Primary' },
        inventory: { quantity: parseInt(newProduct.quantity), minStockLevel: parseInt(newProduct.minStockLevel), location: newProduct.location }
      };
      setProducts(prev => [...prev, newProd]);
      setNewProduct({ name: '', sku: '', price: '', cost: '', categoryId: '', supplierId: '', quantity: '10', minStockLevel: '5', maxStockLevel: '100', location: '' });
      showToast('Product registered locally (Sandbox mode).', 'success');
      return;
    }
    try {
      await axios.post('/api/inventory/products', newProduct);
      fetchProducts();
      setNewProduct({ name: '', sku: '', price: '', cost: '', categoryId: '', supplierId: '', quantity: '10', minStockLevel: '5', maxStockLevel: '100', location: '' });
      showToast('New product added to catalog database.', 'success');
    } catch (err) { showToast(err.response?.data?.error || 'Failed to add product', 'error'); }
  };

  const handleAdjustStock = async (prodId, amount) => {
    if (isOffline) {
      setProducts(prev => prev.map(p => {
        if (p.id === prodId) {
          const newQty = Math.max(0, p.inventory.quantity + amount);
          return { ...p, inventory: { ...p.inventory, quantity: newQty } };
        }
        return p;
      }));
      showToast('Stock quantities adjusted locally.', 'info');
      return;
    }
    try {
      await axios.put(`/api/inventory/products/${prodId}/stock`, { quantityChange: amount });
      fetchProducts();
      showToast('Database stock level adjusted.', 'success');
    } catch (err) { showToast('Failed to adjust stock', 'error'); }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (isOffline) {
      const parsedAmt = parseFloat(newExpense.amount);
      const mockExp = {
        id: Date.now(),
        category: newExpense.category,
        amount: parsedAmt,
        description: newExpense.description,
        status: parsedAmt >= 3000 ? 'PENDING' : 'APPROVED',
        date: new Date()
      };
      setExpenses(prev => [mockExp, ...prev]);
      if (parsedAmt >= 3000) {
        setNotifications(prev => [
          { id: Date.now(), message: `Approval Needed: A high expense of $${parsedAmt.toFixed(2)} under category "${newExpense.category}" requires manager review.`, type: 'High Expense', isRead: false, createdAt: new Date() },
          ...prev
        ]);
        showToast('High expense logged. Awaiting authorization flags.', 'warning');
      } else {
        showToast('Expense logged successfully.', 'success');
      }
      setNewExpense({ category: 'Marketing', amount: '', description: '' });
      return;
    }
    try {
      const res = await axios.post('/api/finance/expenses', newExpense);
      fetchExpenses();
      fetchProfitability();
      setNewExpense({ category: 'Marketing', amount: '', description: '' });
      if (res.data.status === 'PENDING') {
        showToast('High value expense registered. Verification flagged.', 'warning');
      } else {
        showToast('Corporate expense logged.', 'success');
      }
    } catch (err) { showToast('Failed to record expense', 'error'); }
  };

  const handleApproveExpense = async (expId, approve) => {
    if (isOffline) {
      setExpenses(prev => prev.map(e => e.id === expId ? { ...e, status: approve ? 'APPROVED' : 'REJECTED' } : e));
      showToast(approve ? 'Expense approved.' : 'Expense rejected.', 'info');
      return;
    }
    try {
      await axios.put(`/api/finance/expenses/${expId}/approve`, { approve });
      fetchExpenses();
      fetchProfitability();
      showToast(approve ? 'Expense verified and approved.' : 'Expense rejected.', 'success');
    } catch (err) { showToast('Failed to process approval', 'error'); }
  };

  const handleQuickAddPOS = (prodId) => {
    const selectedProd = products.find(p => p.id === prodId);
    if (!selectedProd) return;

    // Check stock limit in cart
    const qtyInCart = newSale.items.find(item => item.productId === selectedProd.id)?.quantity || 0;
    if (selectedProd.inventory?.quantity <= qtyInCart) {
      showToast(`Cannot add. Insufficient stock for "${selectedProd.name}".`, 'error');
      return;
    }

    const existingIndex = newSale.items.findIndex(item => item.productId === selectedProd.id);
    if (existingIndex > -1) {
      const updatedItems = [...newSale.items];
      updatedItems[existingIndex].quantity += 1;
      setNewSale(prev => ({ ...prev, items: updatedItems }));
    } else {
      setNewSale(prev => ({
        ...prev,
        items: [...prev.items, { productId: selectedProd.id, name: selectedProd.name, price: selectedProd.price, quantity: 1 }]
      }));
    }
    showToast(`${selectedProd.name} added to cart.`, 'success');
  };

  const handleAddPOSItem = () => {
    if (!posItem.productId) return;
    const selectedProd = products.find(p => p.id === parseInt(posItem.productId));
    if (!selectedProd) return;

    const orderQty = parseInt(posItem.quantity) || 1;
    const qtyInCart = newSale.items.find(item => item.productId === selectedProd.id)?.quantity || 0;
    
    if (selectedProd.inventory?.quantity < (qtyInCart + orderQty)) {
      showToast(`Insufficient stock available for "${selectedProd.name}".`, 'error');
      return;
    }

    const existingIndex = newSale.items.findIndex(item => item.productId === selectedProd.id);
    if (existingIndex > -1) {
      const updatedItems = [...newSale.items];
      updatedItems[existingIndex].quantity += orderQty;
      setNewSale(prev => ({ ...prev, items: updatedItems }));
    } else {
      setNewSale(prev => ({
        ...prev,
        items: [...prev.items, { productId: selectedProd.id, name: selectedProd.name, price: selectedProd.price, quantity: orderQty }]
      }));
    }
    showToast('Item appended to cart.', 'success');
    setPosItem({ productId: '', quantity: '1' });
  };

  const handleRemovePOSItem = (productId) => {
    setNewSale(prev => ({
      ...prev,
      items: prev.items.filter(item => item.productId !== productId)
    }));
    showToast('Item removed from cart.', 'info');
  };

  const handleRecordSale = async () => {
    if (newSale.items.length === 0) return showToast('POS Cart is empty.', 'error');
    
    if (isOffline) {
      const total = newSale.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
      const mockSale = {
        id: Date.now(),
        createdAt: new Date(),
        customer: newSale.customerId ? { name: customers.find(c => c.id === parseInt(newSale.customerId))?.name || 'Client' } : null,
        totalAmount: total,
        paymentStatus: newSale.paymentStatus,
        items: newSale.items.map(item => ({ product: { name: item.name }, quantity: item.quantity, unitPrice: item.price }))
      };
      setSales(prev => [mockSale, ...prev]);
      setNewSale({ customerId: '', items: [], discount: '0', tax: '0', paymentStatus: 'PAID', paymentMethod: 'Cash', partialPaidAmount: '' });
      showToast('Sale logged successfully (Sandbox Mode).', 'success');
      return;
    }

    try {
      const subtotal = newSale.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
      const calculatedTax = subtotal * parseFloat(sysSettings.taxRate);

      const requestBody = {
        customerId: newSale.customerId ? parseInt(newSale.customerId) : null,
        items: newSale.items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        discount: parseFloat(newSale.discount) || 0,
        tax: calculatedTax,
        paymentStatus: newSale.paymentStatus,
        paymentMethod: newSale.paymentMethod,
        partialPaidAmount: newSale.paymentStatus === 'PARTIAL' ? parseFloat(newSale.partialPaidAmount) : null
      };

      await axios.post('/api/sales', requestBody);
      fetchSales();
      fetchProducts();
      fetchDashboardData();
      setNewSale({ customerId: '', items: [], discount: '0', tax: '0', paymentStatus: 'PAID', paymentMethod: 'Cash', partialPaidAmount: '' });
      showToast('Checkout transaction logged. Invoice generated.', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Transaction refused.', 'error');
    }
  };

  const downloadInvoicePDF = async (saleId, invNumber) => {
    if (isOffline) {
      showToast('PDF compilation is unavailable in Sandbox Preview Mode.', 'warning');
      return;
    }
    try {
      showToast('Generating invoice document...', 'info');
      const res = await axios.get(`/api/sales/${saleId}/invoice/pdf`, {
        responseType: 'blob'
      });
      const file = new Blob([res.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `Invoice-${invNumber || 'RECEIPT'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      showToast('Invoice PDF downloaded successfully.', 'success');
    } catch (err) {
      showToast('Failed to download invoice PDF from API.', 'error');
    }
  };

  const downloadReportCSV = () => {
    if (isOffline) {
      showToast('CSV export unavailable in Sandbox Preview Mode.', 'warning');
      return;
    }
    showToast('Exporting transaction files...', 'info');
    // Implement standard client CSV generator
    let csvContent = "data:text/csv;charset=utf-8,Transaction ID,Customer Name,Invoice ID,Total Billing,Status\n";
    sales.forEach(s => {
      const name = s.customer ? s.customer.name : 'Walk-in client';
      csvContent += `${s.id},${name},${s.invoice?.invoiceNumber || ''},${s.totalAmount},${s.paymentStatus}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_report.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Report CSV saved.', 'success');
  };

  const runAiAnalysis = async (moduleType) => {
    setActiveAiModule(moduleType);
    setAiLoading(true);
    setAiReport('');
    
    let endpoint = '/api/ai/forecast';
    if (moduleType === 'restock') endpoint = '/api/ai/restock';
    if (moduleType === 'expenses') endpoint = '/api/ai/expenses';

    try {
      const res = await axios.post(endpoint);
      setAiReport(res.data.report);
      showToast('AI analysis report generated successfully.', 'success');
    } catch (e) {
      setTimeout(() => {
        if (moduleType === 'forecast') {
          setAiReport(`### 📈 AI Sales Forecast Report (Offline Preview)
- **Projected Week 1 Sales**: $12,125.00
- **Projected Week 2 Sales**: $13,400.00
- **Trend Line**: Upward growth (electronics driven).
- **Suggestions**: Run promo bundles on smartphone inventory. Push premium office chairs.`);
        } else if (moduleType === 'restock') {
          setAiReport(`### 📦 Supply Chain & Restock Audit (Offline Preview)
- **Urgent Reorders**: 
  - *Ergonomic Mesh Chair* (PROD-CHAIR-03): Reorder **34 units** immediately from **Luxe Furniture Ltd.**
- **Lead-Time Cushions**:
  - Increase buffer by 5 days on German shipments.`);
        } else {
          setAiReport(`### 🔍 Expense Anomaly Detection Audit (Offline Preview)
- **Spike Warning**: Marketing expense #2 ($4,200) is **280%** above historical averages.
- **Budget Leak**: Utilities represent 12% of total costs. Investigate smart thermostats.`);
        }
        showToast('AI fallback analysis report generated.', 'success');
      }, 1500);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    if (isOffline) {
      const mockEmp = {
        id: Date.now(),
        name: newEmployee.name,
        email: newEmployee.email,
        position: newEmployee.position,
        salary: parseFloat(newEmployee.salary),
        status: 'Active'
      };
      setEmployees(prev => [...prev, mockEmp]);
      setNewEmployee({ name: '', email: '', password: '', role: 'STAFF', position: '', salary: '' });
      showToast('Employee added locally.', 'success');
      return;
    }
    try {
      await axios.post('/api/employees', newEmployee);
      fetchEmployees();
      setNewEmployee({ name: '', email: '', password: '', role: 'STAFF', position: '', salary: '' });
      showToast('Employee profile added to registry.', 'success');
    } catch (err) { 
      showToast(err.response?.data?.error || 'Failed to create employee profile', 'error'); 
    }
  };

  const handleSaveSetting = async (key, val) => {
    setSysSettings(prev => ({ ...prev, [key]: val }));
    showToast(`System config "${key}" updated.`, 'info');
    if (isOffline) return;
    try {
      await axios.post('/api/settings', { key, value: val });
    } catch (e) { console.error('Failed to save settings'); }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center p-6 relative overflow-hidden bg-slate-950">
        <div className="absolute top-10 left-10 w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-cyan-700/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        
        {/* Features card */}
        <div className="hidden lg:flex flex-col max-w-md p-8 space-y-6 text-left shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
              <Brain className="h-8 w-8 text-cyan-400" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white font-outfit">AuraDecide</h2>
          </div>
          <p className="text-sm text-brand-textMuted leading-relaxed">
            Enterprise Cognitive Decision Support Suite powered by local deep learning. Audit finances, project growth metrics, and manage logistics safety cushions out of one unified panel.
          </p>
          <div className="space-y-4 pt-4 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-3.5 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Full POS Billing & PDF Invoices</span>
            </div>
            <div className="flex items-center gap-3.5 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Inventory min-stock threshold triggers</span>
            </div>
            <div className="flex items-center gap-3.5 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Llama 3.1 Decision Intelligence audits</span>
            </div>
          </div>
        </div>

        <div className="hidden lg:block w-px h-80 bg-white/10 mx-12"></div>

        {/* Form Panel */}
        <div className="w-full max-w-md glass-card rounded-3xl p-8 glow-purple border border-white/10 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <h2 className="text-2xl font-extrabold font-outfit text-white tracking-tight">
              {isLoginView ? 'Authenticate Session' : 'Onboard Administrator'}
            </h2>
            <p className="text-brand-textMuted text-[10px] uppercase tracking-widest font-extrabold mt-1.5">
              Secure Gateway
            </p>
          </div>

          <form onSubmit={isLoginView ? handleLogin : handleRegister} className="space-y-5">
            {!isLoginView && (
              <div>
                <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Display Name</label>
                <input 
                  type="text" 
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-semibold"
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Email Address</label>
              <input 
                type="email" 
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@bdss.com"
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Password</label>
              <input 
                type="password" 
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-semibold"
                required
              />
            </div>

            {authError && (
              <div className="p-3 bg-rose-950/20 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2 font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-extrabold py-3.5 rounded-xl transition-all duration-300 transform active:scale-[0.98] shadow-xl shadow-purple-600/20 text-xs uppercase tracking-wider"
            >
              {isLoginView ? 'Authenticate' : 'Register & Login'}
            </button>
          </form>

          {/* Seed onboarding credentials */}
          <div className="mt-6 p-3 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col items-center">
            <span className="text-[9px] uppercase text-brand-textMuted font-extrabold tracking-widest mb-1.5 flex items-center gap-1">
              <Clock className="h-3 w-3 text-indigo-400" /> Default Seed Accounts
            </span>
            <div className="text-[10px] text-slate-300 font-mono space-y-0.5">
              <div>Admin: <span className="text-white font-bold">admin@bdss.com</span> / <span className="text-cyan-400">admin123</span></div>
              <div>Staff: <span className="text-white font-bold">staff@bdss.com</span> / <span className="text-cyan-400">staff123</span></div>
            </div>
          </div>

          <div className="mt-5 text-center">
            <button 
              onClick={() => { setIsLoginView(!isLoginView); setAuthError(''); }}
              className="text-xs text-brand-textMuted hover:text-white transition-colors underline underline-offset-4 font-semibold"
            >
              {isLoginView ? "Need administrative setup?" : 'Back to session authentication'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      
      {/* Toast Alerts */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full">
        {toasts.map(t => (
          <div 
            key={t.id} 
            className={`glass-card p-4 rounded-2xl border flex items-center gap-3.5 shadow-2xl animate-in slide-in-from-bottom-5 duration-300 ${
              t.type === 'success' ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-300 glow-green' :
              t.type === 'error' ? 'border-rose-500/35 bg-rose-950/20 text-rose-300 glow-pink' :
              'border-indigo-500/35 bg-indigo-950/20 text-indigo-300 glow-purple'
            }`}
          >
            {t.type === 'success' ? <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" /> :
             t.type === 'error' ? <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" /> :
             <AlertTriangle className="h-5 w-5 text-indigo-400 shrink-0" />}
            <span className="text-xs font-bold leading-relaxed flex-1">{t.message}</span>
            <button 
              onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))} 
              className="text-brand-textMuted hover:text-white shrink-0 p-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* FIXED HEIGHT SIDEBAR */}
      <aside className="w-full md:w-64 h-screen sticky top-0 bg-[#06030b]/60 border-r border-white/5 flex flex-col p-6 shrink-0 z-10 overflow-hidden">
        
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 mb-8 px-2 shrink-0">
          <div className="p-2.5 bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 rounded-2xl shadow-lg shadow-purple-600/30 relative">
            <div className="absolute inset-0 bg-cyan-400 rounded-2xl blur-sm opacity-20"></div>
            <Brain className="h-5.5 w-5.5 text-white z-10 relative" />
          </div>
          <div>
            <span className="font-outfit font-extrabold text-white text-lg tracking-tight block truncate max-w-[130px]">
              {sysSettings.companyName}
            </span>
            <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-extrabold flex items-center gap-1.5 mt-0.5">
              <Sparkles className="h-2.5 w-2.5 animate-spin" /> Cognitive Suite
            </span>
          </div>
        </div>

        {/* User Card with Cropped Profile Avatar */}
        <div className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/5 rounded-2xl mb-6 shrink-0">
          {avatarPreview ? (
            <img 
              src={avatarPreview} 
              alt="Cashier Avatar" 
              className="h-9 w-9 border border-purple-500/40 rounded-xl object-cover shrink-0" 
            />
          ) : (
            <div className="h-9 w-9 bg-gradient-to-tr from-purple-500/20 to-cyan-500/20 border border-purple-500/30 rounded-xl flex items-center justify-center text-cyan-400 font-bold uppercase text-sm shrink-0">
              {user?.name?.slice(0, 2) || 'SA'}
            </div>
          )}
          <div className="overflow-hidden">
            <span className="text-xs font-bold text-white block truncate">{user?.name}</span>
            <span className="text-[9px] text-brand-textMuted font-bold uppercase tracking-wider block mt-0.5">{user?.role}</span>
          </div>
        </div>

        {/* SCROLLABLE INNER NAVIGATION */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'sales', label: 'POS & Billing', icon: ShoppingCart },
            { id: 'inventory', label: 'Inventory Catalog', icon: Package },
            { id: 'finance', label: 'Expenses & Finance', icon: DollarSign },
            { id: 'ai_engine', label: 'AI Decision Center', icon: Brain },
            { id: 'employees', label: 'HR Directory', icon: Users },
            { id: 'about', label: 'About AuraDecide', icon: Sparkles },
            { id: 'settings', label: 'System Settings', icon: Settings }
          ].map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setShowNotifications(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all group border border-transparent ${
                  active 
                    ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 text-white shadow-xl shadow-purple-600/15 border-l-2 border-l-cyan-300' 
                    : 'text-brand-textMuted hover:text-white hover:bg-white/5 hover:border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4.5 w-4.5 ${active ? 'text-white' : 'text-brand-textMuted group-hover:text-white'}`} />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className={`h-4 w-4 transition-transform ${active ? 'opacity-100 rotate-90' : 'opacity-0 group-hover:opacity-40'}`} />
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-white/5 shrink-0 space-y-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-white hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Header Console */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 sticky top-0 bg-[#06030b]/75 backdrop-blur-xl z-20">
          <div className="flex flex-col">
            <h2 className="text-xl font-outfit font-extrabold text-white tracking-tight capitalize">
              {activeTab.replace('_', ' ')}
            </h2>
            <span className="text-[9px] uppercase tracking-wider text-brand-textMuted mt-0.5">Control Panel</span>
          </div>
          
          <div className="flex items-center gap-5">
            {/* System Badges */}
            <div className="hidden lg:flex items-center gap-3.5 border border-white/5 bg-white/[0.01] px-4 py-1.5 rounded-full text-[10px] font-bold text-brand-textMuted uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${isOffline ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                Host: {isOffline ? 'PREVIEW' : 'CONNECTED'}
              </span>
              <span className="h-3 w-px bg-white/10"></span>
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-purple-400" /> Database: SQLite
              </span>
              <span className="h-3 w-px bg-white/10"></span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-spin" /> Engine: {sysSettings.aiModel}
              </span>
            </div>

            {/* Alert bell */}
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 text-brand-textMuted hover:text-white hover:bg-white/5 rounded-xl border border-white/5 transition-all"
            >
              <Bell className="h-4.5 w-4.5" />
              {notifications.filter(n => !n.isRead).length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full animate-ping"></span>
              )}
            </button>

            {/* FIXED HIGH-CONTRAST OPAQUE Notification Popover (Bedsheet block fix) */}
            {showNotifications && (
              <div className="absolute right-8 top-16 w-80 bg-[#0e0a24] border border-purple-500/20 rounded-2xl shadow-2xl p-4 z-[999] animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-2.5">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Notifications Log</span>
                  {notifications.length > 0 && (
                    <button 
                      onClick={clearAllNotifications}
                      className="text-[9px] font-bold text-purple-400 hover:text-white transition-colors"
                    >
                      CLEAR ALL
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2.5">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8 text-xs text-brand-textMuted font-semibold">No alerts currently active</div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        className={`p-3 rounded-xl border text-xs flex gap-2.5 relative bg-slate-950/50 ${
                          n.type === 'Low Stock' 
                            ? 'border-amber-500/30 text-amber-200' 
                            : n.type === 'High Expense'
                            ? 'border-rose-500/30 text-rose-200'
                            : 'border-white/5 text-slate-200'
                        }`}
                      >
                        <AlertTriangle className={`h-4.5 w-4.5 shrink-0 ${n.type === 'Low Stock' ? 'text-amber-400' : 'text-rose-400'} mt-0.5`} />
                        <div className="flex-1 pr-4">
                          <p className="leading-relaxed font-bold">{n.message}</p>
                          <span className="text-[9px] text-brand-textMuted mt-1.5 block">
                            {new Date(n.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <button 
                          onClick={() => markNotificationRead(n.id)}
                          className="absolute right-2.5 top-2.5 text-brand-textMuted hover:text-white transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable View Area */}
        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar max-w-6xl w-full mx-auto space-y-8">

          {/* VIEW: DASHBOARD */}
          {activeTab === 'dashboard' && dashboardData && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Sales (30 Days)', val: `${sysSettings.currency}${dashboardData.metrics.sales30Days.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: ShoppingCart, gradient: 'from-purple-600 via-indigo-600 to-cyan-500', glow: 'glow-purple', border: 'border-b-purple-500' },
                  { label: 'Expenses (30 Days)', val: `${sysSettings.currency}${dashboardData.metrics.expenses30Days.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: DollarSign, gradient: 'from-rose-600 via-pink-500 to-purple-500', glow: 'glow-pink', border: 'border-b-rose-500' },
                  { label: 'Low Stock Alerts', val: dashboardData.metrics.lowStockCount, icon: AlertTriangle, gradient: 'from-amber-500 to-yellow-400', glow: 'glow-cyan', border: 'border-b-amber-500' },
                  { label: 'Total CRM Clients', val: dashboardData.metrics.customersCount, icon: Users, gradient: 'from-emerald-500 via-teal-400 to-cyan-400', glow: 'glow-purple', border: 'border-b-emerald-500' }
                ].map((stat, idx) => (
                  <div key={idx} className={`glass-card rounded-3xl p-6 border border-white/5 border-b-2 ${stat.border} flex items-center justify-between glass-card-hover ${stat.glow}`}>
                    <div>
                      <span className="text-[9px] text-brand-textMuted uppercase tracking-widest font-extrabold">{stat.label}</span>
                      <h3 className="text-xl lg:text-2xl font-extrabold font-outfit text-white mt-2 tracking-tight">{stat.val}</h3>
                    </div>
                    <div className={`p-3.5 rounded-2xl bg-gradient-to-tr ${stat.gradient} shadow-lg shadow-black/40`}>
                      <stat.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Main Line Area Chart */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 glow-purple">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider">Operational Profit Curve</h3>
                  <span className="text-[9px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></span> Realtime data stream
                  </span>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dashboardData.weeklySales}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45}/>
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.015)" />
                      <XAxis dataKey="week" stroke="#A78BFA" fontSize={9} axisLine={false} tickLine={false} />
                      <YAxis stroke="#A78BFA" fontSize={9} axisLine={false} tickLine={false} tickFormatter={v => `${sysSettings.currency}${v}`} />
                      <Tooltip 
                        contentStyle={{ background: 'rgba(18, 12, 38, 0.9)', backdropFilter: 'blur(16px)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '20px', fontSize: '11px' }}
                        formatter={v => [`${sysSettings.currency}${v}`, 'Revenue']}
                      />
                      <Area type="monotone" dataKey="amount" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sales split by Category */}
                <div className="glass-card rounded-3xl border border-white/5 p-6">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider mb-6">Sales Split by Category</h3>
                  <div className="h-64 flex flex-col justify-center items-center">
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={dashboardData.salesByCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={5}
                          dataKey="value"
                          nameKey="category"
                        >
                          {dashboardData.salesByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'rgba(18, 12, 38, 0.9)', backdropFilter: 'blur(16px)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '20px', fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                      {dashboardData.salesByCategory.map((entry, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[9px] uppercase font-bold text-brand-textMuted">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></span>
                          <span>{entry.category} (${entry.value.toLocaleString()})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Expenses by Category */}
                <div className="glass-card rounded-3xl border border-white/5 p-6">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider mb-6">Operating Expense Distribution</h3>
                  <div className="h-64 flex flex-col justify-center items-center">
                    <ResponsiveContainer width="100%" height="80%">
                      <PieChart>
                        <Pie
                          data={dashboardData.expensesByCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={5}
                          dataKey="value"
                          nameKey="category"
                        >
                          {dashboardData.expensesByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 3) % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'rgba(18, 12, 38, 0.9)', backdropFilter: 'blur(16px)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '20px', fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                      {dashboardData.expensesByCategory.map((entry, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[9px] uppercase font-bold text-brand-textMuted">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[(idx + 3) % CHART_COLORS.length] }}></span>
                          <span>{entry.category} (${entry.value.toLocaleString()})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Table */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 overflow-hidden">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider mb-6">Recent Sales Activity</h3>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[9px] text-brand-textMuted uppercase font-bold tracking-widest pb-4">
                        <th className="pb-4">Transaction ID</th>
                        <th className="pb-4">Customer profile</th>
                        <th className="pb-4">Date</th>
                        <th className="pb-4 text-right">Total Amount</th>
                        <th className="pb-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs font-semibold text-slate-300">
                      {dashboardData.recentSales.map((s, idx) => (
                        <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                          <td className="py-4 text-cyan-400 font-bold">#TR-{s.id}</td>
                          <td className="py-4 text-white font-bold">{s.customer ? s.customer.name : 'Walk-in Retail Client'}</td>
                          <td className="py-4 text-brand-textMuted">{new Date(s.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 text-right font-extrabold text-white">${s.totalAmount.toFixed(2)}</td>
                          <td className="py-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              s.paymentStatus === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>{s.paymentStatus}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: POS & BILLING */}
          {activeTab === 'sales' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* POS Billing Area */}
              <div className="lg:col-span-2 glass-card rounded-3xl border border-white/5 p-6 space-y-6">
                <div className="border-b border-white/5 pb-4 flex items-center justify-between">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider">Point of Sale (POS) Billing</h3>
                  
                  <button 
                    onClick={() => setShowCustomerModal(true)}
                    className="text-[9.5px] bg-purple-500/10 border border-purple-500/20 text-purple-300 px-3 py-1.5 rounded-xl font-bold uppercase flex items-center gap-1.5 hover:bg-purple-600 hover:text-white transition-all shadow-md animate-pulse"
                  >
                    <Plus className="h-3.5 w-3.5" /> Onboard Client
                  </button>
                </div>

                {/* Quick Add Pills */}
                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2.5 font-bold">Quick Click Products</label>
                  <div className="flex flex-wrap gap-2">
                    {products.map(p => (
                      <button
                        key={p.id}
                        onClick={() => handleQuickAddPOS(p.id)}
                        disabled={p.inventory?.quantity === 0}
                        className="text-[10px] font-bold border border-white/5 bg-white/[0.02] hover:bg-purple-600 hover:text-white px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 text-slate-300 disabled:opacity-30"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.name} (${p.price})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add product form */}
                <div className="grid grid-cols-4 gap-3 items-end bg-slate-950/40 p-4 border border-white/5 rounded-2xl">
                  <div className="col-span-2">
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Select Product</label>
                    <select
                      value={posItem.productId}
                      onChange={e => setPosItem(prev => ({ ...prev, productId: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="">-- Choose Catalogue item --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id} disabled={p.inventory?.quantity === 0}>
                          {p.name} (${p.price}) [Available: {p.inventory?.quantity || 0}]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={posItem.quantity}
                      onChange={e => setPosItem(prev => ({ ...prev, quantity: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <button
                    onClick={handleAddPOSItem}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-indigo-500/20"
                  >
                    <Plus className="h-4 w-4" /> Add Item
                  </button>
                </div>

                {/* Cart list */}
                <div className="border border-white/5 rounded-2xl overflow-hidden shadow-inner bg-slate-950/15">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-950/40 text-[9px] text-brand-textMuted uppercase font-bold tracking-widest border-b border-white/5">
                      <tr>
                        <th className="p-3.5">Product</th>
                        <th className="p-3.5 text-right">Unit Price</th>
                        <th className="p-3.5 text-center">Qty</th>
                        <th className="p-3.5 text-right">Subtotal</th>
                        <th className="p-3.5 text-center">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs font-semibold">
                      {newSale.items.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-10 text-brand-textMuted font-medium uppercase tracking-wider">No items currently in Cart</td>
                        </tr>
                      ) : (
                        newSale.items.map((item, idx) => (
                          <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5">
                            <td className="p-3.5 text-white">{item.name}</td>
                            <td className="p-3.5 text-right">${item.price.toFixed(2)}</td>
                            <td className="p-3.5 text-center text-cyan-400 font-bold">{item.quantity}</td>
                            <td className="p-3.5 text-right text-white">${(item.price * item.quantity).toFixed(2)}</td>
                            <td className="p-3.5 text-center">
                              <button
                                onClick={() => handleRemovePOSItem(item.productId)}
                                className="text-rose-400 hover:text-white p-1"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Checkout totals pane */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 flex flex-col justify-between shadow-2xl">
                <div className="space-y-5">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Order Checkout</h3>
                  
                  {/* Customer Select dropdown */}
                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">CRM Customer Account</label>
                    <select
                      value={newSale.customerId}
                      onChange={e => setNewSale(prev => ({ ...prev, customerId: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="">Walk-in Retail Client</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.email || 'No Email'})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Payment Status</label>
                      <select
                        value={newSale.paymentStatus}
                        onChange={e => setNewSale(prev => ({ ...prev, paymentStatus: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                      >
                        <option value="PAID">PAID</option>
                        <option value="PARTIAL">PARTIAL</option>
                        <option value="UNPAID">UNPAID</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Method</label>
                      <select
                        value={newSale.paymentMethod}
                        onChange={e => setNewSale(prev => ({ ...prev, paymentMethod: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Card">Credit Card</option>
                        <option value="UPI">UPI</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                    </div>
                  </div>

                  {newSale.paymentStatus === 'PARTIAL' && (
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Partial Amount Paid</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={newSale.partialPaidAmount}
                        onChange={e => setNewSale(prev => ({ ...prev, partialPaidAmount: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="border-t border-white/5 pt-4 text-xs space-y-2.5 text-brand-textMuted">
                    <div className="flex justify-between font-medium">
                      <span>Cart Subtotal:</span>
                      <span className="text-white">
                        ${newSale.items.reduce((sum, i) => sum + (i.price * i.quantity), 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Sales Tax ({(parseFloat(sysSettings.taxRate)*100).toFixed(0)}%):</span>
                      <span className="text-white font-medium">
                        ${(newSale.items.reduce((sum, i) => sum + (i.price * i.quantity), 0) * parseFloat(sysSettings.taxRate)).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/5 pt-3 text-sm">
                      <span className="font-extrabold text-white uppercase tracking-wider">Checkout Total:</span>
                      <span className="font-extrabold text-cyan-400">
                        ${(newSale.items.reduce((sum, i) => sum + (i.price * i.quantity), 0) * (1 + parseFloat(sysSettings.taxRate))).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleRecordSale}
                  disabled={newSale.items.length === 0}
                  className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-xl shadow-purple-600/20 text-xs tracking-widest uppercase mt-6 disabled:opacity-40"
                >
                  Finalize Transaction
                </button>
              </div>

              {/* Transactions Ledger */}
              <div className="col-span-1 lg:col-span-3 glass-card rounded-3xl border border-white/5 p-6">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider mb-6">Transactions Registry & Invoices</h3>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[10px] text-brand-textMuted uppercase font-bold tracking-widest">
                        <th className="pb-4">Sale ID</th>
                        <th className="pb-4">CRM Customer</th>
                        <th className="pb-4 text-right">Invoice ID</th>
                        <th className="pb-4 text-right">Total Billing</th>
                        <th className="pb-4 text-center">Status</th>
                        <th className="pb-4 text-center">Receipt PDF</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs font-semibold text-slate-300">
                      {sales.map((s, idx) => (
                        <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                          <td className="py-4 text-cyan-400 font-bold">#TR-{s.id}</td>
                          <td className="py-4 text-white font-bold">{s.customer ? s.customer.name : 'Walk-in Retail Client'}</td>
                          <td className="py-4 text-right text-brand-textMuted font-mono text-[10px] uppercase">
                            {s.invoice ? s.invoice.invoiceNumber : `INV-${s.id}`}
                          </td>
                          <td className="py-4 text-right font-extrabold text-white">${s.totalAmount.toFixed(2)}</td>
                          <td className="py-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              s.paymentStatus === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>{s.paymentStatus}</span>
                          </td>
                          <td className="py-4 text-center">
                            <button
                              onClick={() => downloadInvoicePDF(s.id, s.invoice?.invoiceNumber)}
                              className="text-cyan-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto font-bold uppercase tracking-widest text-[9px] bg-cyan-500/5 hover:bg-cyan-600 hover:text-white border border-cyan-500/15 px-3 py-1.5 rounded-lg transition-all"
                            >
                              <Download className="h-3.5 w-3.5" /> Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* NEW CLIENT ONBOARD MODAL */}
              {showCustomerModal && (
                <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                  <div className="w-full max-w-md glass-card rounded-3xl border border-white/10 p-6 glow-purple relative">
                    <button 
                      onClick={() => setShowCustomerModal(false)}
                      className="absolute right-4 top-4 text-brand-textMuted hover:text-white transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                    
                    <h3 className="text-sm font-bold font-outfit text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                      <Users className="h-5 w-5 text-indigo-400" /> Onboard CRM Client
                    </h3>

                    <form onSubmit={handleRegisterCustomer} className="space-y-4 text-xs font-semibold">
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Company / Individual Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Nexus Retail Inc."
                          value={newCustomer.name}
                          onChange={e => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Email Address</label>
                        <input
                          type="email"
                          placeholder="billing@nexus.com"
                          value={newCustomer.email}
                          onChange={e => setNewCustomer(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Phone Number</label>
                        <input
                          type="text"
                          placeholder="+1 555-555-0000"
                          value={newCustomer.phone}
                          onChange={e => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Billing Address</label>
                        <input
                          type="text"
                          placeholder="Suite 100, Tech Park, CA"
                          value={newCustomer.address}
                          onChange={e => setNewCustomer(prev => ({ ...prev, address: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl text-xs tracking-wider uppercase mt-4"
                      >
                        Register client account
                      </button>
                    </form>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* VIEW: INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Product list */}
              <div className="lg:col-span-2 glass-card rounded-3xl border border-white/5 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider">Product Inventory Catalog</h3>
                  <button onClick={fetchProducts} className="p-1.5 hover:bg-white/5 rounded-lg border border-white/5"><RefreshCw className="h-4 w-4 text-brand-textMuted" /></button>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[10px] text-brand-textMuted uppercase font-bold tracking-widest">
                        <th className="pb-4">SKU</th>
                        <th className="pb-4">Product Name</th>
                        <th className="pb-4">Category</th>
                        <th className="pb-4 text-right">Retail Price</th>
                        <th className="pb-4 text-center">Stock</th>
                        <th className="pb-4 text-center">Stock Adjustment</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs font-semibold text-slate-300">
                      {products.map((p, idx) => {
                        const qty = p.inventory?.quantity || 0;
                        const min = p.inventory?.minStockLevel || 10;
                        const isLow = qty <= min;

                        return (
                          <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                            <td className="py-4 font-mono text-[10px] text-brand-textMuted uppercase">{p.sku}</td>
                            <td className="py-4 text-white">
                              {p.name}
                              {isLow && <span className="ml-2.5 text-[8px] uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">Low stock</span>}
                            </td>
                            <td className="py-4 text-brand-textMuted">{p.category?.name}</td>
                            <td className="py-4 text-right font-extrabold text-white">${p.price.toFixed(2)}</td>
                            <td className={`py-4 text-center font-extrabold ${isLow ? 'text-amber-400' : 'text-emerald-400'}`}>{qty}</td>
                            <td className="py-4">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => handleAdjustStock(p.id, -1)}
                                  className="h-6 w-6 bg-rose-500/10 text-rose-400 border border-rose-500/25 rounded-lg flex items-center justify-center font-bold hover:bg-rose-500 hover:text-white transition-colors"
                                >
                                  -
                                </button>
                                <button
                                  onClick={() => handleAdjustStock(p.id, 5)}
                                  className="h-6 w-8 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-lg flex items-center justify-center font-bold text-[10px] hover:bg-emerald-500 hover:text-white transition-colors"
                                >
                                  +5
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add product form */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 space-y-5">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Register Product</h3>
                
                <form onSubmit={handleCreateProduct} className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Product Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Titan Pro 15 Laptop"
                      value={newProduct.name}
                      onChange={e => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">SKU Code</label>
                      <input
                        type="text"
                        placeholder="PROD-LAPTOP-01"
                        value={newProduct.sku}
                        onChange={e => setNewProduct(prev => ({ ...prev, sku: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Storage Location</label>
                      <input
                        type="text"
                        placeholder="Aisle 3 - Shelf A"
                        value={newProduct.location}
                        onChange={e => setNewProduct(prev => ({ ...prev, location: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Selling Price ($)</label>
                      <input
                        type="number"
                        placeholder="1200.00"
                        value={newProduct.price}
                        onChange={e => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Unit Cost ($)</label>
                      <input
                        type="number"
                        placeholder="800.00"
                        value={newProduct.cost}
                        onChange={e => setNewProduct(prev => ({ ...prev, cost: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Initial Qty</label>
                      <input
                        type="number"
                        value={newProduct.quantity}
                        onChange={e => setNewProduct(prev => ({ ...prev, quantity: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Min Stock Alert</label>
                      <input
                        type="number"
                        value={newProduct.minStockLevel}
                        onChange={e => setNewProduct(prev => ({ ...prev, minStockLevel: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Category</label>
                      <select
                        value={newProduct.categoryId}
                        onChange={e => setNewProduct(prev => ({ ...prev, categoryId: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                        required
                      >
                        <option value="">-- Choose --</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Supplier</label>
                      <select
                        value={newProduct.supplierId}
                        onChange={e => setNewProduct(prev => ({ ...prev, supplierId: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                        required
                      >
                        <option value="">-- Choose --</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl text-xs tracking-wider uppercase mt-4"
                  >
                    Register Product Code
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: FINANCE */}
          {activeTab === 'finance' && profitability && (
            <div className="space-y-8">
              {/* Financial stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Gross Sales Revenue', value: profitability.totalRevenue, sub: 'Active Gross Revenue Stream', glow: 'glow-purple', color: 'text-white' },
                  { label: 'Operating Expenses', value: profitability.totalExpenses, sub: 'Approved utilities, rent, salaries', glow: 'glow-pink', color: 'text-rose-400' },
                  { label: 'Net Profit margin', value: profitability.netProfit, sub: `Net Margin Value (${profitability.profitMargin}%)`, glow: 'glow-cyan', color: 'text-cyan-400' }
                ].map((item, idx) => (
                  <div key={idx} className={`glass-card rounded-3xl border border-white/5 p-6 text-center ${item.glow}`}>
                    <span className="text-[10px] text-brand-textMuted uppercase tracking-wider font-extrabold">{item.label}</span>
                    <h3 className={`text-3xl font-extrabold font-outfit ${item.color} mt-2.5`}>
                      ${item.value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </h3>
                    <span className="text-[9px] text-brand-textMuted font-bold uppercase tracking-wider mt-2.5 block">{item.sub}</span>
                  </div>
                ))}
              </div>

              {/* Expense Ledger */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-card rounded-3xl border border-white/5 p-6 space-y-4">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Corporate Expense Ledger</h3>
                  
                  <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] text-brand-textMuted uppercase font-bold tracking-widest">
                          <th className="pb-4">Category</th>
                          <th className="pb-4">Audited Description</th>
                          <th className="pb-4 text-right">Amount</th>
                          <th className="pb-4 text-center">Status</th>
                          {user.role !== 'STAFF' && <th className="pb-4 text-center">Authorize</th>}
                        </tr>
                      </thead>
                      <tbody className="text-xs font-semibold text-slate-300">
                        {expenses.map((e, idx) => (
                          <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                            <td className="py-4 text-white font-bold">{e.category}</td>
                            <td className="py-4 text-brand-textMuted">{e.description || '-'}</td>
                            <td className="py-4 text-right font-extrabold text-rose-400">${e.amount.toFixed(2)}</td>
                            <td className="py-4 text-center">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                e.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : (e.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20')
                              }`}>{e.status}</span>
                            </td>
                            {user.role !== 'STAFF' && (
                              <td className="py-4 text-center">
                                {e.status === 'PENDING' ? (
                                  <div className="flex justify-center gap-1">
                                    <button onClick={() => handleApproveExpense(e.id, true)} className="p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500 hover:text-white transition-all"><Check className="h-3.5 w-3.5" /></button>
                                    <button onClick={() => handleApproveExpense(e.id, false)} className="p-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500 hover:text-white transition-all"><X className="h-3.5 w-3.5" /></button>
                                  </div>
                                ) : (
                                  <span className="text-[9px] text-brand-textMuted uppercase font-bold">RESOLVED</span>
                                )}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Form */}
                <div className="glass-card rounded-3xl border border-white/5 p-6 space-y-4">
                  <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Log Company Expense</h3>
                  
                  <form onSubmit={handleCreateExpense} className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Expense Category</label>
                      <select
                        value={newExpense.category}
                        onChange={e => setNewExpense(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                      >
                        <option value="Marketing">Marketing</option>
                        <option value="Rent">Rent</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Salaries">Salaries</option>
                        <option value="Inventory">Inventory purchase</option>
                        <option value="Other">Other Operational</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Amount ($)</label>
                      <input
                        type="number"
                        placeholder="e.g. 450.00"
                        value={newExpense.amount}
                        onChange={e => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                      <span className="text-[8px] text-brand-textMuted mt-1.5 block">Notice: Items $3,000+ are flagged for administrator approval.</span>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Audit Description</label>
                      <textarea
                        rows="3"
                        placeholder="Broadband bill, Facebook campaign..."
                        value={newExpense.description}
                        onChange={e => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl text-xs tracking-wider uppercase mt-4"
                    >
                      Record Expense
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: AI DECISION ENGINE */}
          {activeTab === 'ai_engine' && (
            <div className="space-y-8">
              {/* Module triggers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { id: 'forecast', label: 'Sales Forecast Engine', desc: 'Predicts revenue growth, weekly margins, and suggests focus strategies.', icon: Sparkles, border: 'hover:border-purple-500/30 border-purple-500/10 text-purple-400 bg-purple-500/5 glow-purple' },
                  { id: 'restock', label: 'Supply Chain Restock Audit', desc: 'Identifies inventory deficits, safety margins, and computes reorders.', icon: Package, border: 'hover:border-cyan-500/30 border-cyan-500/10 text-cyan-400 bg-cyan-500/5 glow-cyan' },
                  { id: 'expenses', label: 'Expense Anomaly Scanner', desc: 'Audits transaction history to identify budget leaks and spikes.', icon: ShieldAlert, border: 'hover:border-rose-500/30 border-rose-500/10 text-rose-400 bg-rose-500/5 glow-pink' }
                ].map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => runAiAnalysis(mod.id)}
                    disabled={aiLoading}
                    className={`glass-card rounded-3xl border p-6 text-left transition-all flex flex-col justify-between h-48 disabled:opacity-50 ${mod.border}`}
                  >
                    <div>
                      <mod.icon className="h-6 w-6 mb-4 text-white animate-pulse" />
                      <h4 className="font-outfit font-extrabold text-white text-sm">{mod.label}</h4>
                      <p className="text-[11px] text-brand-textMuted leading-relaxed mt-2">{mod.desc}</p>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-white/50 flex items-center gap-1 self-end mt-4">
                      Initialize Engine →
                    </span>
                  </button>
                ))}
              </div>

              {/* AI Report Workspace */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 glow-purple min-h-[300px] flex flex-col justify-between relative overflow-hidden">
                {aiLoading && (
                  <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md z-10 flex flex-col items-center justify-center space-y-4">
                    <div className="relative">
                      <RefreshCw className="h-10 w-10 text-indigo-500 animate-spin" />
                      <Brain className="h-5 w-5 text-white absolute inset-0 m-auto" />
                    </div>
                    <p className="text-xs text-brand-textMuted uppercase tracking-wider font-bold animate-pulse">Running cognitive checks...</p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
                    <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider flex items-center gap-2">
                      <Brain className="h-5 w-5 text-indigo-400" /> AI Workspace Report Output
                    </h3>
                    <span className="text-[10px] text-brand-textMuted uppercase font-bold bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
                      Model: {sysSettings.aiModel}
                    </span>
                  </div>

                  {aiReport ? (
                    <div className="prose prose-invert max-w-none text-xs leading-relaxed space-y-4 text-slate-300 font-medium">
                      {aiReport.split('\n').map((line, idx) => {
                        if (line.startsWith('### ')) {
                          return <h3 key={idx} className="text-sm font-extrabold text-white mt-5 pb-1 border-b border-white/5">{line.replace('### ', '')}</h3>;
                        }
                        if (line.startsWith('#### ')) {
                          return <h4 key={idx} className="text-xs font-extrabold text-indigo-400 mt-4">{line.replace('#### ', '')}</h4>;
                        }
                        if (line.startsWith('**') && line.endsWith('**')) {
                          return <p key={idx} className="font-extrabold text-white">{line.replace(/\*\*/g, '')}</p>;
                        }
                        if (line.startsWith('- ')) {
                          return <li key={idx} className="ml-5 list-disc text-brand-textMuted">{line.replace('- ', '')}</li>;
                        }
                        if (line.startsWith('|')) {
                          return <div key={idx} className="font-mono text-[10px] border-b border-white/5 py-1.5 text-slate-300">{line}</div>;
                        }
                        return <p key={idx}>{line}</p>;
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-24 text-xs text-brand-textMuted font-bold uppercase tracking-wider">
                      Select one of the analytical engines above to generate a decision report.
                    </div>
                  )}
                </div>

                {aiReport && !aiLoading && (
                  <div className="border-t border-white/5 pt-4 mt-6 flex justify-end">
                    <button 
                      onClick={() => showToast('AI Report saved to archives.', 'success')}
                      className="text-[10px] font-bold uppercase tracking-wider bg-white/5 hover:bg-white/10 text-white px-4.5 py-2.5 border border-white/5 rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      <FileText className="h-4 w-4" /> Save Report to Log Archive
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: EMPLOYEES */}
          {activeTab === 'employees' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Employee list */}
              <div className="lg:col-span-2 glass-card rounded-3xl border border-white/5 p-6 space-y-4">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Corporate HR Registry</h3>
                
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[10px] text-brand-textMuted uppercase font-bold tracking-widest">
                        <th className="pb-4">Name</th>
                        <th className="pb-4">System Role</th>
                        <th className="pb-4">Job Position</th>
                        <th className="pb-4 text-right">Salary</th>
                        <th className="pb-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs font-semibold text-slate-300">
                      {employees.map((emp, idx) => (
                        <tr key={idx} className="border-b border-white/[0.02] hover:bg-white/5 transition-colors">
                          <td className="py-4 text-white font-bold">{emp.name}</td>
                          <td className="py-4 text-brand-textMuted uppercase text-[9px] tracking-widest">{emp.user?.role || 'STAFF'}</td>
                          <td className="py-4 text-slate-300">{emp.position}</td>
                          <td className="py-4 text-right font-extrabold text-white">${emp.salary.toLocaleString()}</td>
                          <td className="py-4 text-center">
                            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase rounded-full">
                              {emp.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add employee card */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 space-y-4">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4">Onboard Corporate Employee</h3>
                
                {user.role !== 'ADMIN' ? (
                  <div className="p-4 bg-rose-950/20 border border-rose-500/25 rounded-2xl text-rose-400 text-xs flex gap-2 font-semibold leading-relaxed">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <span>Access Denied: Only ADMINISTRATORS can onboard employees.</span>
                  </div>
                ) : (
                  <form onSubmit={handleCreateEmployee} className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Full Name</label>
                      <input
                        type="text"
                        placeholder="John Smith"
                        value={newEmployee.name}
                        onChange={e => setNewEmployee(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Email (Login ID)</label>
                        <input
                          type="email"
                          placeholder="name@bdss.com"
                          value={newEmployee.email}
                          onChange={e => setNewEmployee(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Password</label>
                        <input
                          type="password"
                          value={newEmployee.password}
                          onChange={e => setNewEmployee(prev => ({ ...prev, password: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                          required={!isOffline}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Job Position</label>
                        <input
                          type="text"
                          placeholder="Sales Representative"
                          value={newEmployee.position}
                          onChange={e => setNewEmployee(prev => ({ ...prev, position: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Annual Salary ($)</label>
                        <input
                          type="number"
                          placeholder="60000"
                          value={newEmployee.salary}
                          onChange={e => setNewEmployee(prev => ({ ...prev, salary: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Auth Role</label>
                      <select
                        value={newEmployee.role}
                        onChange={e => setNewEmployee(prev => ({ ...prev, role: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                      >
                        <option value="STAFF">STAFF (Read-only + Billing)</option>
                        <option value="MANAGER">MANAGER (Inventory, Expenses, AI)</option>
                        <option value="ADMIN">ADMINISTRATOR (Full HR & Settings access)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl text-xs tracking-wider uppercase mt-4"
                    >
                      Onboard Employee
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* VIEW: ABOUT */}
          {activeTab === 'about' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              {/* Vision Card */}
              <div className="glass-card rounded-3xl border border-white/5 p-8 glow-purple relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
                <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl -z-10"></div>
                
                <div className="shrink-0 p-6 bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 rounded-3xl shadow-2xl relative">
                  <Brain className="h-16 w-16 text-white" />
                  <div className="absolute inset-0 bg-cyan-400 rounded-3xl blur-md opacity-20"></div>
                </div>

                <div className="space-y-4 text-center md:text-left">
                  <h3 className="text-2xl font-extrabold font-outfit text-white tracking-tight">AuraDecide Cognitive Suite</h3>
                  <p className="text-xs text-brand-textMuted leading-relaxed max-w-2xl font-semibold">
                    AuraDecide is an AI-driven Business Decision Support System (BDSS) designed to streamline corporate billing, safety-stock parameters, and expense auditing. Backed by local deep learning nodes, AuraDecide generates actionable, secure supply chain forecasts without sending corporate details to external third-party cloud networks.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-2">
                    <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase">React SPA</span>
                    <span className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase">Node.js Express</span>
                    <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase">Prisma SQLite</span>
                    <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase">Llama 3.1 Core</span>
                  </div>
                </div>
              </div>

              {/* Developer / Creator Profile Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 glass-card rounded-3xl border border-white/5 p-6 flex flex-col items-center justify-between text-center glow-cyan h-96">
                  <div className="space-y-4 flex flex-col items-center w-full">
                    <div className="relative">
                      <div className="h-24 w-24 bg-gradient-to-tr from-purple-500 via-indigo-600 to-cyan-500 rounded-3xl flex items-center justify-center text-white font-extrabold text-3xl shadow-xl shadow-purple-500/20">
                        VP
                      </div>
                      <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-slate-950 p-1.5 rounded-xl border-4 border-[#090514]"><Check className="h-3 w-3" /></span>
                    </div>

                    <div>
                      <h4 className="font-outfit font-extrabold text-white text-base">Vinit Patil</h4>
                      <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest block mt-1">Lead Creator & General Manager</span>
                    </div>

                    <p className="text-[11px] text-brand-textMuted leading-relaxed max-w-[200px] font-semibold">
                      Architected the operational pipelines and visual components of AuraDecide AI.
                    </p>
                  </div>

                  <div className="w-full pt-4 border-t border-white/5 flex justify-center gap-4 text-xs font-bold text-slate-300">
                    <div className="flex flex-col">
                      <span className="text-white font-extrabold">2026</span>
                      <span className="text-[9px] text-brand-textMuted uppercase font-bold tracking-widest mt-1">Release</span>
                    </div>
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="flex flex-col">
                      <span className="text-white font-extrabold">v1.0.0</span>
                      <span className="text-[9px] text-brand-textMuted uppercase font-bold tracking-widest mt-1">Version</span>
                    </div>
                  </div>
                </div>

                {/* Subsystems Highlights */}
                <div className="md:col-span-2 glass-card rounded-3xl border border-white/5 p-6 space-y-5 flex flex-col justify-between">
                  <h4 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-3">Subsystems Highlights</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    {[
                      { title: 'POS Billing Ledger', desc: 'Secure local storage records checkout carts, computes dynamic sales tax rates, and exports printable receipts.', icon: ShoppingCart, color: 'text-purple-400' },
                      { title: 'Logistics Safety Buffer', desc: 'Alert triggers monitor stock counts and compute restock quantities based on lead times.', icon: Package, color: 'text-cyan-400' },
                      { title: 'Expense Auditing', desc: 'Escrow verification flags expense records above safety thresholds for manager authorization.', icon: DollarSign, color: 'text-rose-400' },
                      { title: 'Ollama Intelligence', desc: 'Builds analytical forecast summaries and reviews budgets for anomalies without cloud transmission.', icon: Brain, color: 'text-indigo-400' }
                    ].map((mod, idx) => (
                      <div key={idx} className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl flex gap-3.5">
                        <mod.icon className={`h-6 w-6 shrink-0 ${mod.color}`} />
                        <div>
                          <span className="font-extrabold text-white block">{mod.title}</span>
                          <p className="text-[11px] text-brand-textMuted leading-relaxed mt-1.5 font-semibold">{mod.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 bg-indigo-950/15 border border-indigo-500/15 text-indigo-300 rounded-2xl text-[11px] font-semibold leading-relaxed flex gap-2.5">
                    <Sparkles className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                    <span>AuraDecide incorporates modular components designed for high-performance offline environments. All transaction structures comply with strict audit requirements.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Profile Editor Card with Photo Upload & Preview */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 space-y-5">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4 flex items-center gap-2">
                  <User className="h-4.5 w-4.5 text-cyan-400" /> Cashier Profile Customizer
                </h3>

                <form onSubmit={handleUpdateProfile} className="space-y-5 text-xs font-semibold">
                  
                  {/* Photo Uploader */}
                  <div className="flex items-center gap-4 p-4 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <div className="relative group shrink-0">
                      {avatarPreview ? (
                        <img 
                          src={avatarPreview} 
                          alt="Avatar Preview" 
                          className="h-16 w-16 rounded-2xl object-cover border border-purple-500/40"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-purple-500/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center text-cyan-400 font-bold text-xl uppercase">
                          {profileForm.name?.slice(0, 2) || 'SA'}
                        </div>
                      )}
                      
                      {/* Upload overlay hover trigger */}
                      <label className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Camera className="h-5 w-5 text-white" />
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleFileChange}
                          className="hidden" 
                        />
                      </label>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-white block">Profile Picture Avatar</span>
                      <span className="text-[9px] text-brand-textMuted block mt-1 leading-relaxed">
                        Hover avatar image to upload. Supports JPG, PNG. Dynamic cropping module will verify bounding constraints.
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Cashier Display Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={e => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Email Address</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={e => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Contact Phone</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={e => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl text-xs tracking-wider uppercase mt-4"
                  >
                    Update Profile Details
                  </button>
                </form>
              </div>

              {/* White Label Business settings */}
              <div className="glass-card rounded-3xl border border-white/5 p-6 space-y-6">
                <h3 className="text-xs font-bold font-outfit text-white uppercase tracking-wider border-b border-white/5 pb-4 flex items-center gap-2">
                  <Briefcase className="h-4.5 w-4.5 text-purple-400" /> Business Profile & Settings
                </h3>
                
                <div className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Company / Project Name</label>
                    <input
                      type="text"
                      value={sysSettings.companyName}
                      onChange={e => handleSaveSetting('companyName', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Currency Symbol</label>
                      <input
                        type="text"
                        value={sysSettings.currency}
                        onChange={e => handleSaveSetting('currency', e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Sales Tax Multiplier</label>
                      <input
                        type="text"
                        value={sysSettings.taxRate}
                        onChange={e => handleSaveSetting('taxRate', e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-widest text-brand-textMuted mb-2 font-bold font-outfit">Ollama Decision Model</label>
                    <select
                      value={sysSettings.aiModel}
                      onChange={e => handleSaveSetting('aiModel', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    >
                      <option value="llama3.1:8b">Llama 3.1 (8B) - Recommended Default</option>
                      <option value="gemma:2b">Gemma (2B) - Lightweight Inference</option>
                      <option value="mistral:latest">Mistral (7B)</option>
                    </select>
                  </div>

                  <div className="border-t border-white/5 pt-4 mt-6 text-brand-textMuted text-[11px] leading-relaxed space-y-2.5">
                    <h4 className="font-extrabold text-white uppercase text-[9px] tracking-widest mb-2.5">Technical Environment</h4>
                    <div className="flex justify-between">
                      <span>API Endpoint:</span>
                      <span className="font-mono text-white">{API_URL}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Database Engine:</span>
                      <span className="text-white">SQLite Database</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Connection Mode:</span>
                      <span className={`font-extrabold uppercase ${isOffline ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {isOffline ? 'OFFLINE (Preview Sandbox)' : 'ONLINE (REST API active)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* DYNAMIC HTML5 IMAGE CROPPER MODAL (Holographic mask overlay) */}
          {showCropModal && (
            <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
              <div className="w-full max-w-md glass-card rounded-3xl border border-white/10 p-6 glow-purple relative flex flex-col items-center">
                <button 
                  onClick={() => setShowCropModal(false)}
                  className="absolute right-4 top-4 text-brand-textMuted hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                
                <h3 className="text-sm font-bold font-outfit text-white uppercase tracking-wider mb-6 flex items-center gap-2 self-start">
                  <Camera className="h-5 w-5 text-purple-400" /> Circular Image Cropper
                </h3>

                {/* Cropping Canvas Frame Overlay */}
                <div className="relative h-64 w-64 bg-slate-950 rounded-2xl overflow-hidden border border-white/5 shadow-inner flex items-center justify-center">
                  
                  {/* Target image with zoom scaling */}
                  <img 
                    src={cropImageSrc} 
                    alt="Source to crop" 
                    className="max-h-full max-w-full object-contain transition-transform duration-100"
                    style={{ transform: `scale(${zoom})` }}
                  />

                  {/* Circular mask border */}
                  <div className="absolute inset-0 pointer-events-none border-[35px] border-slate-950/75 flex items-center justify-center">
                    <div className="w-44 h-44 rounded-full border border-purple-500/40 shadow-[0_0_20px_rgba(139,92,246,0.3)]"></div>
                  </div>
                </div>

                {/* Zoom sliders */}
                <div className="w-full mt-6 space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-brand-textMuted uppercase">
                    <span>Adjust Zoom</span>
                    <span className="text-white">{(zoom * 100).toFixed(0)}%</span>
                  </div>
                  <input 
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={e => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-purple-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="flex gap-3 w-full mt-6">
                  <button
                    onClick={() => setShowCropModal(false)}
                    className="flex-1 bg-white/5 border border-white/5 hover:bg-white/10 text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCropSave}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-purple-600/15"
                  >
                    Crop & Apply
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
