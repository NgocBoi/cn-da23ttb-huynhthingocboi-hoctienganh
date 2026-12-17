export const MASTER_TOPICS = [
  {
    category: 'Daily Life',
    labelVi: 'Đời sống',
    labelEn: 'Daily Life',
    descriptionVi: 'Giao tiếp hàng ngày, chào hỏi, thời tiết, gia đình, nhờ giúp đỡ và từ chối lịch sự.',
    descriptionEn: 'Everyday greetings, weather talk, family, asking for help, and polite refusals.',
    icon: '☀️'
  },
  {
    category: 'Food & Dining',
    labelVi: 'Ẩm thực',
    labelEn: 'Food & Dining',
    descriptionVi: 'Gọi đồ uống tại quán cà phê, đặt bàn, chọn món ăn và thanh toán tại nhà hàng.',
    descriptionEn: 'Ordering drinks at cafes, dining at restaurants, menus, tastes, and paying the bill.',
    icon: '🍽️'
  },
  {
    category: 'Shopping',
    labelVi: 'Mua sắm',
    labelEn: 'Shopping',
    descriptionVi: 'Hỏi giá, chọn kích cỡ quần áo, đổi tiền tệ, mua SIM du lịch và thanh toán.',
    descriptionEn: 'Trying on clothes, sizes, prices, discounts, currency exchange, and SIM cards.',
    icon: '🛍️'
  },
  {
    category: 'Travel',
    labelVi: 'Du lịch',
    labelEn: 'Travel',
    descriptionVi: 'Sân bay, xuất nhập cảnh, khách sạn, đi taxi, tàu điện ngầm và hỏi đường.',
    descriptionEn: 'Airports, flights, hotels, taxis, trains, immigration, and asking for directions.',
    icon: '✈️'
  },
  {
    category: 'Social & Hobbies',
    labelVi: 'Sở thích & Xã giao',
    labelEn: 'Social & Hobbies',
    descriptionVi: 'Chia sẻ sở thích, khen ngợi, chúc mừng, hỏi thăm bạn bè và giữ liên lạc.',
    descriptionEn: 'Sharing hobbies, giving compliments, congratulations, checking on friends, and keeping in touch.',
    icon: '🎨'
  },
  {
    category: 'Health',
    labelVi: 'Sức khỏe',
    labelEn: 'Health',
    descriptionVi: 'Mô tả triệu chứng, đi khám bác sĩ, mua thuốc tại hiệu thuốc và chăm sóc sức khỏe.',
    descriptionEn: 'Describing symptoms, visiting a clinic, buying medicine, and staying healthy.',
    icon: '🩺'
  },
  {
    category: 'Work',
    labelVi: 'Công việc',
    labelEn: 'Work',
    descriptionVi: 'Phỏng vấn xin việc, giới thiệu nghề nghiệp, gọi điện thoại và thảo luận dự án.',
    descriptionEn: 'Job interviews, workplace roles, phone calls, meetings, deadlines, and project scope.',
    icon: '💼'
  }
];

export const SCENARIO_CATEGORY_BY_SLUG = {
  'greeting-and-small-talk': 'Daily Life',
  'introduce-yourself': 'Daily Life',
  'thank-you-and-sorry': 'Daily Life',
  'time-and-making-plans': 'Daily Life',
  'weather-small-talk': 'Daily Life',
  'asking-for-help': 'Daily Life',
  'polite-refusal': 'Daily Life',
  'talking-about-family': 'Daily Life',
  'ending-conversation-politely': 'Daily Life',

  'ordering-at-coffee-shop': 'Food & Dining',
  'restaurant-dining': 'Food & Dining',

  'shopping-for-clothes': 'Shopping',
  'exchanging-money-at-airport': 'Shopping',
  'buying-a-travel-sim-card': 'Shopping',

  'hotel-check-in': 'Travel',
  'airport-check-in': 'Travel',
  'taking-a-taxi': 'Travel',
  'asking-for-directions': 'Travel',
  'on-the-airplane': 'Travel',
  'going-through-immigration': 'Travel',
  'buying-train-tickets': 'Travel',

  'talking-about-hobbies': 'Social & Hobbies',
  'giving-and-receiving-compliments': 'Social & Hobbies',
  'keep-in-touch': 'Social & Hobbies',
  'checking-on-someone': 'Social & Hobbies',
  'congratulations-and-good-luck': 'Social & Hobbies',

  'doctor-consultation': 'Health',
  'buying-medicine-at-pharmacy': 'Health',

  'job-interview': 'Work',
  'workplace-project-discussion': 'Work',
  'talking-about-your-job': 'Work',
  'making-a-phone-call': 'Work'
};

/**
 * Từ vựng Oxford/NGSL liên kết vào từng trong 32 tình huống.
 * Một từ có thể xuất hiện ở nhiều tình huống (multi-context).
 */
export const SCENARIO_LEXICON_MAP = {
  // === DAILY LIFE ===
  'greeting-and-small-talk': [
    'hello', 'hi', 'hey', 'morning', 'afternoon', 'evening', 'fine', 'great', 'good',
    'today', 'weekend', 'busy', 'tired', 'relaxed', 'glad', 'meet', 'chat', 'talk',
    'how', 'well', 'recently', 'lately', 'usual', 'same', 'wonderful', 'pretty'
  ],
  'introduce-yourself': [
    'name', 'introduce', 'introduction', 'live', 'hometown', 'country', 'city', 'age',
    'study', 'student', 'major', 'work', 'job', 'experience', 'language', 'native',
    'speak', 'learn', 'background', 'graduate', 'university', 'prefer', 'favorite', 'designer'
  ],
  'thank-you-and-sorry': [
    'thank', 'thanks', 'thankful', 'grateful', 'appreciate', 'sorry', 'apologize',
    'apology', 'excuse', 'pardon', 'forgive', 'mistake', 'fault', 'trouble', 'bother',
    'problem', 'worry', 'kind', 'helpful', 'mind', 'welcome', 'polite', 'polite', 'pleasure'
  ],
  'time-and-making-plans': [
    'time', 'hour', 'minute', 'clock', 'schedule', 'plan', 'arrange', 'appointment',
    'date', 'calendar', 'tomorrow', 'tonight', 'weekend', 'early', 'late', 'punctual',
    'free', 'available', 'busy', 'cancel', 'confirm', 'postpone', 'meet', 'wait', 'delay'
  ],
  'weather-small-talk': [
    'weather', 'sunny', 'rain', 'rainy', 'cloud', 'cloudy', 'wind', 'windy', 'storm',
    'snow', 'fog', 'warm', 'hot', 'cool', 'cold', 'freezing', 'temperature', 'degree',
    'season', 'summer', 'winter', 'spring', 'autumn', 'humid', 'dry', 'forecast', 'umbrella'
  ],
  'asking-for-help': [
    'help', 'assist', 'assistance', 'favor', 'support', 'lend', 'borrow', 'carry',
    'hold', 'lift', 'open', 'close', 'show', 'explain', 'repeat', 'spell', 'photo',
    'camera', 'direction', 'lost', 'heavy', 'please', 'could', 'would', 'mind', 'possible'
  ],
  'polite-refusal': [
    'refuse', 'decline', 'polite', 'unfortunately', 'afraid', 'unable', 'busy',
    'schedule', 'already', 'instead', 'another', 'next', 'maybe', 'perhaps', 'offer',
    'invite', 'invitation', 'appreciate', 'kind', 'however', 'honestly', 'reason', 'promise'
  ],
  'talking-about-family': [
    'family', 'parent', 'mother', 'father', 'mom', 'dad', 'brother', 'sister',
    'sibling', 'child', 'children', 'son', 'daughter', 'baby', 'grandmother',
    'grandfather', 'uncle', 'aunt', 'cousin', 'husband', 'wife', 'married', 'single',
    'relative', 'home', 'live', 'together', 'care'
  ],
  'ending-conversation-politely': [
    'leave', 'depart', 'rush', 'hurry', 'early', 'late', 'meeting', 'call', 'chat',
    'conversation', 'enjoy', 'pleasure', 'glad', 'soon', 'later', 'tomorrow', 'bye',
    'goodbye', 'care', 'safe', 'touch', 'message', 'continue', 'regards', 'luck'
  ],

  // === FOOD & DINING ===
  'ordering-at-coffee-shop': [
    'coffee', 'tea', 'milk', 'sugar', 'ice', 'iced', 'hot', 'warm', 'cold', 'cup',
    'glass', 'size', 'small', 'medium', 'large', 'order', 'drink', 'beverage', 'snack',
    'cake', 'bread', 'sweet', 'bitter', 'fresh', 'price', 'pay', 'cash', 'card',
    'receipt', 'change', 'take', 'wait', 'enjoy', 'table', 'seat', 'menu'
  ],
  'restaurant-dining': [
    'restaurant', 'menu', 'order', 'reservation', 'reserve', 'book', 'table', 'waiter',
    'waitress', 'chef', 'dish', 'meal', 'breakfast', 'lunch', 'dinner', 'starter',
    'main', 'dessert', 'soup', 'salad', 'meat', 'beef', 'chicken', 'fish', 'vegetable',
    'rice', 'sauce', 'spicy', 'delicious', 'taste', 'allergy', 'allergic', 'vegetarian',
    'recommend', 'bill', 'check', 'tip', 'receipt', 'split', 'serve', 'hungry', 'full'
  ],

  // === SHOPPING ===
  'shopping-for-clothes': [
    'shop', 'store', 'buy', 'sell', 'browse', 'clothes', 'shirt', 'dress', 'jacket',
    'coat', 'pants', 'jeans', 'shoes', 'size', 'fit', 'tight', 'loose', 'small',
    'medium', 'large', 'color', 'style', 'material', 'cotton', 'price', 'cost',
    'expensive', 'cheap', 'discount', 'sale', 'offer', 'receipt', 'refund', 'exchange',
    'return', 'cash', 'card', 'pay', 'bag', 'mirror', 'try', 'brand', 'quality'
  ],
  'exchanging-money-at-airport': [
    'money', 'cash', 'currency', 'exchange', 'rate', 'dollar', 'euro', 'pound',
    'bank', 'counter', 'fee', 'commission', 'charge', 'convert', 'amount', 'total',
    'change', 'bill', 'note', 'coin', 'small', 'large', 'passport', 'identity', 'sign',
    'signature', 'receipt', 'confirm', 'check', 'count', 'airport', 'value', 'percent'
  ],
  'buying-a-travel-sim-card': [
    'phone', 'mobile', 'smartphone', 'network', 'internet', 'data', 'signal', 'wifi',
    'connect', 'connection', 'plan', 'package', 'unlimited', 'day', 'week', 'month',
    'call', 'message', 'text', 'activate', 'install', 'setting', 'passport', 'price',
    'pay', 'receipt', 'card', 'cash', 'fast', 'speed', 'coverage', 'roaming', 'help'
  ],

  // === TRAVEL ===
  'hotel-check-in': [
    'hotel', 'room', 'reservation', 'reserve', 'book', 'booking', 'guest', 'reception',
    'lobby', 'key', 'card', 'floor', 'elevator', 'lift', 'bed', 'single', 'double',
    'view', 'quiet', 'clean', 'towel', 'shower', 'breakfast', 'wifi', 'password',
    'luggage', 'bag', 'night', 'stay', 'extend', 'bill', 'deposit', 'passport', 'confirm'
  ],
  'airport-check-in': [
    'airport', 'flight', 'airline', 'ticket', 'pass', 'passport', 'luggage', 'bag',
    'baggage', 'suitcase', 'weight', 'heavy', 'scale', 'seat', 'window', 'aisle',
    'gate', 'terminal', 'board', 'boarding', 'depart', 'departure', 'delay', 'cancel',
    'time', 'schedule', 'counter', 'line', 'queue', 'security', 'confirm', 'label'
  ],
  'taking-a-taxi': [
    'taxi', 'cab', 'driver', 'car', 'ride', 'drive', 'passenger', 'pickup', 'address',
    'street', 'road', 'map', 'route', 'traffic', 'fast', 'hurry', 'slow', 'stop',
    'wait', 'arrive', 'airport', 'hotel', 'station', 'distance', 'minute', 'meter',
    'fare', 'price', 'cost', 'cash', 'card', 'change', 'receipt', 'trunk', 'luggage'
  ],
  'asking-for-directions': [
    'direction', 'way', 'map', 'street', 'road', 'avenue', 'corner', 'block', 'bridge',
    'cross', 'crossing', 'light', 'traffic', 'straight', 'left', 'right', 'turn',
    'near', 'far', 'close', 'opposite', 'between', 'behind', 'next', 'walk', 'minute',
    'station', 'bus', 'hotel', 'restaurant', 'bank', 'hospital', 'lost', 'follow'
  ],
  'on-the-airplane': [
    'airplane', 'plane', 'flight', 'pilot', 'crew', 'attendant', 'passenger', 'cabin',
    'seat', 'window', 'aisle', 'belt', 'fasten', 'blanket', 'pillow', 'headphone',
    'screen', 'drink', 'water', 'coffee', 'juice', 'meal', 'chicken', 'beef', 'tray',
    'overhead', 'bin', 'luggage', 'toilet', 'restroom', 'land', 'landing', 'comfortable'
  ],
  'going-through-immigration': [
    'passport', 'visa', 'customs', 'immigration', 'officer', 'border', 'stamp',
    'arrival', 'depart', 'departure', 'purpose', 'visit', 'vacation', 'holiday',
    'business', 'tourism', 'stay', 'hotel', 'address', 'days', 'week', 'return',
    'ticket', 'declare', 'bag', 'luggage', 'food', 'cash', 'form', 'sign', 'welcome'
  ],
  'buying-train-tickets': [
    'train', 'subway', 'underground', 'metro', 'station', 'ticket', 'machine',
    'counter', 'platform', 'track', 'line', 'route', 'stop', 'transfer', 'change',
    'single', 'return', 'round', 'adult', 'child', 'seat', 'express', 'local',
    'schedule', 'timetable', 'depart', 'arrive', 'delay', 'price', 'pay', 'cash', 'card'
  ],

  // === SOCIAL & HOBBIES ===
  'talking-about-hobbies': [
    'hobby', 'interest', 'free', 'spare', 'fun', 'enjoy', 'love', 'like', 'prefer',
    'cook', 'cooking', 'read', 'reading', 'book', 'music', 'listen', 'song', 'movie',
    'film', 'sport', 'run', 'running', 'swim', 'swimming', 'travel', 'traveling',
    'game', 'draw', 'paint', 'photo', 'photography', 'garden', 'dance', 'relax'
  ],
  'giving-and-receiving-compliments': [
    'compliment', 'praise', 'admire', 'impress', 'impressive', 'wonderful', 'amazing',
    'awesome', 'fantastic', 'excellent', 'great', 'good', 'nice', 'lovely', 'beautiful',
    'handsome', 'smart', 'clever', 'creative', 'talented', 'kind', 'helpful', 'style',
    'outfit', 'smile', 'idea', 'effort', 'proud', 'thank', 'appreciate', 'flatter'
  ],
  'keep-in-touch': [
    'friend', 'friendship', 'contact', 'number', 'phone', 'email', 'message', 'text',
    'chat', 'call', 'social', 'media', 'account', 'follow', 'share', 'send', 'reply',
    'connect', 'visit', 'meet', 'again', 'soon', 'remember', 'forget', 'update',
    'news', 'weekend', 'coffee', 'hang', 'touch', 'stay'
  ],
  'checking-on-someone': [
    'okay', 'alright', 'matter', 'wrong', 'problem', 'trouble', 'worry', 'worried',
    'sad', 'upset', 'stress', 'stressed', 'tired', 'sick', 'ill', 'hurt', 'happen',
    'feel', 'feeling', 'listen', 'share', 'talk', 'support', 'comfort', 'care', 'help',
    'better', 'soon', 'hope', 'encourage', 'friend', 'alone', 'calm'
  ],
  'congratulations-and-good-luck': [
    'congratulation', 'congratulate', 'celebrate', 'celebration', 'success', 'succeed',
    'win', 'winner', 'prize', 'award', 'promote', 'promotion', 'graduate', 'graduation',
    'exam', 'pass', 'achieve', 'achievement', 'proud', 'deserve', 'happy', 'news',
    'luck', 'lucky', 'wish', 'hope', 'future', 'best', 'dream', 'effort', 'hard'
  ],

  // === HEALTH ===
  'doctor-consultation': [
    'doctor', 'nurse', 'patient', 'clinic', 'hospital', 'appointment', 'health',
    'healthy', 'sick', 'ill', 'illness', 'disease', 'symptom', 'pain', 'ache',
    'headache', 'stomach', 'cough', 'fever', 'cold', 'flu', 'allergy', 'allergic',
    'sore', 'throat', 'tired', 'weak', 'breathe', 'examine', 'check', 'blood',
    'pressure', 'medicine', 'prescription', 'dose', 'dosage', 'effect', 'rest', 'recover'
  ],
  'buying-medicine-at-pharmacy': [
    'pharmacy', 'chemist', 'medicine', 'drug', 'pill', 'tablet', 'capsule', 'syrup',
    'cream', 'drops', 'vitamin', 'pain', 'headache', 'fever', 'cough', 'sore',
    'throat', 'allergy', 'stomach', 'symptom', 'prescription', 'recommend', 'dose',
    'daily', 'meal', 'sleep', 'sleepy', 'drowsy', 'side', 'effect', 'warning', 'price', 'receipt'
  ],

  // === WORK ===
  'job-interview': [
    'job', 'work', 'career', 'position', 'role', 'company', 'organization', 'interview',
    'interviewer', 'candidate', 'resume', 'background', 'experience', 'skill', 'strength',
    'weakness', 'achieve', 'achievement', 'challenge', 'solve', 'solution', 'team',
    'teamwork', 'lead', 'leader', 'manage', 'management', 'deadline', 'culture',
    'goal', 'salary', 'benefit', 'question', 'hire', 'employ', 'graduate', 'degree'
  ],
  'workplace-project-discussion': [
    'project', 'team', 'member', 'manager', 'client', 'customer', 'stakeholder',
    'meeting', 'agenda', 'discuss', 'discussion', 'plan', 'planning', 'strategy',
    'scope', 'goal', 'target', 'milestone', 'deadline', 'schedule', 'timeline',
    'priority', 'risk', 'issue', 'problem', 'solution', 'deliver', 'delivery',
    'quality', 'budget', 'resource', 'review', 'feedback', 'approve', 'launch', 'report'
  ],
  'talking-about-your-job': [
    'job', 'work', 'occupation', 'profession', 'career', 'company', 'office',
    'factory', 'school', 'hospital', 'teacher', 'engineer', 'accountant', 'doctor',
    'nurse', 'manager', 'designer', 'developer', 'writer', 'sales', 'marketing',
    'finance', 'customer', 'service', 'colleague', 'boss', 'hour', 'full', 'part',
    'responsible', 'responsibility', 'duty', 'enjoy', 'busy', 'salary'
  ],
  'making-a-phone-call': [
    'call', 'phone', 'telephone', 'mobile', 'ring', 'answer', 'speak', 'talk',
    'voice', 'sound', 'hear', 'clear', 'loud', 'connection', 'signal', 'hold',
    'wait', 'transfer', 'extension', 'message', 'leave', 'voicemail', 'number',
    'name', 'company', 'appointment', 'confirm', 'repeat', 'spell', 'email', 'later', 'back'
  ]
};

/**
 * Từ khóa bổ sung ở cấp 7 chủ đề để phân loại thêm các từ Oxford/NGSL liên quan rõ ràng.
 */
export const TOPIC_LEXICON_MAP = {
  'Daily Life': [
    'home', 'house', 'apartment', 'room', 'kitchen', 'bathroom', 'bedroom', 'furniture',
    'bed', 'chair', 'table', 'door', 'window', 'clean', 'wash', 'cook', 'sleep', 'wake',
    'morning', 'afternoon', 'evening', 'night', 'today', 'yesterday', 'tomorrow', 'week',
    'month', 'year', 'clock', 'watch', 'weather', 'rain', 'sun', 'sunny', 'wind', 'snow',
    'family', 'parent', 'mother', 'father', 'brother', 'sister', 'child', 'husband',
    'wife', 'neighbor', 'routine', 'chore', 'laundry', 'garbage', 'neighbor', 'hello', 'sorry'
  ],
  'Food & Dining': [
    'food', 'eat', 'drink', 'meal', 'breakfast', 'lunch', 'dinner', 'snack', 'coffee',
    'tea', 'water', 'juice', 'milk', 'wine', 'beer', 'bread', 'butter', 'cheese', 'egg',
    'meat', 'beef', 'pork', 'chicken', 'fish', 'seafood', 'rice', 'noodle', 'soup', 'salad',
    'vegetable', 'fruit', 'apple', 'banana', 'orange', 'tomato', 'potato', 'onion',
    'sugar', 'salt', 'pepper', 'oil', 'sauce', 'sweet', 'sour', 'spicy', 'bitter', 'fresh',
    'delicious', 'tasty', 'hungry', 'thirsty', 'menu', 'restaurant', 'cafe', 'waiter',
    'chef', 'cook', 'bake', 'fry', 'boil', 'grill', 'plate', 'bowl', 'spoon', 'fork',
    'knife', 'cup', 'glass', 'bottle', 'bill', 'tip', 'reservation', 'appetizer', 'dessert'
  ],
  'Shopping': [
    'shop', 'store', 'market', 'supermarket', 'mall', 'buy', 'purchase', 'sell', 'sale',
    'price', 'cost', 'cheap', 'expensive', 'affordable', 'discount', 'bargain', 'deal',
    'cash', 'card', 'credit', 'coin', 'bill', 'wallet', 'purse', 'pay', 'payment', 'receipt',
    'refund', 'exchange', 'return', 'change', 'customer', 'clerk', 'cashier', 'bag', 'box',
    'clothes', 'clothing', 'shirt', 't-shirt', 'dress', 'skirt', 'pants', 'trousers',
    'jeans', 'jacket', 'coat', 'sweater', 'shoes', 'boots', 'hat', 'size', 'fit', 'wear',
    'brand', 'fashion', 'style', 'cotton', 'leather', 'wool', 'gift', 'package'
  ],
  'Travel': [
    'travel', 'trip', 'journey', 'tour', 'tourist', 'tourism', 'vacation', 'holiday',
    'flight', 'fly', 'airplane', 'plane', 'airport', 'airline', 'pilot', 'boarding',
    'passport', 'visa', 'customs', 'immigration', 'border', 'ticket', 'luggage', 'baggage',
    'suitcase', 'backpack', 'hotel', 'motel', 'hostel', 'resort', 'reception', 'reservation',
    'check-in', 'check-out', 'taxi', 'cab', 'bus', 'train', 'subway', 'metro', 'tram',
    'ferry', 'boat', 'ship', 'car', 'bicycle', 'traffic', 'street', 'road', 'highway',
    'bridge', 'station', 'platform', 'map', 'direction', 'compass', 'destination', 'arrive',
    'depart', 'departure', 'arrival', 'delay', 'miss', 'seat', 'window', 'aisle', 'abroad'
  ],
  'Social & Hobbies': [
    'friend', 'friendship', 'social', 'party', 'celebrate', 'celebration', 'festival',
    'hobby', 'interest', 'leisure', 'fun', 'entertainment', 'music', 'song', 'sing',
    'concert', 'instrument', 'guitar', 'piano', 'movie', 'cinema', 'film', 'theater',
    'art', 'paint', 'painting', 'draw', 'drawing', 'museum', 'gallery', 'book', 'novel',
    'read', 'reading', 'sport', 'football', 'soccer', 'basketball', 'tennis', 'swim',
    'swimming', 'run', 'jog', 'hike', 'camp', 'camping', 'fishing', 'photography', 'camera',
    'game', 'dance', 'dancing', 'club', 'volunteer', 'gift', 'present', 'compliment',
    'congratulation', 'invite', 'invitation', 'smile', 'laugh', 'share', 'chat', 'relationship'
  ],
  'Health': [
    'health', 'healthy', 'unhealthy', 'fit', 'fitness', 'exercise', 'diet', 'nutrition',
    'doctor', 'physician', 'surgeon', 'nurse', 'dentist', 'patient', 'clinic', 'hospital',
    'emergency', 'ambulance', 'pharmacy', 'chemist', 'medicine', 'medication', 'drug',
    'pill', 'tablet', 'vaccine', 'injection', 'prescription', 'treatment', 'therapy',
    'surgery', 'operation', 'recover', 'recovery', 'cure', 'heal', 'disease', 'illness',
    'sick', 'ill', 'injury', 'wound', 'pain', 'ache', 'headache', 'toothache', 'fever',
    'cough', 'cold', 'flu', 'virus', 'infection', 'allergy', 'allergic', 'symptom',
    'blood', 'heart', 'lung', 'stomach', 'skin', 'bone', 'muscle', 'breath', 'breathe',
    'sleep', 'stress', 'mental', 'medical', 'checkup', 'insurance'
  ],
  'Work': [
    'work', 'job', 'career', 'occupation', 'profession', 'office', 'company', 'firm',
    'corporation', 'enterprise', 'business', 'industry', 'factory', 'employer', 'employee',
    'staff', 'worker', 'colleague', 'coworker', 'boss', 'manager', 'director', 'executive',
    'ceo', 'client', 'customer', 'partner', 'team', 'meeting', 'conference', 'presentation',
    'project', 'task', 'assignment', 'deadline', 'schedule', 'report', 'document',
    'contract', 'agreement', 'negotiate', 'deal', 'salary', 'wage', 'income', 'bonus',
    'promotion', 'promote', 'hire', 'recruit', 'interview', 'resume', 'cv', 'retire',
    'resign', 'profit', 'revenue', 'budget', 'finance', 'marketing', 'sales', 'strategy',
    'goal', 'target', 'performance', 'skill', 'training', 'productivity', 'responsibility'
  ]
};

const DEFINITION_TOPIC_PATTERNS = [
  {
    topic: 'Food & Dining',
    regex: /\b(food|eat|eating|drink|drinking|meal|restaurant|cafe|kitchen|cook|cooking|dish|fruit|vegetable|meat|fish|beverage|coffee|tea|bread|sweet|taste|flavour|flavor)\b/i
  },
  {
    topic: 'Travel',
    regex: /\b(travel|travelling|traveling|airport|airline|aircraft|airplane|flight|passenger|hotel|luggage|baggage|passport|visa|journey|tour|tourist|train|railway|station|subway|taxi|ferry|voyage|abroad)\b/i
  },
  {
    topic: 'Shopping',
    regex: /\b(shop|shopping|store|supermarket|retail|customer|buy|buying|purchase|merchandise|discount|refund|receipt|cashier|clothing|garment|price|currency)\b/i
  },
  {
    topic: 'Health',
    regex: /\b(health|medical|medicine|doctor|hospital|clinic|patient|nurse|disease|illness|symptom|pain|fever|injury|treatment|surgery|pharmacy|drug|tablet|pill|therapy|diagnosis|virus|infection)\b/i
  },
  {
    topic: 'Work',
    regex: /\b(office|company|business|employer|employee|career|salary|wage|profession|occupation|interview|colleague|manager|corporation|meeting|deadline|project|contract|workplace|enterprise|commerce)\b/i
  },
  {
    topic: 'Social & Hobbies',
    regex: /\b(hobby|hobbies|leisure|entertainment|music|musical|sport|concert|cinema|theater|theatre|painting|museum|festival|celebrate|party|friendship|game|recreation)\b/i
  },
  {
    topic: 'Daily Life',
    regex: /\b(weather|rain|snow|household|furniture|bedroom|bathroom|kitchen|family|relative|parent|sibling|neighbor|neighbour|morning|evening|daily|everyday|chore)\b/i
  }
];

// Xây dựng lookup index từ SCENARIO_LEXICON_MAP & TOPIC_LEXICON_MAP một lần khi nạp module
const WORD_TO_SCENARIOS = new Map();
for (const [slug, wordList] of Object.entries(SCENARIO_LEXICON_MAP)) {
  for (const rawW of wordList) {
    const key = String(rawW || '').trim().toLowerCase();
    if (!key) continue;
    if (!WORD_TO_SCENARIOS.has(key)) WORD_TO_SCENARIOS.set(key, new Set());
    WORD_TO_SCENARIOS.get(key).add(slug);
  }
}

const WORD_TO_TOPICS = new Map();
for (const [topic, wordList] of Object.entries(TOPIC_LEXICON_MAP)) {
  for (const rawW of wordList) {
    const key = String(rawW || '').trim().toLowerCase();
    if (!key) continue;
    if (!WORD_TO_TOPICS.has(key)) WORD_TO_TOPICS.set(key, new Set());
    WORD_TO_TOPICS.get(key).add(topic);
  }
}

/**
 * Phân loại một từ vào danh sách Chủ đề (topics) và Tình huống (scenarioSlugs).
 * Hỗ trợ 1 từ thuộc nhiều tình huống và nhiều chủ đề.
 */
export function classifyMasterWord({
  wordLower,
  definitionEn = '',
  seedTopics = [],
  seedScenarioSlugs = []
}) {
  const topicSet = new Set(seedTopics.filter(Boolean));
  const scenarioSet = new Set(seedScenarioSlugs.filter(Boolean));

  const matchedScenarios = WORD_TO_SCENARIOS.get(wordLower);
  if (matchedScenarios) {
    for (const slug of matchedScenarios) {
      scenarioSet.add(slug);
      const cat = SCENARIO_CATEGORY_BY_SLUG[slug];
      if (cat) topicSet.add(cat);
    }
  }

  const matchedTopics = WORD_TO_TOPICS.get(wordLower);
  if (matchedTopics) {
    for (const t of matchedTopics) {
      topicSet.add(t);
    }
  }

  if (topicSet.size === 0 && definitionEn) {
    for (const rule of DEFINITION_TOPIC_PATTERNS) {
      if (rule.regex.test(definitionEn)) {
        topicSet.add(rule.topic);
      }
    }
  }

  if (topicSet.size === 0) {
    topicSet.add('General');
  }

  return {
    topics: Array.from(topicSet),
    scenarioSlugs: Array.from(scenarioSet)
  };
}
