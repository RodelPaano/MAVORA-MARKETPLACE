export type ProductDetailFactTemplate = {
  key: string;
  placeholder: string;
};

export type ProductOptionGroupTemplate = {
  name: string;
  isRequired: boolean;
  allowMultiple: boolean;
  valuePlaceholder: string;
  suggestedValues: string[];
};

export type ProductDetailProfile = {
  label: string;
  facts: ProductDetailFactTemplate[];
  optionGroups: ProductOptionGroupTemplate[];
  /** Suggested sizes or versions for this kind of business. */
  variantPresets: string[];
};

const foodProfile: ProductDetailProfile = {
  label: 'Food and drinks',
  facts: [
    { key: 'Flavor', placeholder: 'Chocolate' },
    { key: 'Serving Size', placeholder: 'Good for 2' },
    { key: 'Ingredients', placeholder: 'Flour, milk, sugar' },
    { key: 'Allergens', placeholder: 'Contains dairy' },
    { key: 'Storage', placeholder: 'Keep refrigerated' },
    { key: 'Spice Level', placeholder: 'Mild' },
  ],
  optionGroups: [
    {
      name: 'Flavor',
      isRequired: true,
      allowMultiple: false,
      valuePlaceholder: 'Chocolate',
      suggestedValues: ['Chocolate', 'Vanilla', 'Strawberry', 'Cheese', 'BBQ', 'Original'],
    },
    {
      name: 'Add-on',
      isRequired: false,
      allowMultiple: true,
      valuePlaceholder: 'Extra cheese',
      suggestedValues: ['Extra cheese', 'Sauce', 'Topping', 'Egg', 'Rice', 'Drink'],
    },
    {
      name: 'Spice Level',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Mild',
      suggestedValues: ['Mild', 'Medium', 'Hot', 'Extra hot'],
    },
  ],
  variantPresets: ['Solo', 'Regular', 'Large', 'Half', 'Whole', 'Family', 'Small', 'Medium'],
};

const vapeProfile: ProductDetailProfile = {
  label: 'Vape and smoke shop',
  facts: [
    { key: 'Flavor', placeholder: 'Mango Ice' },
    { key: 'Nicotine Strength', placeholder: '6mg' },
    { key: 'Bottle Size', placeholder: '30ml' },
    { key: 'Puff Count', placeholder: '5000 puffs' },
    { key: 'VG/PG Ratio', placeholder: '70/30' },
    { key: 'Coil Resistance', placeholder: '0.6 ohm' },
  ],
  optionGroups: [
    {
      name: 'Flavor',
      isRequired: true,
      allowMultiple: false,
      valuePlaceholder: 'Mint',
      suggestedValues: ['Mint', 'Mango', 'Tobacco', 'Watermelon', 'Grape', 'Lychee'],
    },
    {
      name: 'Nicotine Strength',
      isRequired: true,
      allowMultiple: false,
      valuePlaceholder: '6mg',
      suggestedValues: ['0mg', '3mg', '6mg', '12mg', '18mg'],
    },
    {
      name: 'Bottle Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '30ml',
      suggestedValues: ['10ml', '30ml', '60ml', '100ml'],
    },
  ],
  variantPresets: ['Device only', 'Pod kit', 'Single', 'Box of 10'],
};

const pharmacyProfile: ProductDetailProfile = {
  label: 'Pharmacy and health',
  facts: [
    { key: 'Generic Name', placeholder: 'Paracetamol' },
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Dosage', placeholder: '500mg' },
    { key: 'Form', placeholder: 'Tablet' },
    { key: 'Net Weight', placeholder: '10 tablets' },
    { key: 'Prescription Required', placeholder: 'No' },
    { key: 'Storage', placeholder: 'Store below 30°C' },
  ],
  optionGroups: [
    {
      name: 'Dosage',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '500mg',
      suggestedValues: ['125mg', '250mg', '500mg', '1000mg'],
    },
    {
      name: 'Form',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Tablet',
      suggestedValues: ['Tablet', 'Capsule', 'Syrup', 'Cream', 'Drops'],
    },
    {
      name: 'Pack Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per strip',
      suggestedValues: ['Per tablet', 'Per strip', 'Per box', 'Per bottle'],
    },
  ],
  variantPresets: ['Per tablet', 'Per strip', 'Per box', 'Per bottle'],
};

const hardwareProfile: ProductDetailProfile = {
  label: 'Hardware and construction',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Stainless steel' },
    { key: 'Weight', placeholder: '1.5 kg' },
    { key: 'Dimensions', placeholder: '10 x 20 x 5 cm' },
    { key: 'Model', placeholder: 'Model number' },
    { key: 'Unit', placeholder: 'kg / piece / meter' },
    { key: 'Warranty', placeholder: '6 months' },
    { key: 'Application', placeholder: 'Plumbing, welding, painting' },
  ],
  optionGroups: [
    {
      name: 'Sold by',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per kg',
      suggestedValues: [
        'Per kg',
        'Per 1/2 kg',
        'Per 1/4 kg',
        'Per piece',
        'Per meter',
        'Per foot',
        'Per liter',
        'Per gallon',
        'Per set',
        'Per bundle',
      ],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '1/2 inch',
      suggestedValues: [
        '4 mm',
        '6 mm',
        '8 mm',
        '10 mm',
        '12 mm',
        '1/2 inch',
        '3/4 inch',
        '1 inch',
        '2 inch',
        '4 inch',
      ],
    },
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Silver',
      suggestedValues: ['Silver', 'Black', 'Red', 'Blue', 'White', 'Galvanized'],
    },
    {
      name: 'Finish',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'PVC',
      suggestedValues: ['PVC', 'GI', 'Stainless', 'Painted', 'Powder-coated', 'Chrome'],
    },
  ],
  variantPresets: [
    '1 kg',
    '1/2 kg',
    '1/4 kg',
    '25 kg',
    '40 kg',
    '50 kg',
    'Per piece',
    'Per meter',
    'Per foot',
    'Per liter',
    'Per set',
    'Per bundle',
  ],
};

const clothingProfile: ProductDetailProfile = {
  label: 'Clothing and apparel',
  facts: [
    { key: 'Material', placeholder: 'Cotton' },
    { key: 'Fit', placeholder: 'Regular fit' },
    { key: 'Care Instructions', placeholder: 'Machine wash cold' },
    { key: 'Country of Origin', placeholder: 'Philippines' },
    { key: 'Size Chart', placeholder: 'Chest 38 inches' },
  ],
  optionGroups: [
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: true,
      valuePlaceholder: 'Black',
      suggestedValues: ['Black', 'White', 'Blue', 'Red', 'Beige', 'Gray', 'Pink', 'Green'],
    },
    {
      name: 'Fit',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Regular fit',
      suggestedValues: ['Regular fit', 'Slim fit', 'Relaxed fit', 'Oversized'],
    },
  ],
  variantPresets: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free size', '28', '30', '32', '34', '36'],
};

const electronicsProfile: ProductDetailProfile = {
  label: 'Electronics and gadgets',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Model', placeholder: 'Model number' },
    { key: 'Color', placeholder: 'Black' },
    { key: 'Storage', placeholder: '128GB' },
    { key: 'RAM', placeholder: '8GB' },
    { key: 'Warranty', placeholder: '1 year' },
    { key: 'Voltage', placeholder: '220V' },
    { key: 'Connectivity', placeholder: 'Wi-Fi, Bluetooth' },
  ],
  optionGroups: [
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Black',
      suggestedValues: ['Black', 'White', 'Blue', 'Silver', 'Gray', 'Gold'],
    },
    {
      name: 'Storage',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '128GB',
      suggestedValues: ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'],
    },
    {
      name: 'RAM',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '8GB',
      suggestedValues: ['4GB', '8GB', '12GB', '16GB', '32GB'],
    },
  ],
  variantPresets: ['Unit only', 'With charger', 'With case', 'Bundle'],
};

const groceryProfile: ProductDetailProfile = {
  label: 'Grocery and retail',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Flavor', placeholder: 'Original' },
    { key: 'Weight', placeholder: '500g' },
    { key: 'Packaging', placeholder: 'Pouch' },
    { key: 'Shelf Life', placeholder: '6 months' },
    { key: 'Country of Origin', placeholder: 'Philippines' },
  ],
  optionGroups: [
    {
      name: 'Flavor',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Original',
      suggestedValues: ['Original', 'Cheese', 'BBQ', 'Spicy', 'Chocolate', 'Vanilla'],
    },
    {
      name: 'Sold by',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per kg',
      suggestedValues: [
        'Per kg',
        'Per 1/2 kg',
        'Per 1/4 kg',
        'Per piece',
        'Per pack',
        'Per sachet',
        'Per bottle',
        'Per sack',
        'Per dozen',
      ],
    },
    {
      name: 'Packaging',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Pouch',
      suggestedValues: ['Sachet', 'Pouch', 'Box', 'Bottle', 'Can', 'Sack'],
    },
  ],
  variantPresets: [
    '1 kg',
    '1/2 kg',
    '1/4 kg',
    'Per piece',
    'Per pack',
    'Per sachet',
    'Per bottle',
    'Per sack',
    'Per dozen',
  ],
};

const beautyProfile: ProductDetailProfile = {
  label: 'Beauty and personal care',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Shade', placeholder: 'Natural beige' },
    { key: 'Skin Type', placeholder: 'All skin types' },
    { key: 'Volume', placeholder: '50ml' },
    { key: 'Ingredients', placeholder: 'Vitamin C, glycerin' },
    { key: 'Expiry Date', placeholder: '12 months after opening' },
    { key: 'Usage', placeholder: 'Apply twice daily' },
  ],
  optionGroups: [
    {
      name: 'Shade',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Natural',
      suggestedValues: ['Fair', 'Light', 'Medium', 'Tan', 'Deep', 'Natural', 'Pink', 'Red', 'Nude'],
    },
    {
      name: 'Size/Volume',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '50ml',
      suggestedValues: ['Sachet', 'Travel size', '10ml', '30ml', '50ml', '100ml', 'Regular', 'Large'],
    },
    {
      name: 'Skin Type',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'All skin types',
      suggestedValues: ['All skin types', 'Oily', 'Dry', 'Combination', 'Sensitive'],
    },
  ],
  variantPresets: ['Sachet', 'Travel size', 'Regular', 'Large', 'Bundle', 'Per piece', 'Per set'],
};

const petProfile: ProductDetailProfile = {
  label: 'Pet supplies',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Pet Type', placeholder: 'Dog' },
    { key: 'Life Stage', placeholder: 'Adult' },
    { key: 'Weight', placeholder: '1 kg' },
    { key: 'Ingredients', placeholder: 'Chicken, rice' },
    { key: 'Flavor', placeholder: 'Chicken' },
  ],
  optionGroups: [
    {
      name: 'Pet Type',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Dog',
      suggestedValues: ['Dog', 'Cat', 'Fish', 'Bird', 'Rabbit', 'Small pet'],
    },
    {
      name: 'Flavor',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Chicken',
      suggestedValues: ['Chicken', 'Beef', 'Fish', 'Liver', 'Milk', 'Original'],
    },
    {
      name: 'Size/Weight',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '1 kg',
      suggestedValues: ['100g', '250g', '500g', '1 kg', '2 kg', '5 kg'],
    },
    {
      name: 'Packaging',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Pouch',
      suggestedValues: ['Sachet', 'Pouch', 'Can', 'Box', 'Bottle'],
    },
  ],
  variantPresets: ['100g', '250g', '500g', '1 kg', '2 kg', '5 kg', 'Per piece', 'Per pack'],
};

const autoProfile: ProductDetailProfile = {
  label: 'Auto parts and motor shop',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Part Number', placeholder: 'Part number' },
    { key: 'Vehicle Compatibility', placeholder: 'Honda Wave 125' },
    { key: 'Material', placeholder: 'Steel' },
    { key: 'Weight', placeholder: '1 kg' },
    { key: 'Warranty', placeholder: '3 months' },
    { key: 'Country of Origin', placeholder: 'Japan' },
  ],
  optionGroups: [
    {
      name: 'Sold by',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per piece',
      suggestedValues: ['Per piece', 'Per set', 'Per pair', 'Per liter', 'Per gallon', 'Per meter'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Stock',
      suggestedValues: ['Small', 'Medium', 'Large', 'Stock', 'Universal'],
    },
    {
      name: 'Position',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Front',
      suggestedValues: ['Front', 'Rear', 'Left', 'Right', 'Upper', 'Lower'],
    },
  ],
  variantPresets: ['Per piece', 'Per set', 'Per pair', 'Per liter', '1 liter', '1 gallon', 'Stock', 'Universal'],
};

const furnitureProfile: ProductDetailProfile = {
  label: 'Furniture and home',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Wood' },
    { key: 'Dimensions', placeholder: '120 x 60 x 75 cm' },
    { key: 'Color', placeholder: 'Brown' },
    { key: 'Weight', placeholder: '15 kg' },
    { key: 'Assembly Required', placeholder: 'Yes' },
    { key: 'Warranty', placeholder: '1 year' },
  ],
  optionGroups: [
    {
      name: 'Material',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Wood',
      suggestedValues: ['Wood', 'Metal', 'Plastic', 'Rattan', 'Glass', 'Fabric'],
    },
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Brown',
      suggestedValues: ['Black', 'White', 'Brown', 'Gray', 'Natural', 'Beige'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Medium',
      suggestedValues: ['Single', 'Double', 'Queen', 'King', 'Small', 'Medium', 'Large', 'Custom'],
    },
  ],
  variantPresets: ['Single', 'Double', 'Queen', 'King', 'Small', 'Medium', 'Large', 'Custom'],
};

const officeProfile: ProductDetailProfile = {
  label: 'School and office supplies',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Paper' },
    { key: 'Size', placeholder: 'A4' },
    { key: 'Color', placeholder: 'White' },
    { key: 'Packaging', placeholder: 'Ream' },
    { key: 'Quantity per Pack', placeholder: '500 sheets' },
    { key: 'Country of Origin', placeholder: 'Philippines' },
  ],
  optionGroups: [
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'White',
      suggestedValues: ['Black', 'Blue', 'Red', 'Green', 'White', 'Assorted'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'A4',
      suggestedValues: ['A4', 'Letter', 'Long', 'Short', 'Small', 'Medium', 'Large', '0.5 mm', '0.7 mm'],
    },
    {
      name: 'Packaging',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Ream',
      suggestedValues: ['Piece', 'Pack', 'Box', 'Ream', 'Dozen', 'Bundle'],
    },
  ],
  variantPresets: ['Per piece', 'Per pack', 'Per ream', 'Per box', 'Per dozen', 'Per bundle'],
};

const sportsProfile: ProductDetailProfile = {
  label: 'Sports and fitness',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Rubber' },
    { key: 'Size', placeholder: 'Medium' },
    { key: 'Color', placeholder: 'Black' },
    { key: 'Weight', placeholder: '2 kg' },
    { key: 'Use', placeholder: 'Home workout' },
    { key: 'Warranty', placeholder: '6 months' },
  ],
  optionGroups: [
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Black',
      suggestedValues: ['Black', 'White', 'Blue', 'Red', 'Green'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Medium',
      suggestedValues: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Standard', '25 lbs', '50 lbs'],
    },
    {
      name: 'Sold by',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per piece',
      suggestedValues: ['Per piece', 'Per pair', 'Per set', 'Per pack'],
    },
  ],
  variantPresets: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Per piece', 'Per pair', 'Per set'],
};

const jewelryProfile: ProductDetailProfile = {
  label: 'Jewelry, bags, and accessories',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Stainless steel' },
    { key: 'Stone', placeholder: 'None' },
    { key: 'Dimensions', placeholder: '18 inch chain' },
    { key: 'Weight', placeholder: '20g' },
    { key: 'Warranty', placeholder: '3 months' },
    { key: 'Country of Origin', placeholder: 'Philippines' },
  ],
  optionGroups: [
    {
      name: 'Material',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Stainless steel',
      suggestedValues: ['Gold', 'Silver', 'Stainless steel', 'Alloy', 'Leather', 'Fabric', 'Beaded'],
    },
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Gold',
      suggestedValues: ['Gold', 'Silver', 'Rose gold', 'Black', 'Brown', 'White'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Adjustable',
      suggestedValues: ['Small', 'Medium', 'Large', 'Adjustable', '16 inch', '18 inch', '20 inch'],
    },
  ],
  variantPresets: ['Small', 'Medium', 'Large', 'Adjustable', '16 inch', '18 inch', '20 inch', 'Per piece', 'Per pair'],
};

const agricultureProfile: ProductDetailProfile = {
  label: 'Farm and agriculture supplies',
  facts: [
    { key: 'Variety', placeholder: 'Hybrid rice' },
    { key: 'Weight', placeholder: '5 kg' },
    { key: 'Grade', placeholder: 'Seed' },
    { key: 'Country of Origin', placeholder: 'Philippines' },
    { key: 'Shelf Life', placeholder: '6 months' },
    { key: 'Storage', placeholder: 'Keep dry and cool' },
    { key: 'Usage', placeholder: '1 cup per plot' },
  ],
  optionGroups: [
    {
      name: 'Grade',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Seed',
      suggestedValues: ['Seed', 'Feeds', 'Fertilizer', 'Pesticide', 'Fresh produce', 'Processed'],
    },
    {
      name: 'Sold by',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Per kg',
      suggestedValues: ['Per kg', 'Per 1/2 kg', 'Per sack', 'Per bundle', 'Per tray', 'Per piece', 'Per pack'],
    },
    {
      name: 'Packaging',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Sack',
      suggestedValues: ['Sack', 'Bag', 'Box', 'Bundle', 'Tray', 'Bottle', 'Pouch'],
    },
  ],
  variantPresets: ['Per kg', 'Per 1/2 kg', 'Per sack', 'Per bundle', 'Per tray', 'Per piece', 'Per pack'],
};

const waterProfile: ProductDetailProfile = {
  label: 'Water refilling and drinks',
  facts: [
    { key: 'Source', placeholder: 'Purified water' },
    { key: 'Volume', placeholder: '5 gallons' },
    { key: 'Container', placeholder: 'Gallon' },
    { key: 'Purity', placeholder: 'Purified' },
    { key: 'Delivery', placeholder: 'Available' },
    { key: 'Expiry Date', placeholder: '7 days after opening' },
  ],
  optionGroups: [
    {
      name: 'Container',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Gallon',
      suggestedValues: ['Bottle', 'Gallon', 'Jug', 'Sachet', 'Cup', 'Can'],
    },
    {
      name: 'Volume',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: '5 gallons',
      suggestedValues: ['250ml', '500ml', '1L', '5 gallons', 'Slim', 'Round'],
    },
    {
      name: 'Serve',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Cold',
      suggestedValues: ['Cold', 'Room temperature', 'Hot'],
    },
  ],
  variantPresets: ['250ml', '500ml', '1L', '5 gallons', 'Slim', 'Round', 'Per bottle', 'Per gallon'],
};

const defaultProfile: ProductDetailProfile = {
  label: 'General products',
  facts: [
    { key: 'Brand', placeholder: 'Brand name' },
    { key: 'Material', placeholder: 'Cotton' },
    { key: 'Color', placeholder: 'Black' },
    { key: 'Weight', placeholder: '500g' },
    { key: 'Size', placeholder: 'Medium' },
  ],
  optionGroups: [
    {
      name: 'Color',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Black',
      suggestedValues: ['Black', 'White', 'Blue', 'Red'],
    },
    {
      name: 'Size',
      isRequired: false,
      allowMultiple: false,
      valuePlaceholder: 'Medium',
      suggestedValues: ['Small', 'Medium', 'Large'],
    },
  ],
  variantPresets: ['Small', 'Medium', 'Large', 'Regular'],
};

type ProfileRule = {
  keywords: string[];
  profile: ProductDetailProfile;
};

const profileRules: ProfileRule[] = [
  {
    keywords: ['vape', 'vapor', 'smoke', 'smoking', 'tobacco', 'e cig', 'e cigarette', 'e liquid', 'e juice', 'ejuice', 'eliquid', 'pod', 'vaper'],
    profile: vapeProfile,
  },
  {
    keywords: ['pharmacy', 'botika', 'drugstore', 'drug store', 'drug', 'medicine', 'medical', 'clinic', 'health', 'supplement', 'vitamin', 'first aid'],
    profile: pharmacyProfile,
  },
  {
    keywords: ['hardware', 'construction', 'tool', 'tools', 'lumber', 'paint', 'building', 'plumbing', 'electrical supply', 'welding', 'steel', 'cement', 'tile', 'tiles', 'fixture', 'screw', 'nail', 'fastener'],
    profile: hardwareProfile,
  },
  {
    keywords: ['auto supply', 'auto parts', 'auto', 'motorcycle', 'motor', 'car part', 'car parts', 'car', 'vehicle', 'spare parts', 'spare part', 'tire', 'tires', 'vulcanizing', 'battery', 'automotive'],
    profile: autoProfile,
  },
  {
    keywords: ['beauty', 'cosmetic', 'cosmetics', 'makeup', 'make up', 'skin care', 'skincare', 'skin', 'perfume', 'fragrance', 'personal care', 'soap', 'lotion', 'shampoo', 'hair care'],
    profile: beautyProfile,
  },
  {
    keywords: ['pet', 'pets', 'pet supply', 'pet shop', 'dog', 'cat', 'aquarium', 'fish supply', 'veterinary', 'vet supply', 'pet food'],
    profile: petProfile,
  },
  {
    keywords: ['furniture', 'sofa', 'table', 'chair', 'bed', 'cabinet', 'shelf', 'home decor', 'houseware', 'kitchenware', 'curtain', 'mattress'],
    profile: furnitureProfile,
  },
  {
    keywords: ['school supply', 'school supplies', 'office supply', 'office supplies', 'stationery', 'paper', 'notebook', 'ballpen', 'pencil', 'art supply', 'craft', 'printing'],
    profile: officeProfile,
  },
  {
    keywords: ['sport', 'sports', 'fitness', 'gym', 'athletic', 'bicycle', 'bike', 'ball', 'exercise', 'workout', 'boxing', 'basketball', 'volleyball'],
    profile: sportsProfile,
  },
  {
    keywords: ['jewelry', 'jewellery', 'jewel', 'watch', 'bag', 'bags', 'wallet', 'belt', 'sunglasses'],
    profile: jewelryProfile,
  },
  {
    keywords: ['farm', 'agriculture', 'agri', 'seed', 'seeds', 'fertilizer', 'feeds', 'feed', 'rice supply', 'corn', 'vegetable', 'vegetables', 'fruit', 'fruits', 'poultry', 'livestock', 'plant', 'plants', 'flower', 'flowers', 'nursery'],
    profile: agricultureProfile,
  },
  {
    keywords: ['water refilling', 'refilling station', 'water station', 'purified water', 'mineral water', 'refill', 'water', 'ice'],
    profile: waterProfile,
  },
  {
    keywords: ['electronic', 'electronics', 'gadget', 'gadgets', 'phone', 'phones', 'cellphone', 'mobile phone', 'smartphone', 'computer', 'laptop', 'tablet', 'appliance', 'appliances', 'camera', 'tv', 'television', 'speaker', 'headset', 'earphone', 'earphones', 'charger', 'power bank', 'gaming'],
    profile: electronicsProfile,
  },
  {
    keywords: ['clothing', 'clothes', 'apparel', 'fashion', 'shirt', 'shirts', 't shirt', 'tshirt', 'polo', 'pants', 'jeans', 'shorts', 'dress', 'skirt', 'jacket', 'hoodie', 'uniform', 'boutique', 'garment', 'shoes', 'shoe', 'sneaker', 'sneakers', 'sandals', 'slippers', 'socks', 'hat', 'caps', 'underwear'],
    profile: clothingProfile,
  },
  {
    keywords: ['grocery', 'groceries', 'sari', 'sari sari', 'supermarket', 'mini mart', 'minimart', 'convenience store', 'general merchandise', 'variety store', 'merchandise', 'rice'],
    profile: groceryProfile,
  },
  {
    keywords: [
      'food',
      'restaurant',
      'eatery',
      'carinderia',
      'canteen',
      'cafeteria',
      'fast food',
      'pizza',
      'pizzeria',
      'burger',
      'snack',
      'snacks',
      'bakery',
      'bread',
      'cake',
      'pastry',
      'cafe',
      'coffee',
      'milk tea',
      'tea shop',
      'beverage',
      'drink',
      'drinks',
      'juice',
      'seafood',
      'grill',
      'barbecue',
      'bbq',
      'catering',
      'silog',
      'lutong bahay',
      'ice cream',
      'chicken',
      'meat',
    ],
    profile: foodProfile,
  },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Picks the product detail fields, option groups, and size/version presets
 * that fit the store's business type. Only these details are available to
 * the seller for that business type.
 *
 * Matching uses whole words and phrases, and picks the longest keyword match,
 * so "Hardware Store" goes to Hardware instead of Grocery, and "Shoe Store"
 * goes to Clothing.
 */
export function getProductDetailProfile(
  businessType: string | null | undefined,
): ProductDetailProfile {
  const normalized = normalizeText(businessType ?? '');
  if (!normalized) return defaultProfile;

  const padded = ` ${normalized} `;
  let bestProfile: ProductDetailProfile | null = null;
  let bestScore = 0;

  for (const rule of profileRules) {
    for (const keyword of rule.keywords) {
      const normalizedKeyword = normalizeText(keyword);
      if (!normalizedKeyword) continue;
      if (!padded.includes(` ${normalizedKeyword} `)) continue;
      const score =
        normalizedKeyword.length * 10 + (normalizedKeyword.includes(' ') ? 5 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestProfile = rule.profile;
      }
    }
  }

  return bestProfile ?? defaultProfile;
}
