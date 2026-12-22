export const PRODUCT_SELECT = `
  id,
  name,
  description,
  details,
  category_id,
  business_id,
  status,
  categories(name),
  product_images(storage_path, is_primary, sort_order),
  product_videos(storage_path, mime_type, duration_seconds, width, height),
  businesses!inner(id, business_name, description, business_type, contact_number, logo_url, status, store_theme, store_font),
  product_variants(id, variant_name, sku, price, stock_qty, is_active, sort_order),
  product_option_groups(id, group_name, is_required, allow_multiple, sort_order, product_option_values(id, value_name, price_adjustment, sort_order)),
  branch_products(selling_price, stock, is_available, branches(id, branch_name, address, barangay, municipality, province, status))
`;
