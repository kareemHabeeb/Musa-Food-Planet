import { Plus } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function FoodCard({ food, onSelectFood }) {
  const hasSizes = food.sizes && food.sizes.length > 0;
  const minPrice = hasSizes
    ? Math.min(...food.sizes.map((s) => s.price))
    : food.price;

  return (
    <div className={`food-card ${!food.available ? 'unavailable' : ''}`}>
      <div className="food-img-wrap">
        <img src={food.image} alt={food.name} loading="lazy" />
        {food.featured && food.available && (
          <span className="food-featured-badge">Popular</span>
        )}
        {!food.available && (
          <div className="food-unavail-overlay">Currently Unavailable</div>
        )}
      </div>

      <div className="food-body">
        <div className="food-category-label">{food.category}</div>
        <h3 className="food-name">{food.name}</h3>
        <p className="food-desc">{food.description}</p>

        <div className="food-footer">
          <div>
            <div className="food-price">
              {hasSizes ? `From ${formatCurrency(minPrice)}` : formatCurrency(food.price)}
            </div>
            {hasSizes && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {food.sizes.length} sizes available
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!food.available}
            onClick={() => onSelectFood(food)}
          >
            <Plus size={16} />
            {hasSizes ? 'Select Size' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
