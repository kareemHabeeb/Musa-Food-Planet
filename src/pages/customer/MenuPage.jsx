import { useState, useMemo } from 'react';
import { Search, ShoppingCart, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { getBusinessStatus } from '../../utils/businessHours';
import MenuHeader from '../../components/customer/MenuHeader';
import FoodCard from '../../components/customer/FoodCard';
import FoodSizeModal from '../../components/customer/FoodSizeModal';
import CartDrawer from '../../components/customer/CartDrawer';

export default function MenuPage() {
  const { menuItems, categories, cart, addToCart, settings } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalFood, setModalFood] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const status = getBusinessStatus(settings);
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const handleSelectFood = (food) => {
    if (!food.available) return;
    if (food.sizes && food.sizes.length > 0) {
      setModalFood(food);
    } else {
      addToCart(food, null, 1);
    }
  };

  return (
    <div>
      <MenuHeader onOpenCart={() => setIsCartOpen(true)} />

      <main className="container">
        {!status.isOpen && (
          <div className="alert alert-warning" style={{ marginTop: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Restaurant is currently closed.</strong> {status.reason} You can browse the
              menu, but checkout is disabled until we reopen.
            </div>
          </div>
        )}

        <div className="menu-controls">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Search Jollof rice, Titus fish, Egusi, Eba..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="category-tabs">
            <button
              type="button"
              className={`category-tab ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All Menu
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`category-tab ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
            No food items match your search.
          </div>
        ) : (
          <div className="food-grid">
            {filteredItems.map((food) => (
              <FoodCard key={food.id} food={food} onSelectFood={handleSelectFood} />
            ))}
          </div>
        )}
      </main>

      {totalCartItems > 0 && (
        <button
          type="button"
          className="btn btn-accent sticky-mobile-cart"
          onClick={() => setIsCartOpen(true)}
        >
          <ShoppingCart size={18} />
          <span>
            View Cart ({totalCartItems} {totalCartItems === 1 ? 'item' : 'items'}) —{' '}
            {formatCurrency(cartSubtotal)}
          </span>
        </button>
      )}

      {modalFood && (
        <FoodSizeModal
          food={modalFood}
          onClose={() => setModalFood(null)}
          onAdd={addToCart}
        />
      )}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <footer className="site-footer">
        <div className="container" style={{ textAlign: 'center' }}>
          <strong style={{ color: '#fff' }}>{settings.businessName}</strong> — {settings.tagline}
          <div style={{ marginTop: 6, opacity: 0.85 }}>
            {settings.location} • Tel: {settings.phones.join(' / ')}
          </div>
        </div>
      </footer>
    </div>
  );
}
