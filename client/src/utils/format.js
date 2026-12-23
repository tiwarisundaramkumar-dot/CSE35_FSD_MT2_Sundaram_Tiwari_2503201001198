export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function formatCategoryLabel(category) {
  if (!category) return '';
  return category
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getOriginalPrice(price, discountPercentage) {
  const p = Number(price) || 0;
  const d = Number(discountPercentage) || 0;
  if (d <= 0 || d >= 100) return p;
  return Math.round((p / (1 - d / 100)) * 100) / 100;
}
