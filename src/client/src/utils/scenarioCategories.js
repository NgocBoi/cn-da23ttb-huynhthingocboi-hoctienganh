export const SCENARIO_CATEGORIES = [
  {
    value: 'Daily Life',
    labelVi: 'Đời sống',
    labelEn: 'Daily Life',
    icon: '☀️',
    fallbackImage:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Food & Dining',
    labelVi: 'Ẩm thực',
    labelEn: 'Food & Dining',
    icon: '🍽️',
    fallbackImage:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Shopping',
    labelVi: 'Mua sắm',
    labelEn: 'Shopping',
    icon: '🛍️',
    fallbackImage:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Travel',
    labelVi: 'Du lịch',
    labelEn: 'Travel',
    icon: '✈️',
    fallbackImage:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Social & Hobbies',
    labelVi: 'Sở thích & Xã giao',
    labelEn: 'Social & Hobbies',
    icon: '🎨',
    fallbackImage:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Health',
    labelVi: 'Sức khỏe',
    labelEn: 'Health',
    icon: '🩺',
    fallbackImage:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&auto=format&fit=crop&q=80'
  },
  {
    value: 'Work',
    labelVi: 'Công việc',
    labelEn: 'Work',
    icon: '💼',
    fallbackImage:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80'
  }
];

export const SCENARIO_CATEGORY_MAP = Object.fromEntries(
  SCENARIO_CATEGORIES.map((c) => [c.value, c])
);

export const getScenarioCategoryLabel = (category, isEnMode = false) => {
  const item = SCENARIO_CATEGORY_MAP[category];
  if (!item) return category || (isEnMode ? 'Topic' : 'Chủ đề');
  return isEnMode ? item.labelEn : item.labelVi;
};

export const getScenarioCategoryFallbackImage = (category) => {
  return (
    SCENARIO_CATEGORY_MAP[category]?.fallbackImage ||
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80'
  );
};

export const getScenarioCategoryIcon = (category) => {
  return SCENARIO_CATEGORY_MAP[category]?.icon || '💬';
};
