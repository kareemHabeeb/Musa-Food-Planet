import { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from '../data/initialMenu';
import { INITIAL_SETTINGS, DEMO_ADMIN_CREDENTIALS } from '../data/initialSettings';
import {
  generateOrderId,
  generateOrderReference,
  generatePaymentReference,
  getAllowedNextStatuses,
} from '../utils/orderHelpers';
import { api } from '../utils/api';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  MENU: 'mfp_menu_v1',
  CATEGORIES: 'mfp_categories_v1',
  CART: 'mfp_cart_v1',
  ORDERS: 'mfp_orders_v1',
  PAYMENTS: 'mfp_payments_v1',
  SETTINGS: 'mfp_settings_v1',
  ADMIN_AUTH: 'mfp_admin_auth_v1',
  STUDENT: 'mfp_student_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [menuItems, setMenuItems] = useState(() =>
    loadFromStorage(STORAGE_KEYS.MENU, INITIAL_MENU_ITEMS)
  );
  const [categories, setCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
  );
  const [cart, setCart] = useState(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState(() => loadFromStorage(STORAGE_KEYS.ORDERS, []));
  const [payments, setPayments] = useState(() => loadFromStorage(STORAGE_KEYS.PAYMENTS, []));
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ADMIN_AUTH, false)
  );
  const [currentStudent, setCurrentStudent] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STUDENT, null)
  );

  // Sync from Next.js API on mount (with localStorage fallback)
  useEffect(() => {
    let mounted = true;
    async function syncFromBackend() {
      try {
        const [menuRes, catRes, ordRes, payRes, setRes] = await Promise.all([
          api.getMenu(),
          api.getCategories(),
          api.getOrders(),
          api.getPayments(),
          api.getSettings(),
        ]);
        if (!mounted) return;
        if (menuRes.menuItems) setMenuItems(menuRes.menuItems);
        if (catRes.categories) setCategories(catRes.categories);
        if (ordRes.orders) setOrders(ordRes.orders);
        if (payRes.payments) setPayments(payRes.payments);
        if (setRes.settings) setSettings(setRes.settings);
      } catch {
        // Backend offline — gracefully continue with localStorage
      }
    }
    syncFromBackend();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuItems));
  }, [menuItems]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
  }, [payments]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(isAdminAuthenticated));
  }, [isAdminAuthenticated]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(currentStudent));
  }, [currentStudent]);

  // Student Auth
  const studentSignup = async (payload) => {
    const res = await api.studentSignup(payload);
    setCurrentStudent(res.student);
    return res.student;
  };

  const studentLogin = async (payload) => {
    const res = await api.studentLogin(payload);
    setCurrentStudent(res.student);
    return res.student;
  };

  const studentLogout = () => setCurrentStudent(null);

  // Admin Auth (Next.js API + local fallback)
  const adminLogin = async (username, password) => {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    try {
      await api.adminLogin({ username: cleanUser, password: cleanPass });
      setIsAdminAuthenticated(true);
      return true;
    } catch (err) {
      if (
        cleanUser === DEMO_ADMIN_CREDENTIALS.username.toLowerCase() &&
        cleanPass === DEMO_ADMIN_CREDENTIALS.password
      ) {
        setIsAdminAuthenticated(true);
        return true;
      }
      throw err;
    }
  };

  // Cart Actions
  const addToCart = (food, selectedSize = null, quantity = 1) => {
    if (!food.available || quantity < 1) return false;
    const unitPrice = selectedSize ? selectedSize.price : food.price;
    const sizeLabel = selectedSize ? selectedSize.label : null;
    const cartKey = `${food.id}__${sizeLabel || 'default'}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * unitPrice,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          foodId: food.id,
          name: food.name,
          category: food.category,
          image: food.image,
          size: sizeLabel,
          unitPrice,
          quantity,
          subtotal: unitPrice * quantity,
        },
      ];
    });
    return true;
  };

  const updateCartQuantity = (cartKey, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: newQty, subtotal: newQty * item.unitPrice }
          : item
      )
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  // Order & Payment Creation
  const placeOrder = ({
    customerName,
    phone,
    location,
    directions,
    fulfilmentMethod,
    paymentMethod,
    confirmedOnlinePayment = false,
  }) => {
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
    const deliveryFee =
      fulfilmentMethod === 'delivery' && settings.deliveryEnabled
        ? Number(settings.deliveryFee) || 0
        : 0;
    const total = subtotal + deliveryFee;
    const nowIso = new Date().toISOString();

    const orderId = generateOrderId();
    const orderReference = generateOrderReference();
    const isOnlineDemo = paymentMethod === 'Online (Demo)' && confirmedOnlinePayment;
    const paymentStatus = isOnlineDemo ? 'Paid (Demo)' : 'Unpaid';

    const newOrder = {
      id: orderId,
      orderReference,
      studentId: currentStudent?.id || null,
      customer: {
        name: customerName.trim(),
        phone: phone.trim(),
        location: fulfilmentMethod === 'delivery' ? location.trim() : 'Pickup at Musa’s Food Planet',
        directions: directions.trim(),
      },
      items: cart.map((item) => ({
        foodId: item.foodId,
        name: item.name,
        category: item.category,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      subtotal,
      deliveryFee,
      total,
      fulfilmentMethod,
      paymentMethod,
      paymentStatus,
      orderStatus: 'Order Placed',
      statusHistory: [
        {
          previousStatus: null,
          newStatus: 'Order Placed',
          timestamp: nowIso,
          note: 'Order submitted by customer',
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const newPayment = {
      id: `pay-${Date.now()}`,
      paymentReference: isOnlineDemo ? generatePaymentReference() : `CASH-${orderReference}`,
      orderId,
      orderReference,
      paymentMethod,
      amount: total,
      status: paymentStatus,
      isSimulated: isOnlineDemo,
      createdAt: nowIso,
      confirmedAt: isOnlineDemo ? nowIso : null,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);
    clearCart();

    api.createOrder(newOrder, newPayment).catch(() => {});

    return { order: newOrder, payment: newPayment };
  };

  const updateOrderStatus = (orderId, newStatus, note = '') => {
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const allowed = getAllowedNextStatuses(order.orderStatus, order.fulfilmentMethod);
        if (!allowed.includes(newStatus)) return order;

        return {
          ...order,
          orderStatus: newStatus,
          updatedAt: nowIso,
          statusHistory: [
            ...order.statusHistory,
            {
              previousStatus: order.orderStatus,
              newStatus,
              timestamp: nowIso,
              note: note || `Status updated to ${newStatus}`,
            },
          ],
        };
      })
    );
    api.updateOrder({ orderId, newStatus, note }).catch(() => {});
  };

  const markCashPaymentReceived = (orderId) => {
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, paymentStatus: 'Paid', updatedAt: nowIso } : order
      )
    );
    setPayments((prev) =>
      prev.map((pay) =>
        pay.orderId === orderId ? { ...pay, status: 'Paid', confirmedAt: nowIso } : pay
      )
    );
    api.updateOrder({ orderId, markCashPaid: true }).catch(() => {});
  };

  // Reorder Workflow
  const reorderFromPastOrder = (pastOrder) => {
    const unavailableItems = [];
    const addedItems = [];

    pastOrder.items.forEach((pastItem) => {
      const currentFood = menuItems.find((m) => m.id === pastItem.foodId);
      if (!currentFood || !currentFood.available) {
        unavailableItems.push(pastItem.name);
        return;
      }

      let selectedSize = null;
      if (pastItem.size && currentFood.sizes?.length > 0) {
        selectedSize = currentFood.sizes.find((s) => s.label === pastItem.size) || null;
        if (!selectedSize) {
          unavailableItems.push(`${pastItem.name} (${pastItem.size})`);
          return;
        }
      }

      addToCart(currentFood, selectedSize, pastItem.quantity);
      addedItems.push(pastItem.name);
    });

    return { addedItems, unavailableItems };
  };

  // Admin Menu CRUD
  const addFoodItem = (foodData) => {
    const nowIso = new Date().toISOString();
    const newFood = {
      ...foodData,
      id: `food-${Date.now()}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setMenuItems((prev) => [newFood, ...prev]);
    api.addMenu(foodData).catch(() => {});
  };

  const updateFoodItem = (foodId, updates) => {
    const nowIso = new Date().toISOString();
    setMenuItems((prev) =>
      prev.map((item) => (item.id === foodId ? { ...item, ...updates, updatedAt: nowIso } : item))
    );
    api.updateMenu(foodId, updates).catch(() => {});
  };

  const deleteFoodItem = (foodId) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== foodId));
    api.deleteMenu(foodId).catch(() => {});
  };

  const addCategory = (name) => {
    const trimmed = name.trim();
    if (!trimmed || categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return;
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name: trimmed, order: prev.length + 1 },
    ]);
    api.addCategory(trimmed).catch(() => {});
  };

  const deleteCategory = (catId) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    api.deleteCategory(catId).catch(() => {});
  };

  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    api.updateSettings(updates).catch(() => {});
  };

  return (
    <AppContext.Provider
      value={{
        menuItems,
        categories,
        cart,
        orders,
        payments,
        settings,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        adminLogin,
        currentStudent,
        studentSignup,
        studentLogin,
        studentLogout,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        markCashPaymentReceived,
        reorderFromPastOrder,
        addFoodItem,
        updateFoodItem,
        deleteFoodItem,
        addCategory,
        deleteCategory,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
