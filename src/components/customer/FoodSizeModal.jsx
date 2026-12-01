import { useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function FoodSizeModal({ food, onClose, onAdd }) {
  const hasSizes = food.sizes && food.sizes.length > 0;
  const [selectedSize, setSelectedSize] = useState(hasSizes ? food.sizes[0] : null);
  const [quantity, setQuantity] = useState(1);

  const unitPrice = selectedSize ? selectedSize.price : food.price;
  const total = unitPrice * quantity;

  const handleConfirm = () => {
    onAdd(food, selectedSize, quantity);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3>{food.name}</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <img
          src={food.image}
          alt={food.name}
          style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }}
        />
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
          {food.description}
        </p>

        {hasSizes && (
          <div style={{ marginBottom: 16 }}>
            <div className="form-label" style={{ marginBottom: 8 }}>
              Choose Portion / Size
            </div>
            {food.sizes.map((size) => (
              <button
                key={size.label}
                type="button"
                className={`size-option-btn ${selectedSize?.label === size.label ? 'selected' : ''}`}
                onClick={() => setSelectedSize(size)}
              >
                <span>{size.label}</span>
                <span>{formatCurrency(size.price)}</span>
              </button>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <span className="form-label">Quantity</span>
          <div className="qty-control">
            <button
              type="button"
              className="qty-btn"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Minus size={14} />
            </button>
            <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{quantity}</span>
            <button
              type="button"
              className="qty-btn"
              onClick={() => setQuantity((q) => q + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <button type="button" className="btn btn-primary btn-block" onClick={handleConfirm}>
          Add to Cart — {formatCurrency(total)}
        </button>
      </div>
    </div>
  );
}
