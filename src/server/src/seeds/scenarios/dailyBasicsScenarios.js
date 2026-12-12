export const dailyBasicsScenarios = [
  // 1. GREETING & SAYING HELLO (Docx #1)
  {
    title: 'Greeting & Saying Hello',
    titleVi: 'Chào hỏi tự nhiên theo từng mức độ thân thiết',
    slug: 'greeting-and-small-talk',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '👋',
    imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You bump into a colleague and a friendly local in London. Respond naturally to casual greetings like "What\'s up?", "How\'s it going?", or "You alright?" and ask how they are doing.',
    contextDescriptionVi:
      'Bạn tình cờ gặp một đồng nghiệp mới và một người bạn bản xứ. Hãy đáp lại tự nhiên các cách chào thực tế như "What\'s up?", "How\'s it going?" hay "You alright?" và hỏi thăm lại họ.',
    aiRole: 'Friendly Colleague (Alex)',
    userRole: 'Acquaintance / Colleague',
    objectives: [
      'Greet someone appropriately according to how close you are (Chào hỏi tự nhiên theo mức độ thân thiết)',
      'Respond briefly and positively to casual greetings (Đáp lại ngắn gọn, tự nhiên các câu hỏi thăm mở đầu)',
      'Keep the greeting flowing by asking "How about you?" (Hỏi ngược lại để duy trì phép lịch sự hội thoại)'
    ],
    openingMessage: "Hey! How's it going today?",
    sampleVocabularies: [
      {
        wordOrPhrase: "What's up?",
        partOfSpeech: 'Cụm chào hỏi (Greeting)',
        phonetic: '/wʌts ʌp/',
        meaning: 'Dạo này sao rồi? / Có gì mới không?',
        exampleSentence: "Hey! What's up? I haven't seen you all week.",
        exampleTranslation: 'Này! Dạo này sao rồi? Cả tuần nay mới gặp bạn đó.'
      },
      {
        wordOrPhrase: "How's it going?",
        partOfSpeech: 'Cụm chào hỏi (Greeting)',
        phonetic: '/haʊz ɪt ˈɡoʊɪŋ/',
        meaning: 'Mọi việc dạo này thế nào rồi?',
        exampleSentence: "Hi Alex, how's it going with your new project?",
        exampleTranslation: 'Chào Alex, dự án mới của bạn dạo này sao rồi?'
      },
      {
        wordOrPhrase: 'Pretty good',
        partOfSpeech: 'Cụm tính từ (Adjective phrase)',
        phonetic: '/ˈprɪti ɡʊd/',
        meaning: 'Khá tốt / Vẫn ổn lắm',
        exampleSentence: "I'm pretty good, thanks for asking!",
        exampleTranslation: 'Mình khá ổn, cảm ơn bạn đã hỏi thăm!'
      },
      {
        wordOrPhrase: 'Doing great',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/ˈduːɪŋ ɡreɪt/',
        meaning: 'Đang rất ổn / Rất tuyệt',
        exampleSentence: "I'm doing great! How about you?",
        exampleTranslation: 'Mình rất ổn! Còn bạn thì sao?'
      },
      {
        wordOrPhrase: 'You alright?',
        partOfSpeech: 'Câu chào kiểu Anh (UK Greeting)',
        phonetic: '/juː ɔːlˈraɪt/',
        meaning: 'Chào bạn, dạo này ổn chứ? (người Anh hay dùng như câu chào)',
        exampleSentence: "Morning! You alright? — Yeah, I'm good. You?",
        exampleTranslation: 'Chào buổi sáng! Ổn chứ? — Ừ, mình ổn. Bạn sao?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Hello, how are you?',
        sentence: 'Hello, how are you?',
        translation: 'Xin chào, bạn có khỏe không?',
        purposeVi: 'Chào hỏi cơ bản, lịch sự với người mới quen hoặc chưa thân.',
        purposeEn: 'Polite, standard greeting for strangers or new acquaintances.',
        example: "Hello, how are you? I'm doing great, thank you.",
        situation: 'Bạn gặp một người đồng nghiệp mới ở hành lang công ty.',
        situationEn: 'You meet a new colleague in the office hallway.',
        whenToUse: 'Khi chào người mới gặp lần đầu hoặc trong ngữ cảnh trang trọng.',
        whenToUseEn: 'When greeting someone for the first time or in polite settings.',
        explanation: 'Đây là cách chào lịch sự và an toàn nhất khi chưa thân thiết.',
        explanationEn: 'A safe, polite greeting when you do not know someone well.',
        structure: 'Hello, how are you? / How is it going?',
        changeablePart: 'Đổi sang "How\'s it going?" khi muốn nghe tự nhiên, đời thường hơn.',
        changeablePartEn: 'Switch to "How\'s it going?" for a more relaxed tone.',
        alternativeWords: ['Hello, how are you?', "How's it going?", "What's up?"],
        applyPrompt: 'Hãy chào đồng nghiệp mới một cách tự nhiên và hỏi dạo này họ sao rồi.',
        applyPromptEn: 'Greet your colleague naturally and ask how things are going.',
        applyTarget: "Hey, how's it going?",
        examples: [
          { en: "Hey, how's it going?", vi: 'Chào bạn, dạo này sao rồi?' },
          { en: 'Hello, how are you today?', vi: 'Xin chào, hôm nay bạn khỏe không?' }
        ]
      },
      {
        pattern: "I'm good. How about you?",
        sentence: "I'm good. How about you?",
        translation: 'Mình ổn. Còn bạn thì sao?',
        purposeVi: 'Đáp lại lời chào ngắn gọn và hỏi thăm ngược lại người đối diện.',
        purposeEn: 'Reply positively to a greeting and return the question.',
        example: "I'm good. How about you?",
        situation: 'Bạn của bạn vừa hỏi "How\'s it going?" hoặc "What\'s up?".',
        situationEn: 'Someone just greeted you with "How\'s it going?".',
        whenToUse: 'Ngay sau khi nghe ai đó chào hỏi thăm.',
        whenToUseEn: 'Right after someone asks how you are.',
        explanation: 'Người bản xứ hỏi "How are you?" như lời mở đầu nhanh, chỉ cần đáp ngắn gọn rồi hỏi lại "How about you?".',
        explanationEn: 'Native speakers use greetings as conversation openers, so keep your answer brief and bounce it back.',
        structure: "[I'm good / Pretty good / Doing great]. How about you?",
        changeablePart: 'Thay trạng thái bằng "Pretty good" hoặc "Doing great".',
        changeablePartEn: 'Swap with "Pretty good" or "Doing great".',
        alternativeWords: ["I'm good", 'Pretty good', 'Doing great'],
        applyPrompt: 'Bạn muốn trả lời là mình khá ổn và hỏi lại đối phương.',
        applyPromptEn: 'Say you are pretty good and ask how they are.',
        applyTarget: 'Pretty good! How about you?',
        examples: [
          { en: 'Pretty good! How about you?', vi: 'Khá ổn! Còn bạn thì sao?' },
          { en: "Doing great! How about you?", vi: 'Tuyệt vời! Bạn thì sao?' }
        ]
      },
      {
        pattern: "Yeah, I'm good. You?",
        sentence: "Yeah, I'm good. You?",
        translation: 'Ừ, mình ổn. Bạn sao?',
        purposeVi: 'Đáp lại thật tự nhiên, ngắn gọn khi gặp người quen hoặc câu chào kiểu Anh "You alright?".',
        purposeEn: 'Reply casually to friendly greetings like "You alright?".',
        example: "Yeah, I'm good. You?",
        situation: 'Một người bạn ở Anh gặp bạn và nói nhanh "Hey, you alright?".',
        situationEn: 'A friend in the UK says "Hey, you alright?" as a casual hello.',
        whenToUse: 'Khi giao tiếp thân mật, đời thường với bạn bè hoặc đồng nghiệp quen.',
        whenToUseEn: 'In casual everyday chats with friends or regular coworkers.',
        explanation: 'Trong tiếng Anh-Anh, "You alright?" chỉ đơn thuần là lời chào như "How are you?", không phải hỏi bạn có gặp chuyện gì không.',
        explanationEn: 'In British English, "You alright?" is simply a casual hello, not a concern check.',
        structure: "Yeah, [I'm good / good]. You?",
        changeablePart: 'Có thể rút gọn tối đa thành "Yeah, good. You?".',
        changeablePartEn: 'Can be shortened even further to "Yeah, good. You?".',
        alternativeWords: ["Yeah, I'm good. You?", 'Yeah, good. You?', "Not bad, you?"],
        applyPrompt: 'Hãy đáp lại thật ngắn gọn và thân mật khi bạn bè hỏi "You alright?".',
        applyPromptEn: 'Give a short casual reply to "You alright?".',
        applyTarget: "Yeah, I'm good. You?",
        examples: [
          { en: "Yeah, I'm good. You?", vi: 'Ừ, mình ổn. Bạn thì sao?' },
          { en: 'Yeah, good! Heading to work?', vi: 'Ừ, ổn lắm! Đang đi làm à?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I am fine, thank you. And you?',
        natural: "I'm good! How about you?",
        noteVi: 'Người bản xứ hỏi "What\'s up?" hay "How\'s it going?" chỉ để mở đầu câu chuyện, không phải hỏi chi tiết cuộc sống — chỉ cần đáp ngắn rồi hỏi lại.',
        noteEn: 'Casual greetings like "What\'s up?" are conversation openers; reply briefly instead of giving a textbook recital.'
      },
      {
        textbook: 'Are you having a problem? (khi nghe "You alright?")',
        natural: "Yeah, I'm good. You?",
        noteVi: 'Ở Anh, "You alright?" chỉ là cách chào đời thường tương đương "Dạo này sao rồi?".',
        noteEn: 'In the UK, "You alright?" is just a friendly hello meaning "How are you?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Gặp người bạn thân dùng câu chào kiểu Anh',
        titleEn: 'Unexpected casual UK greeting',
        aiOpeningLine: "Oh hey! Almost didn't recognize you—you alright?",
        expectedKeywords: ['good', 'great', 'yeah', 'you', 'fine']
      }
    ],
    fallbackReplies: [
      "Doing great, thanks! Hey, what's up? Heading to get some coffee?",
      'Nice! Have you been busy at work lately?',
      'Got it! Well, it was great bumping into you. Catch up soon!',
      'Have a great rest of your day! See you around!'
    ],
    isCustom: false,
    isActive: true
  },

  // 2. INTRODUCE YOURSELF (Docx #2)
  {
    title: 'Introduce Yourself Naturally',
    titleVi: 'Giới thiệu bản thân ngắn gọn, tự nhiên',
    slug: 'introduce-yourself',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '🪪',
    imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You meet a friendly international traveler named Henry at a community meetup. Introduce your name, hometown, and occupation naturally, and ask about him too.',
    contextDescriptionVi:
      'Bạn gặp một người bạn nước ngoài tên Henry tại buổi giao lưu. Hãy giới thiệu tên, quê quán, nghề nghiệp bằng mẫu câu ngắn gọn tự nhiên và hỏi thăm lại anh ấy.',
    aiRole: 'Friendly Meetup Participant (Henry)',
    userRole: 'New Acquaintance',
    objectives: [
      'State your name and country naturally using "I\'m..." (Giới thiệu tên và đất nước bằng "I\'m...")',
      'Share your occupation concisely using "I\'m a/an..." (Nói về nghề nghiệp của bạn)',
      'Ask the other person where they are from and what they do (Hỏi lại quê quán và nghề nghiệp của đối phương)'
    ],
    openingMessage: "Hi there! I'm Henry. I'm from America. Can you introduce yourself?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'introduce',
        partOfSpeech: 'Động từ (Verb)',
        phonetic: '/ˌɪntrəˈduːs/',
        meaning: 'Giới thiệu (bản thân hoặc ai đó)',
        exampleSentence: 'Let me introduce myself—I am Anna from Vietnam.',
        exampleTranslation: 'Để tôi tự giới thiệu—tôi là Anna đến từ Việt Nam.'
      },
      {
        wordOrPhrase: 'from Vietnam',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/frʌm ˌvjɛtˈnɑːm/',
        meaning: 'Đến từ Việt Nam',
        exampleSentence: "I'm from Vietnam, and I live in Ho Chi Minh City.",
        exampleTranslation: 'Tôi đến từ Việt Nam và đang sống tại Thành phố Hồ Chí Minh.'
      },
      {
        wordOrPhrase: 'what do you do',
        partOfSpeech: 'Câu hỏi (Question phrase)',
        phonetic: '/wʌt duː juː duː/',
        meaning: 'Bạn làm nghề gì? (tự nhiên hơn "What is your job?")',
        exampleSentence: 'Nice to meet you! What do you do?',
        exampleTranslation: 'Rất vui được gặp bạn! Bạn làm nghề gì vậy?'
      },
      {
        wordOrPhrase: 'designer',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/dɪˈzaɪnər/',
        meaning: 'Nhà thiết kế',
        exampleSentence: "I'm a graphic designer at a creative agency.",
        exampleTranslation: 'Tôi là nhà thiết kế đồ họa tại một công ty sáng tạo.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'm [name]. I'm from [country].",
        sentence: "Hi, I'm Anna. I'm from Vietnam.",
        translation: 'Chào bạn, mình là Anna. Mình đến từ Việt Nam.',
        purposeVi: 'Giới thiệu tên và nơi bạn đến một cách tự nhiên, gọn nhẹ.',
        purposeEn: 'State your name and home country naturally.',
        example: "Hi, I'm Anna. I'm from Vietnam.",
        situation: 'Bạn bắt đầu làm quen với Henry — người vừa giới thiệu tên và quốc tịch.',
        situationEn: 'Henry just told you his name and country, and now it is your turn.',
        whenToUse: 'Khi lần đầu tự giới thiệu với người nước ngoài.',
        whenToUseEn: 'When introducing yourself to someone new.',
        explanation: 'Thay vì nói dài dòng "My name is...", ngoài đời người bản xứ thường rút gọn là "I\'m + [tên]".',
        explanationEn: 'In real conversations, "I\'m + [name]" sounds warmer and more natural than "My name is...".',
        structure: "Hi, I'm [Tên]. I'm from [Quốc gia / Thành phố].",
        changeablePart: 'Thay [Tên] và [Quốc gia] bằng thông tin của chính bạn.',
        changeablePartEn: 'Replace [name] and [country] with your own details.',
        alternativeWords: ['Vietnam', 'Hanoi', 'Saigon'],
        applyPrompt: 'Hãy tự giới thiệu tên của bạn và bạn đến từ Việt Nam.',
        applyPromptEn: 'Introduce your name and say you are from Vietnam.',
        applyTarget: "Hi, I'm Minh. I'm from Vietnam.",
        examples: [
          { en: "Hi, I'm Minh. I'm from Vietnam.", vi: 'Chào bạn, mình là Minh. Mình đến từ Việt Nam.' },
          { en: "I'm Linh, from Da Nang.", vi: 'Mình là Linh, đến từ Đà Nẵng.' }
        ]
      },
      {
        pattern: "I'm a/an [job].",
        sentence: "I'm a teacher.",
        translation: 'Tôi là giáo viên.',
        purposeVi: 'Nói ngắn gọn về nghề nghiệp của bạn.',
        purposeEn: 'State your occupation concisely.',
        example: "I'm an engineer.",
        situation: 'Đối phương hỏi bạn đang làm công việc gì.',
        situationEn: 'Your partner asks about your job.',
        whenToUse: 'Khi trả lời câu hỏi "What do you do?".',
        whenToUseEn: 'When answering "What do you do?".',
        explanation: 'Dùng "a" trước phụ âm (a teacher) và "an" trước nguyên âm u, e, o, a, i (an engineer).',
        explanationEn: 'Use "a" before consonant sounds and "an" before vowel sounds.',
        structure: "I'm [a / an] + [Nghề nghiệp].",
        changeablePart: 'Thay [Nghề nghiệp] bằng student, teacher, engineer, designer...',
        changeablePartEn: 'Replace with student, teacher, engineer, designer...',
        alternativeWords: ['a student', 'a teacher', 'an engineer', 'a developer'],
        applyPrompt: 'Hãy nói nghề nghiệp của bạn (ví dụ sinh viên hoặc kỹ sư).',
        applyPromptEn: 'Say your occupation using "I\'m a/an...".',
        applyTarget: "I'm a student.",
        examples: [
          { en: "I'm a student.", vi: 'Mình là sinh viên.' },
          { en: "I'm an engineer.", vi: 'Mình là kỹ sư.' }
        ]
      },
      {
        pattern: 'Where are you from? / What do you do?',
        sentence: 'Where are you from? What do you do?',
        translation: 'Bạn đến từ đâu? Bạn làm nghề gì vậy?',
        purposeVi: 'Hỏi thông tin cơ bản về đối phương một cách tự nhiên.',
        purposeEn: 'Ask someone about their hometown and job naturally.',
        example: 'Where are you from, and what do you do?',
        situation: 'Sau khi bạn đã giới thiệu xong và muốn tìm hiểu thêm về người đối diện.',
        situationEn: 'After introducing yourself, you want to learn about your partner.',
        whenToUse: 'Khi muốn duy trì cuộc trò chuyện làm quen hai chiều.',
        whenToUseEn: 'To keep a first-time conversation flowing both ways.',
        explanation: 'Trong giao tiếp thật, "What do you do?" tự nhiên hơn nhiều so với "What is your job?".',
        explanationEn: '"What do you do?" sounds much more conversational than "What\'s your job?".',
        structure: 'What do you do? / Where are you from?',
        changeablePart: 'Có thể hỏi thêm tuổi bằng "How old are you?" nếu phù hợp ngữ cảnh thân mật.',
        changeablePartEn: 'Keep tone friendly when asking follow-up personal questions.',
        alternativeWords: ['Where are you from?', 'What do you do?', "What's your name?"],
        applyPrompt: 'Hãy hỏi xem Henry làm nghề gì.',
        applyPromptEn: 'Ask Henry what he does for a living.',
        applyTarget: 'What do you do?',
        examples: [
          { en: 'What do you do?', vi: 'Bạn làm nghề gì vậy?' },
          { en: 'Where are you from?', vi: 'Bạn đến từ đâu thế?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'My name is Anna. What is your job?',
        natural: "I'm Anna. What do you do?",
        noteVi: 'Dùng "I\'m + tên" và "What do you do?" nghe tự nhiên, thân thiện hơn nhiều so với hỏi thẳng "What is your job?".',
        noteEn: '"I\'m [name]" and "What do you do?" feel warm and natural rather than robotic.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Giới thiệu thêm một chi tiết về công việc hoặc nơi ở',
        titleEn: 'Add a quick follow-up detail',
        aiOpeningLine: 'Oh nice! Vietnam is on my travel list. Which city are you from, and what do you do there?',
        expectedKeywords: ['from', 'city', 'work', 'study', 'student', 'teacher', 'engineer']
      }
    ],
    fallbackReplies: [
      'Nice to meet you! Vietnam sounds amazing. How long have you been learning English?',
      "That's really cool! I work as a software designer in Seattle.",
      'And where are you living right now—still in Vietnam?',
      'So nice meeting you! Hope we get to chat again soon.'
    ],
    isCustom: false,
    isActive: true
  },

  // 3. HOBBIES (Docx #3)
  {
    title: 'Talking About Hobbies',
    titleVi: 'Trò chuyện về sở thích lúc rảnh rỗi',
    slug: 'talking-about-hobbies',
    category: 'Social & Hobbies',
    cefrLevel: 'A1',
    icon: '🎨',
    imageUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are chatting with a new international friend over lunch. Respond to "Nice to meet you", talk about what you like and dislike doing for fun with one extra detail, and ask back.',
    contextDescriptionVi:
      'Bạn đang trò chuyện cùng một người bạn nước ngoài mới quen. Hãy đáp lại "Nice to meet you", chia sẻ điều bạn thích và không thích làm lúc rảnh kèm thêm 1 chi tiết nhỏ.',
    aiRole: 'New Friend (Henry)',
    userRole: 'Friend',
    objectives: [
      'Respond naturally to "Nice to meet you" (Đáp lại "Nice to meet you" bằng "You too!" hoặc "Nice to meet you, too")',
      'Describe things you like, love, and dislike doing for fun (Nói về điều bạn thích, rất thích và không thích)',
      'Add one small extra detail and ask "How about you?" (Thêm 1 chi tiết nhỏ và hỏi lại đối phương)'
    ],
    openingMessage: 'Nice to meet you! What do you usually do for fun in your free time?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'for fun',
        partOfSpeech: 'Cụm trạng từ (Adverbial phrase)',
        phonetic: '/fɔːr fʌn/',
        meaning: 'Để giải trí / Lúc rảnh rỗi',
        exampleSentence: 'What do you like doing for fun on weekends?',
        exampleTranslation: 'Cuối tuần bạn hay làm gì để giải trí vậy?'
      },
      {
        wordOrPhrase: 'cooking',
        partOfSpeech: 'Danh động từ (Gerund)',
        phonetic: '/ˈkʊkɪŋ/',
        meaning: 'Việc nấu ăn',
        exampleSentence: 'I like cooking, mostly Vietnamese food.',
        exampleTranslation: 'Mình thích nấu ăn, chủ yếu là các món Việt Nam.'
      },
      {
        wordOrPhrase: 'reading',
        partOfSpeech: 'Danh động từ (Gerund)',
        phonetic: '/ˈriːdɪŋ/',
        meaning: 'Việc đọc sách',
        exampleSentence: 'I like reading mystery novels before bed.',
        exampleTranslation: 'Mình thích đọc tiểu thuyết trinh thám trước khi ngủ.'
      },
      {
        wordOrPhrase: 'traveling',
        partOfSpeech: 'Danh động từ (Gerund)',
        phonetic: '/ˈtrævəlɪŋ/',
        meaning: 'Việc đi du lịch',
        exampleSentence: 'I love traveling to coastal cities with friends.',
        exampleTranslation: 'Mình rất thích đi du lịch đến các thành phố biển cùng bạn bè.'
      },
      {
        wordOrPhrase: 'running',
        partOfSpeech: 'Danh động từ (Gerund)',
        phonetic: '/ˈrʌnɪŋ/',
        meaning: 'Việc chạy bộ',
        exampleSentence: "I don't like running when it's too hot outside.",
        exampleTranslation: 'Mình không thích chạy bộ khi ngoài trời quá nóng.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'What do you do for fun?',
        sentence: 'What do you do for fun?',
        translation: 'Lúc rảnh bạn hay làm gì để giải trí?',
        purposeVi: 'Hỏi về sở thích một cách tự nhiên như người bản xứ.',
        purposeEn: 'Ask about hobbies naturally in spoken English.',
        example: 'What do you do for fun on the weekend?',
        situation: 'Bạn muốn hỏi xem người bạn mới quen hay làm gì khi rảnh rỗi.',
        situationEn: 'You want to ask your new friend what they enjoy in their free time.',
        whenToUse: 'Khi trò chuyện làm quen về sở thích cá nhân.',
        whenToUseEn: 'When chatting casually about hobbies and interests.',
        explanation: 'Ở trường thường học "What are your hobbies?", nhưng ngoài đời "What do you do for fun?" phổ biến và tự nhiên hơn.',
        explanationEn: '"What do you do for fun?" sounds much more natural than "What are your hobbies?".',
        structure: 'What do you do for fun? / Nice to meet you, too!',
        changeablePart: 'Có thể trả lời nhanh "You too!" khi ai đó nói "Nice to meet you".',
        changeablePartEn: 'Use "You too!" as a quick friendly reply to "Nice to meet you".',
        alternativeWords: ['for fun', 'on weekends', 'in your free time'],
        applyPrompt: 'Hãy hỏi bạn mình lúc rảnh hay làm gì để giải trí.',
        applyPromptEn: 'Ask your friend what they do for fun.',
        applyTarget: 'What do you do for fun?',
        examples: [
          { en: 'What do you do for fun?', vi: 'Lúc rảnh bạn hay làm gì vậy?' },
          { en: 'Nice to meet you, too! What do you do for fun?', vi: 'Mình cũng rất vui được gặp bạn! Lúc rảnh bạn hay làm gì?' }
        ]
      },
      {
        pattern: 'I like + [V-ing]. (+ extra detail)',
        sentence: 'I like cooking, mostly Vietnamese food.',
        translation: 'Mình thích nấu ăn, chủ yếu là món Việt.',
        purposeVi: 'Diễn đạt sở thích kèm thêm 1 chi tiết nhỏ để câu trả lời sinh động.',
        purposeEn: 'Express a hobby with one extra detail to sound engaging.',
        example: 'I love music and traveling.',
        situation: 'Đối phương vừa hỏi bạn thích làm gì khi rảnh.',
        situationEn: 'Your friend asked what you do in your spare time.',
        whenToUse: 'Khi kể về sở thích và muốn mở rộng nhẹ câu chuyện.',
        whenToUseEn: 'When sharing hobbies and adding flavor to keep the chat going.',
        explanation: 'Dùng "like" cho thích vừa, "love" cho rất thích, và thêm 1 ý nhỏ phía sau như "mostly Vietnamese food".',
        explanationEn: 'Use "like" or "love" + V-ing/noun, and tack on a quick detail so your answer feels conversational.',
        structure: 'I [like / love] + [V-ing / Danh từ]. + [Chi tiết thêm]',
        changeablePart: 'Thay bằng "reading", "cooking", "music", "traveling"...',
        changeablePartEn: 'Swap with "reading", "cooking", "music", "traveling"...',
        alternativeWords: ['cooking', 'reading', 'listening to music', 'traveling'],
        applyPrompt: 'Hãy nói bạn rất thích nghe nhạc hoặc nấu món Việt.',
        applyPromptEn: 'Say you love music or cooking Vietnamese food.',
        applyTarget: 'I like cooking, mostly Vietnamese food.',
        examples: [
          { en: 'I like cooking, mostly Vietnamese food.', vi: 'Mình thích nấu ăn, chủ yếu là món Việt.' },
          { en: 'I love traveling and trying new food.', vi: 'Mình rất thích đi du lịch và thử đồ ăn mới.' }
        ]
      },
      {
        pattern: "I don't like + [V-ing]. How about you?",
        sentence: "I don't like running. How about you?",
        translation: 'Mình không thích chạy bộ. Còn bạn thì sao?',
        purposeVi: 'Nói điều không thích và chuyển lượt hỏi lại cho đối phương.',
        purposeEn: 'Share something you dislike and pass the turn back.',
        example: "I don't like waking up early. How about you?",
        situation: 'Bạn muốn chia sẻ một hoạt động mình không thích làm và hỏi lại Henry.',
        situationEn: 'You want to mention a dislike and ask Henry about his hobbies.',
        whenToUse: 'Khi chia sẻ sở thích thật lòng và giữ cuộc trò chuyện hai chiều.',
        whenToUseEn: 'When sharing personal preferences in a two-way chat.',
        explanation: 'Sau động từ "like / don\'t like", hoạt động thường để dạng V-ing và kết bằng "How about you?".',
        explanationEn: 'Follow "don\'t like" with an -ing verb and finish with "How about you?".',
        structure: "I don't like + [V-ing]. How about you?",
        changeablePart: 'Thay [V-ing] bằng hoạt động bạn không thích (running, swimming, cleaning...).',
        changeablePartEn: 'Replace [V-ing] with any activity you dislike.',
        alternativeWords: ['running', 'swimming', 'waking up early'],
        applyPrompt: 'Hãy nói bạn không thích chạy bộ và hỏi lại bạn mình.',
        applyPromptEn: 'Say you do not like running and ask "How about you?".',
        applyTarget: "I don't like running. How about you?",
        examples: [
          { en: "I don't like running. How about you?", vi: 'Mình không thích chạy bộ. Còn bạn thì sao?' },
          { en: "I don't like staying indoors all day.", vi: 'Mình không thích ở trong nhà cả ngày.' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'What are your hobbies? My hobby is reading book.',
        natural: 'What do you do for fun? I like reading, mostly novels.',
        noteVi: 'Nói "What do you do for fun?" rồi trả lời "I like + V-ing" kèm 1 chi tiết nhỏ nghe tự nhiên hơn nhiều so với "My hobby is...".',
        noteEn: 'Ask "What do you do for fun?" and add one specific detail instead of saying "My hobby is...".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bạn mới rủ tham gia hoạt động cuối tuần',
        titleEn: 'Weekend activity invitation',
        aiOpeningLine: "Oh, I love that too! Actually, some friends and I are playing badminton this Saturday—do you like playing sports, or do you prefer something else?",
        expectedKeywords: ['like', 'love', 'prefer', 'sports', 'saturday', 'rather']
      }
    ],
    fallbackReplies: [
      'Oh nice! What kind of food or genre do you enjoy most?',
      "Haha, I totally get you! I'm not a big fan of waking up early either.",
      "As for me, I love hiking and taking photos on weekends. Have you ever tried hiking?",
      "Sounds like we have a lot in common! Let's hang out sometime!"
    ],
    isCustom: false,
    isActive: true
  },

  // 4. THANK YOU & SORRY (Docx #4)
  {
    title: 'Thank You & Sorry Naturally',
    titleVi: 'Cảm ơn, xin lỗi và đáp lại lịch sự ngoài đời',
    slug: 'thank-you-and-sorry',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '🙏',
    imageUrl: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are walking through a busy café. You politely say "Excuse me" to pass by, apologize naturally when you bump someone, thank them when they help pick up your bag, and respond warmly.',
    contextDescriptionVi:
      'Bạn đang đi qua một quán cà phê đông người. Hãy tập dùng "Excuse me" để xin phép đi qua, xin lỗi khi lỡ va chạm, cảm ơn thật tự nhiên khi được giúp và đáp lại lời cảm ơn/xin lỗi.',
    aiRole: 'Friendly Stranger (Sam)',
    userRole: 'Passerby',
    objectives: [
      'Use "Excuse me" politely to pass through a crowd or get attention (Dùng "Excuse me" để xin phép đi qua hoặc gây chú ý)',
      'Say thank you warmly and reply naturally with "No problem" or "Anytime" (Cảm ơn và đáp lại tự nhiên)',
      'Apologize appropriately ("Sorry!" / "I\'m so sorry!") and reassure others with "No worries!" (Xin lỗi đúng mức độ và trấn an người khác)'
    ],
    openingMessage: "Whoa, almost bumped into you! Oops, I dropped my coffee cup—wait, let me grab your notebook for you. Here you go!",
    sampleVocabularies: [
      {
        wordOrPhrase: 'Excuse me',
        partOfSpeech: 'Cụm lịch sự (Polite phrase)',
        phonetic: '/ɪkˈskjuːz miː/',
        meaning: 'Xin lỗi / Xin phép (khi đi qua chỗ đông hoặc muốn hỏi ai đó)',
        exampleSentence: 'Excuse me, could I get through here?',
        exampleTranslation: 'Xin phép cho mình đi qua chỗ này một chút nhé?'
      },
      {
        wordOrPhrase: 'Thanks a lot',
        partOfSpeech: 'Cụm cảm ơn (Expression)',
        phonetic: '/θæŋks ə lɒt/',
        meaning: 'Cảm ơn rất nhiều',
        exampleSentence: 'Thanks a lot for picking up my bag!',
        exampleTranslation: 'Cảm ơn bạn nhiều lắm vì đã nhặt giúp mình cái túi!'
      },
      {
        wordOrPhrase: 'No problem',
        partOfSpeech: 'Cụm đáp lời (Response)',
        phonetic: '/noʊ ˈprɑːbləm/',
        meaning: 'Không có gì đâu (tự nhiên hơn "You\'re welcome")',
        exampleSentence: 'Thanks a lot! — No problem, anytime.',
        exampleTranslation: 'Cảm ơn nhiều nhé! — Không có gì đâu, lúc nào cũng sẵn lòng.'
      },
      {
        wordOrPhrase: 'No worries',
        partOfSpeech: 'Cụm trấn an (Response)',
        phonetic: '/noʊ ˈwɜːriz/',
        meaning: 'Không sao đâu / Đừng bận tâm nhé',
        exampleSentence: "I'm so sorry I stepped on your shoe! — No worries, it's okay.",
        exampleTranslation: 'Xin lỗi bạn nhiều vì lỡ giẫm vào giày! — Không sao đâu, ổn mà.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Thanks a lot! / Thank you so much!',
        sentence: 'Thanks a lot for your help!',
        translation: 'Cảm ơn bạn rất nhiều vì đã giúp đỡ!',
        purposeVi: 'Bày tỏ lòng cảm ơn chân thành, thân thiện hơn "Thank you" đơn thuần.',
        purposeEn: 'Express warm gratitude beyond a plain "Thank you".',
        example: 'Thank you so much! That really helped.',
        situation: 'Người bên cạnh vừa nhặt giúp bạn cuốn sổ bị rơi.',
        situationEn: 'A stranger nearby just picked up your dropped notebook.',
        whenToUse: 'Khi ai đó giúp bạn một việc hoặc nhường đường cho bạn.',
        whenToUseEn: 'Whenever someone helps you out or holds the door.',
        explanation: 'Dùng "Thanks a lot!" hoặc "Thank you so much!" để thể hiện sự cảm kích tự nhiên.',
        explanationEn: 'Use "Thanks a lot!" or "Thank you so much!" for genuine warmth.',
        structure: '[Thanks a lot / Thank you so much] (for + ...)!',
        changeablePart: 'Có thể thêm "for picking that up" hoặc nói ngắn gọn "Thanks a lot!".',
        changeablePartEn: 'Optionally add why you are thanking them, or keep it short.',
        alternativeWords: ['Thanks a lot!', 'Thank you so much!', 'Excuse me'],
        applyPrompt: 'Hãy cảm ơn người vừa nhặt giúp bạn cuốn sổ.',
        applyPromptEn: 'Thank the person who just handed back your notebook.',
        applyTarget: 'Thanks a lot!',
        examples: [
          { en: 'Thanks a lot!', vi: 'Cảm ơn nhiều nhé!' },
          { en: 'Thank you so much for picking that up!', vi: 'Cảm ơn bạn rất nhiều vì đã nhặt giúp!' }
        ]
      },
      {
        pattern: 'No problem. / Anytime.',
        sentence: 'No problem! Anytime.',
        translation: 'Không có gì đâu! Lúc nào cũng sẵn lòng.',
        purposeVi: 'Đáp lại lời cảm ơn một cách thoải mái, hiện đại.',
        purposeEn: 'Respond casually and warmly to a thank-you.',
        example: 'Sure, no problem at all!',
        situation: 'Người đối diện vừa cảm ơn bạn vì đã giữ cửa hoặc chỉ chỗ.',
        situationEn: 'Someone just thanked you for helping them.',
        whenToUse: 'Khi muốn đáp lại lời cảm ơn tự nhiên ngoài đời.',
        whenToUseEn: 'As an everyday alternative to "You are welcome".',
        explanation: 'Ngoài đời, người bản xứ thường dùng "No problem", "Sure!" hoặc "Anytime" thay cho "You\'re welcome".',
        explanationEn: '"No problem", "Sure!", and "Anytime" feel relaxed and modern.',
        structure: 'No problem. / Sure! / Anytime.',
        changeablePart: 'Chọn 1 trong 3 cụm tùy mức độ thân thiện.',
        changeablePartEn: 'Pick any of the three friendly responses.',
        alternativeWords: ['No problem!', 'Sure!', 'Anytime!'],
        applyPrompt: 'Khi ai đó cảm ơn bạn, hãy đáp lại tự nhiên không rập khuôn.',
        applyPromptEn: 'Reply naturally when someone says thank you.',
        applyTarget: 'No problem! Anytime.',
        examples: [
          { en: 'No problem!', vi: 'Không có gì đâu!' },
          { en: 'Sure, anytime!', vi: 'Chắc chắn rồi, có gì đâu!' }
        ]
      },
      {
        pattern: "I'm so sorry! / No worries!",
        sentence: "I'm so sorry! Did I spill your coffee?",
        translation: 'Mình xin lỗi nhiều nha! Mình có làm đổ cà phê của bạn không?',
        purposeVi: 'Xin lỗi chân thành hoặc trấn an lại ai đó khi xảy ra va chạm nhỏ.',
        purposeEn: 'Apologize sincerely or reassure someone after a minor mishap.',
        example: "No worries! Don't worry about it.",
        situation: 'Hai người vô tình đụng nhẹ nhau ở lối đi đông người.',
        situationEn: 'Two people accidentally bump into each other in a busy spot.',
        whenToUse: 'Khi bạn vô ý làm phiền ai đó, hoặc muốn bảo họ đừng ngại.',
        whenToUseEn: 'When apologizing for a mistake or reassuring someone.',
        explanation: 'Nhẹ dùng "Sorry!", lỗi lớn hơn dùng "I\'m so sorry!", còn muốn hỏi đường qua chỗ đông dùng "Excuse me". Đáp lại thì nói "No worries!".',
        explanationEn: 'Say "Sorry!" for small slips, "I\'m so sorry!" for bigger ones, "Excuse me" to get past someone, and "No worries!" to forgive.',
        structure: "[Sorry / I'm so sorry]! | [No worries / It's okay / Don't worry about it].",
        changeablePart: 'Thay đổi giữa lời xin lỗi và câu trấn an tùy vai của bạn.',
        changeablePartEn: 'Choose apology or reassurance depending on what happened.',
        alternativeWords: ['Sorry!', "I'm so sorry!", 'No worries!', "Don't worry about it"],
        applyPrompt: 'Hãy nói "Không sao đâu, đừng lo nhé" khi người kia xin lỗi bạn.',
        applyPromptEn: 'Reassure the person with "No worries" when they apologize.',
        applyTarget: "No worries! Don't worry about it.",
        examples: [
          { en: "No worries! It's okay.", vi: 'Không sao đâu! Ổn mà.' },
          { en: "Excuse me, I'm so sorry about that!", vi: 'Xin lỗi nhé, mình thật sự xin lỗi!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Sorry, where is the exit? / You are welcome.',
        natural: 'Excuse me, where is the exit? / No problem!',
        noteVi: 'Xin phép hỏi đường hoặc đi qua chỗ đông nhớ dùng "Excuse me" (tránh dùng "Sorry"). Đáp lại cảm ơn ngoài đời dùng "No problem" hoặc "No worries" nghe rất tự nhiên.',
        noteEn: 'Use "Excuse me" (not "Sorry") to ask strangers or pass through a crowd, and reply with "No problem" or "No worries".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Vô tình làm rơi đồ của người đối diện',
        titleEn: 'Minor bump in a crowded walkway',
        aiOpeningLine: 'Oops, my bag bumped into your shoulder! I am so sorry about that—thank you for holding the door for me!',
        expectedKeywords: ['worries', 'okay', 'problem', 'sorry', 'excuse', 'anytime']
      }
    ],
    fallbackReplies: [
      "Oh, no worries at all! It's super crowded in here today.",
      'By the way, excuse me, could I squeeze past you to grab a napkin?',
      'Thanks a lot! You are so kind.',
      'No problem, have a wonderful day ahead!'
    ],
    isCustom: false,
    isActive: true
  },

  // 5. ASKING FOR DIRECTIONS (Docx #5)
  {
    title: 'Asking for Directions',
    titleVi: 'Hỏi đường & nghe chỉ đường đơn giản ngoài đời',
    slug: 'asking-for-directions',
    category: 'Travel',
    cefrLevel: 'A1',
    icon: '🗺️',
    imageUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are exploring a new city and need to find the nearest train station or restroom. Ask a helpful local concisely, follow directions like "go straight" and "turn left", and ask them to repeat if needed.',
    contextDescriptionVi:
      'Bạn đang đi du lịch và cần tìm nhà ga hoặc nhà vệ sinh gần nhất. Hãy hỏi người dân địa phương thật ngắn gọn, nghe các chỉ dẫn rẽ trái/phải và nhờ nhắc lại lịch sự nếu nghe chưa kịp.',
    aiRole: 'Helpful Local (Emma)',
    userRole: 'Tourist',
    objectives: [
      'Start politely with "Excuse me, where is the...?" (Mở lời lịch sự bằng "Excuse me, where is the...?")',
      'Understand basic directional cues like go straight, turn left/right, on your left/right (Hiểu chỉ dẫn đi thẳng, rẽ trái/phải)',
      'Ask someone to repeat politely with "Sorry, can you say that again?" and thank them (Nhờ nhắc lại nếu nghe không kịp và cảm ơn)'
    ],
    openingMessage: "Hi there! You look a little lost. Need help finding somewhere?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'go straight',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/ɡoʊ streɪt/',
        meaning: 'Đi thẳng',
        exampleSentence: 'Go straight down this street for two blocks.',
        exampleTranslation: 'Hãy đi thẳng xuống con đường này khoảng hai dãy nhà.'
      },
      {
        wordOrPhrase: 'turn left',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/tɜːrn left/',
        meaning: 'Rẽ trái',
        exampleSentence: 'Turn left at the traffic lights.',
        exampleTranslation: 'Hãy rẽ trái ngay chỗ đèn giao thông.'
      },
      {
        wordOrPhrase: 'turn right',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/tɜːrn raɪt/',
        meaning: 'Rẽ phải',
        exampleSentence: 'Turn right after the coffee shop.',
        exampleTranslation: 'Rẽ phải ngay sau quán cà phê.'
      },
      {
        wordOrPhrase: 'on your left',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/ɑːn jʊər left/',
        meaning: 'Ở bên tay trái của bạn',
        exampleSentence: "The train station is right on your left.",
        exampleTranslation: 'Nhà ga nằm ngay bên tay trái của bạn.'
      },
      {
        wordOrPhrase: 'restroom',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈrestruːm/',
        meaning: 'Nhà vệ sinh công cộng (tiếng Anh Mỹ; ở Anh dùng "toilet", Canada dùng "washroom")',
        exampleSentence: 'Excuse me, where is the restroom?',
        exampleTranslation: 'Xin phép hỏi nhà vệ sinh ở đâu vậy ạ?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Excuse me, where is the [place]?',
        sentence: 'Excuse me, where is the station?',
        translation: 'Xin phép cho hỏi nhà ga ở đâu vậy ạ?',
        purposeVi: 'Hỏi vị trí một địa điểm ngắn gọn, tự nhiên hơn câu dài dòng sách vở.',
        purposeEn: 'Ask where a place is politely and concisely.',
        example: 'Excuse me, where is the bathroom?',
        situation: 'Bạn đang tìm nhà ga tàu điện hoặc nhà vệ sinh ở nơi công cộng.',
        situationEn: 'You need to locate the train station or restroom quickly.',
        whenToUse: 'Khi muốn hỏi đường một người qua đường hoặc nhân viên cửa hàng.',
        whenToUseEn: 'When asking a stranger or staff member for directions.',
        explanation: 'Thay vì câu quá dài "Could you please tell me the way to...", người bản xứ hay hỏi gọn "Excuse me, where is the...?".',
        explanationEn: 'Short and natural: just start with "Excuse me" followed by "where is the...?".',
        structure: 'Excuse me, where is the + [Địa điểm]?',
        changeablePart: 'Thay [Địa điểm] bằng station, restroom, bathroom, bank, bus stop...',
        changeablePartEn: 'Replace [place] with station, restroom, exit, pharmacy...',
        alternativeWords: ['station', 'restroom', 'bathroom', 'bus stop'],
        applyPrompt: 'Bạn đang cần tìm nhà vệ sinh ở nhà hàng. Hãy hỏi nhân viên.',
        applyPromptEn: 'Ask where the restroom is politely.',
        applyTarget: 'Excuse me, where is the restroom?',
        examples: [
          { en: 'Excuse me, where is the restroom?', vi: 'Xin lỗi cho hỏi nhà vệ sinh ở đâu ạ?' },
          { en: 'Excuse me, where is the subway station?', vi: 'Xin phép hỏi ga tàu điện ngầm ở đâu ạ?' }
        ]
      },
      {
        pattern: 'Sorry, can you say that again?',
        sentence: 'Sorry, can you say that again?',
        translation: 'Xin lỗi, bạn có thể nói lại câu đó được không?',
        purposeVi: 'Nhờ người chỉ đường nói chậm hoặc nhắc lại khi bạn nghe chưa rõ.',
        purposeEn: 'Ask the speaker to repeat directions if they spoke too fast.',
        example: 'Sorry, can you say that again a bit slower?',
        situation: 'Người địa phương chỉ đường quá nhanh gồm nhiều ngã rẽ khiến bạn chưa kịp nhớ.',
        situationEn: 'The local gives multiple turns quickly and you missed the second part.',
        whenToUse: 'Khi bạn nghe chưa kịp trong bất kỳ cuộc hội thoại nào.',
        whenToUseEn: 'Whenever you miss what someone said in real life.',
        explanation: 'Đừng ngại hỏi lại! Nói "Sorry, can you say that again?" giúp đối phương nói chậm và rõ hơn.',
        explanationEn: 'Never hesitate to ask someone to repeat; locals will gladly slow down.',
        structure: 'Sorry, can you say that again?',
        changeablePart: 'Có thể thêm "please" ở cuối câu để lịch sự hơn.',
        changeablePartEn: 'Optionally add "please" at the end.',
        alternativeWords: ['say that again', 'repeat that', 'speak slowly'],
        applyPrompt: 'Bạn nghe chưa rõ bước rẽ phải/trái. Hãy nhờ Emma nhắc lại.',
        applyPromptEn: 'Politely ask Emma to repeat what she just said.',
        applyTarget: 'Sorry, can you say that again?',
        examples: [
          { en: 'Sorry, can you say that again?', vi: 'Xin lỗi, bạn nói lại giúp mình được không?' },
          { en: 'So go straight and turn left? Thank you so much!', vi: 'Vậy là đi thẳng rồi rẽ trái đúng không ạ? Cảm ơn nhiều lắm!' }
        ]
      },
      {
        pattern: 'Go straight, turn [left/right]. Thank you so much!',
        sentence: 'Got it—go straight and turn left. Thank you so much!',
        translation: 'Mình hiểu rồi — đi thẳng rồi rẽ trái. Cảm ơn bạn rất nhiều!',
        purposeVi: 'Xác nhận lại hướng đi để khỏi nhầm đường và cảm ơn người giúp.',
        purposeEn: 'Confirm the directions and thank the person warmly.',
        example: "It's on my right, right? Thank you so much!",
        situation: 'Bạn muốn nhắc lại hướng dẫn để chắc chắn mình đi đúng đường.',
        situationEn: 'You repeat the directions back briefly to make sure you got it right.',
        whenToUse: 'Ngay trước khi kết thúc cuộc hỏi đường.',
        whenToUseEn: 'Before walking away after getting directions.',
        explanation: 'Nhắc lại "go straight / turn left / on my right" giúp tránh đi lạc và rất lịch sự khi kết bằng "Thank you so much!".',
        explanationEn: 'Repeating the route confirms understanding before ending with thanks.',
        structure: 'Go straight -> Turn [left / right] -> It is on my [left / right]. Thank you so much!',
        changeablePart: 'Thay "left" / "right" đúng theo lời người chỉ đường.',
        changeablePartEn: 'Substitute left or right as instructed.',
        alternativeWords: ['go straight', 'turn left', 'turn right', 'on your left'],
        applyPrompt: 'Hãy xác nhận đường đi và nói lời cảm ơn thật lịch sự.',
        applyPromptEn: 'Confirm the directions and say thank you so much.',
        applyTarget: 'Go straight and turn right? Thank you so much!',
        examples: [
          { en: 'Go straight and turn right? Thank you so much!', vi: 'Đi thẳng rồi rẽ phải đúng không ạ? Cảm ơn rất nhiều!' },
          { en: "Okay, it's on my left. Thanks a lot!", vi: 'Rồi ạ, nằm bên tay trái. Cảm ơn nhiều nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Could you please tell me the way to the WC?',
        natural: 'Excuse me, where is the restroom?',
        noteVi: 'Mỹ dùng "restroom" (công cộng/nhà hàng) hoặc "bathroom" (nhà/khách sạn), Anh dùng "toilet", Canada dùng "washroom". Tránh dùng chữ WC.',
        noteEn: 'US uses "restroom"/"bathroom", UK uses "toilet", and Canada uses "washroom".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Lối đi chính đang sửa chữa nên phải rẽ vòng',
        titleEn: 'Detour due to road maintenance',
        aiOpeningLine: 'Oh wait—the main entrance is closed today. Go straight past the bakery, turn right at the corner, and you will see it on your left. Did you catch that?',
        expectedKeywords: ['again', 'straight', 'right', 'left', 'thank', 'got it']
      }
    ],
    fallbackReplies: [
      "Sure! Just go straight down this road for two minutes, then turn left at the coffee shop. It's right on your right!",
      'No problem! I will say it slower: go straight, turn left at the traffic lights, and look on your right.',
      'Yes, exactly! You cannot miss it—there is a big blue sign outside.',
      "You're welcome! Enjoy exploring the city!"
    ],
    isCustom: false,
    isActive: true
  },

  // 6. ORDERING FOOD & COFFEE (Docx #6 + Coffee Shop slug kept!)
  {
    title: 'Ordering Food & Drinks',
    titleVi: 'Gọi đồ uống & món ăn ngoài đời thật',
    slug: 'ordering-at-coffee-shop',
    category: 'Food & Dining',
    cefrLevel: 'A1',
    icon: '☕',
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You step up to a café counter. Respond to "What can I get for you?", order food or coffee with "Can I get..." or "I\'ll have...", answer "For here or to go?", and pay smoothly.',
    contextDescriptionVi:
      'Bạn đang đứng trước quầy gọi món tại quán cà phê/đồ ăn. Hãy gọi món tự nhiên với "Can I get..., please?" hoặc "I\'ll have...", trả lời dùng tại chỗ hay mang đi và chọn cách thanh toán.',
    aiRole: 'Barista & Cashier',
    userRole: 'Customer',
    objectives: [
      'Order a drink or meal politely using "Can I get..., please?" or "I\'ll have..." (Gọi món tự nhiên với "Can I get..." hoặc "I\'ll have...")',
      'Answer whether your order is "For here" or "To go" and confirm if anything else is needed (Trả lời dùng tại chỗ hay mang đi)',
      'Complete payment smoothly using cash or credit card (Chọn hình thức thanh toán và nhận hóa đơn)'
    ],
    openingMessage: 'Hi! Welcome to Central Brew. What can I get for you today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'iced latte',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˌaɪst ˈlɑːteɪ/',
        meaning: 'Cà phê latte đá',
        exampleSentence: 'Can I get an iced latte, please?',
        exampleTranslation: 'Cho tôi một ly cà phê latte đá, làm ơn?'
      },
      {
        wordOrPhrase: 'for here',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/fɔːr hɪr/',
        meaning: 'Ăn / uống tại quán',
        exampleSentence: 'For here, please.',
        exampleTranslation: 'Tôi dùng tại quán nhé.'
      },
      {
        wordOrPhrase: 'to go',
        partOfSpeech: 'Cụm trạng từ (Adverbial phrase)',
        phonetic: '/tə ɡoʊ/',
        meaning: 'Mang đi / Mang về',
        exampleSentence: 'Can I get a milk tea to go, please?',
        exampleTranslation: 'Cho tôi một ly trà sữa mang đi nhé?'
      },
      {
        wordOrPhrase: 'oat milk',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/oʊt mɪlk/',
        meaning: 'Sữa yến mạch',
        exampleSentence: 'Can I have oat milk instead of whole milk?',
        exampleTranslation: 'Tôi có thể đổi sang sữa yến mạch được không?'
      },
      {
        wordOrPhrase: 'receipt',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/rɪˈsiːt/',
        meaning: 'Biên lai / Hóa đơn thanh toán',
        exampleSentence: 'Here is your receipt and your drink!',
        exampleTranslation: 'Đây là hóa đơn và đồ uống của bạn!'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Can I get + [item], please? / I\'ll have + [item].',
        sentence: 'Can I get an iced latte, please?',
        translation: 'Cho tôi một ly cà phê latte đá nhé?',
        purposeVi: 'Gọi đồ ăn hoặc đồ uống ngắn gọn, tự nhiên như người bản xứ.',
        purposeEn: 'Order a drink or meal casually and politely.',
        example: "I'll have the chicken rice and a green tea, please.",
        situation: 'Nhân viên quầy hỏi bạn "What can I get for you?" hoặc "Are you ready to order?".',
        situationEn: 'The cashier smiles and asks "What can I get for you?".',
        whenToUse: 'Khi gọi món tại quán cà phê, trà sữa hoặc quán ăn nhanh.',
        whenToUseEn: 'When placing an order at a cafe or counter-service restaurant.',
        explanation: 'Thay vì nói dài "I would like to order...", ngoài đời người ta nói "Can I get + [món], please?" hoặc "I\'ll have + [món]". Thêm "please" sẽ lịch sự hơn nhiều.',
        explanationEn: '"Can I get..., please?" and "I\'ll have..." are the most common real-life ordering patterns.',
        structure: "Can I get + [Món], please? | I'll have + [Món], please.",
        changeablePart: 'Thay [Món] bằng a coffee, an iced latte, a milk tea, the chicken rice...',
        changeablePartEn: 'Swap [Món] with an iced latte, a green tea, a milk tea...',
        alternativeWords: ['an iced latte', 'a green tea', 'a milk tea', 'the chicken rice'],
        applyPrompt: 'Hãy gọi một ly trà sữa hoặc cà phê đá mang đi.',
        applyPromptEn: 'Order a milk tea or iced latte to go.',
        applyTarget: 'Can I get a milk tea to go, please?',
        examples: [
          { en: 'Can I get a milk tea to go, please?', vi: 'Cho tôi một ly trà sữa mang đi nhé?' },
          { en: "I'll have the chicken rice, please.", vi: 'Cho tôi phần cơm gà nhé.' }
        ]
      },
      {
        pattern: 'For here, please. / To go, please.',
        sentence: 'To go, please.',
        translation: 'Cho tôi mang đi nhé.',
        purposeVi: 'Trả lời nhanh câu hỏi "For here or to go?" của nhân viên.',
        purposeEn: 'Answer whether your order is dine-in or takeaway.',
        example: 'For here, please.',
        situation: 'Nhân viên hỏi bạn muốn dùng tại quán hay mang đi.',
        situationEn: 'The staff asks "For here or to go?".',
        whenToUse: 'Khi được hỏi hình thức dùng bữa/uống nước tại quầy.',
        whenToUseEn: 'Right after the cashier asks "For here or to go?".',
        explanation: '"For here" nghĩa là dùng ngay tại quán, còn "To go" là đóng gói mang đi.',
        explanationEn: 'Say "For here" to stay at the shop, or "To go" for takeaway.',
        structure: '[For here / To go], please.',
        changeablePart: 'Chọn một trong hai đáp án phù hợp với bạn.',
        changeablePartEn: 'Choose either "For here" or "To go".',
        alternativeWords: ['To go', 'For here'],
        applyPrompt: 'Bạn muốn mang ly nước đi chứ không ngồi lại quán.',
        applyPromptEn: 'Tell the barista you want your drink to go.',
        applyTarget: 'To go, please.',
        examples: [
          { en: 'To go, please.', vi: 'Cho tôi mang đi nhé.' },
          { en: 'For here, please.', vi: 'Tôi dùng tại quán ạ.' }
        ]
      },
      {
        pattern: "That's it, thanks. / Credit card, please.",
        sentence: "That's it, thanks. Credit card, please.",
        translation: 'Chỉ vậy thôi, cảm ơn. Tôi trả bằng thẻ nhé.',
        purposeVi: 'Xác nhận không gọi thêm món ("Anything else?") và chọn cách thanh toán.',
        purposeEn: 'Confirm your order is complete and pick your payment method.',
        example: "That's it, thanks. Cash, please.",
        situation: 'Nhân viên hỏi "Anything else?" và "Cash or credit card?".',
        situationEn: 'The cashier asks if you need anything else and how you will pay.',
        whenToUse: 'Ở bước chốt đơn và trả tiền tại quầy.',
        whenToUseEn: 'At checkout when finishing your order.',
        explanation: 'Khi không gọi thêm món, nói "That\'s it, thanks." và trả lời "Cash, please" hoặc "Credit card, please".',
        explanationEn: '"That\'s it, thanks" wraps up your order clearly before choosing cash or card.',
        structure: "That's it, thanks. | [Cash / Credit card], please.",
        changeablePart: 'Chọn "Cash, please." hoặc "Credit card, please.".',
        changeablePartEn: 'Choose "Cash, please" or "Credit card, please".',
        alternativeWords: ["That's it, thanks", 'Credit card, please', 'Cash, please'],
        applyPrompt: 'Nói rằng bạn không gọi thêm nữa và sẽ trả bằng thẻ.',
        applyPromptEn: 'Say that is all and you will pay by credit card.',
        applyTarget: "That's it, thanks. Credit card, please.",
        examples: [
          { en: "That's it, thanks.", vi: 'Vậy thôi ạ, cảm ơn.' },
          { en: 'Credit card, please.', vi: 'Tôi trả bằng thẻ tín dụng ạ.' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I would like to order one cup of coffee to bring home.',
        natural: 'Can I get a coffee to go, please?',
        noteVi: 'Ngoài đời gọi món bằng "Can I get..., please?" hoặc "I\'ll have..." và dùng "to go" thay cho "bring home".',
        noteEn: 'Order naturally with "Can I get..., please?" or "I\'ll have...", and say "to go" for takeaway.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'choice_change',
        titleVi: 'Món bạn chọn tạm hết, cần chọn món thay thế',
        titleEn: 'Item out of stock twist',
        aiOpeningLine: "I'm so sorry! We just ran out of regular whole milk for the latte. Would you like oat milk instead, or maybe a green tea?",
        expectedKeywords: ['oat', 'tea', 'yes', 'sure', 'okay', 'please']
      }
    ],
    fallbackReplies: [
      'Sure! Would you like that for here or to go?',
      'Got it! Anything else for you today?',
      'No problem! Will that be cash or credit card?',
      'All set! Here is your receipt—have a wonderful day!'
    ],
    isCustom: false,
    isActive: true
  },

  // 7. SHOPPING (Docx #7 + Shopping slug kept!)
  {
    title: 'Shopping for Clothes & Sizes',
    titleVi: 'Mua sắm quần áo, hỏi giá, thử đồ & trả tiền',
    slug: 'shopping-for-clothes',
    category: 'Shopping',
    cefrLevel: 'A2',
    icon: '🛍️',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are browsing a clothing store. Say "I\'m just looking, thanks" at first, then ask how much an item is, ask to try it on, request a smaller or bigger size, and decide to buy by card.',
    contextDescriptionVi:
      'Bạn đang đi mua sắm ở cửa hàng thời trang. Hãy đáp lại khi nhân viên chào đón, hỏi giá tiền, xin mặc thử, hỏi size lớn hơn/nhỏ hơn và thanh toán bằng thẻ khi quyết định mua.',
    aiRole: 'Sales Assistant',
    userRole: 'Shopper',
    objectives: [
      'Respond politely if you are only browsing ("I\'m just looking, thanks") (Trả lời khéo nếu chỉ đang xem hàng)',
      'Ask the price and request to try items on in another size (Hỏi giá, xin thử đồ và hỏi size nhỏ/lớn hơn)',
      'Confirm your purchase and ask to pay by card (Chốt mua với "I\'ll take it" và hỏi trả thẻ)'
    ],
    openingMessage: 'Hi there! Welcome to Urban Style. Can I help you with anything today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'just looking',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/dʒʌst ˈlʊkɪŋ/',
        meaning: 'Chỉ đang xem thôi',
        exampleSentence: "I'm just looking, thanks.",
        exampleTranslation: 'Mình chỉ đang xem qua thôi, cảm ơn nhé.'
      },
      {
        wordOrPhrase: 'try on',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/traɪ ɑːn/',
        meaning: 'Mặc thử / Đi thử (quần áo, giày dép)',
        exampleSentence: 'Can I try this on in the fitting room?',
        exampleTranslation: 'Tôi có thể mặc thử cái này trong phòng thử đồ không?'
      },
      {
        wordOrPhrase: 'smaller size',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈsmɔːlər saɪz/',
        meaning: 'Cỡ nhỏ hơn',
        exampleSentence: 'Do you have this jacket in a smaller size?',
        exampleTranslation: 'Cửa hàng có chiếc áo khoác này cỡ nhỏ hơn không?'
      },
      {
        wordOrPhrase: "I'll take it",
        partOfSpeech: 'Câu cố định (Idiom)',
        phonetic: '/aɪl teɪk ɪt/',
        meaning: 'Tôi lấy cái này / Tôi chốt mua món này',
        exampleSentence: "It fits great! I'll take it.",
        exampleTranslation: 'Mặc vừa lắm! Tôi lấy cái này.'
      },
      {
        wordOrPhrase: 'fitting room',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈfɪtɪŋ ruːm/',
        meaning: 'Phòng thử đồ',
        exampleSentence: 'The fitting rooms are right over there.',
        exampleTranslation: 'Phòng thử đồ ở ngay đằng kia.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'm just looking, thanks. / How much is this?",
        sentence: "How much is this pair of shoes?",
        translation: 'Đôi giày này bao nhiêu tiền vậy ạ?',
        purposeVi: 'Từ chối khéo lúc mới xem hoặc hỏi giá nhanh gọn.',
        purposeEn: 'Say you are only browsing, or ask the price naturally.',
        example: "I'm just looking, thanks. Actually, how much are these?",
        situation: 'Bạn vừa bước vào shop, nhân viên hỏi "Can I help you?" và bạn thấy một món đồ ưng ý.',
        situationEn: 'A sales assistant greets you and you notice an item you like.',
        whenToUse: 'Khi mới bước vào cửa hàng hoặc khi muốn xem giá sản phẩm.',
        whenToUseEn: 'When browsing a store or checking item prices.',
        explanation: 'Ngoài đời hỏi gọn "How much is this?" (1 món) hoặc "How much are these?" (nhiều món / đôi giày), không cần nói dài "What is the price of this?".',
        explanationEn: 'Use "How much is this?" for singular items and "How much are these?" for plural/pairs.',
        structure: "I'm just looking, thanks. | How much [is this / are these]?",
        changeablePart: 'Dùng "is this" cho 1 áo/túi và "are these" cho giày/quần nhiều cái.',
        changeablePartEn: 'Use "is this" (singular) or "are these" (plural/shoes).',
        alternativeWords: ['is this', 'are these', 'just looking'],
        applyPrompt: 'Bạn rất thích một đôi giày và muốn hỏi giá của nó.',
        applyPromptEn: 'Ask how much a pair of shoes costs.',
        applyTarget: 'How much are these?',
        examples: [
          { en: 'How much is this jacket?', vi: 'Chiếc áo khoác này giá bao nhiêu?' },
          { en: 'How much are these shoes?', vi: 'Đôi giày này bao nhiêu tiền vậy?' }
        ]
      },
      {
        pattern: 'Can I try this on? / Do you have a [smaller/bigger] size?',
        sentence: 'Can I try this on? Do you have a smaller size?',
        translation: 'Tôi thử cái này được không? Bạn có size nhỏ hơn không?',
        purposeVi: 'Xin phép mặc thử và hỏi đổi kích cỡ rộng/chật hơn.',
        purposeEn: 'Ask to try something on and request another size.',
        example: 'Do you have a bigger size in black?',
        situation: 'Bạn muốn mặc thử áo hoặc cảm thấy cỡ hiện tại hơi rộng/chật.',
        situationEn: 'You want to try an item on or need a different size.',
        whenToUse: 'Trước và trong lúc vào phòng thử đồ.',
        whenToUseEn: 'Before heading to the fitting room or after checking the fit.',
        explanation: 'Dùng chung khung câu "Can I..." rất dễ nhớ: "Can I try this on?". Nếu cần đổi size, hỏi "Do you have a smaller/bigger size?".',
        explanationEn: 'Reuse the versatile "Can I..." frame to try clothes on, then ask for a smaller or bigger size.',
        structure: 'Can I try [this / these] on? | Do you have a [smaller / bigger] size?',
        changeablePart: 'Đổi "smaller" (nhỏ hơn) thành "bigger" (lớn hơn) theo nhu cầu.',
        changeablePartEn: 'Switch between "smaller" and "bigger".',
        alternativeWords: ['try this on', 'a smaller size', 'a bigger size'],
        applyPrompt: 'Chiếc áo hơi rộng, bạn muốn hỏi nhân viên có cỡ nhỏ hơn không.',
        applyPromptEn: 'Ask if they have the item in a smaller size.',
        applyTarget: 'Do you have a smaller size?',
        examples: [
          { en: 'Can I try this on?', vi: 'Tôi mặc thử cái này được không?' },
          { en: 'Do you have a bigger size?', vi: 'Cửa hàng có size lớn hơn không?' }
        ]
      },
      {
        pattern: "I'll take it. Can I pay by card?",
        sentence: "I'll take it. Can I pay by card?",
        translation: 'Tôi lấy cái này nhé. Tôi thanh toán bằng thẻ được không?',
        purposeVi: 'Chốt mua sản phẩm và hỏi phương thức thanh toán thẻ.',
        purposeEn: 'Confirm your purchase and ask to pay with a card.',
        example: "They fit great! I'll take them. Can I pay by card?",
        situation: 'Sau khi thử đồ vừa vặn, bạn mang ra quầy thu ngân để thanh toán.',
        situationEn: 'The item fits well and you are ready to pay at the register.',
        whenToUse: 'Khi đã quyết định mua hàng.',
        whenToUseEn: 'When finalizing your purchase at the counter.',
        explanation: 'Câu "I\'ll take it." (hoặc "I\'ll take them.") báo cho nhân viên biết bạn chốt mua ngay, kèm "Can I pay by card?".',
        explanationEn: '"I\'ll take it." is the standard natural phrase to say you will buy an item.',
        structure: "I'll take [it / them]. Can I pay by card?",
        changeablePart: 'Dùng "it" cho 1 món và "them" cho nhiều món/đôi giày.',
        changeablePartEn: 'Use "it" for a single item and "them" for plural.',
        alternativeWords: ["I'll take it", 'pay by card', 'cash'],
        applyPrompt: 'Hãy báo với nhân viên bạn mua món này và hỏi thanh toán bằng thẻ.',
        applyPromptEn: 'Say you will buy it and ask if you can pay by card.',
        applyTarget: "I'll take it. Can I pay by card?",
        examples: [
          { en: "I'll take it. Can I pay by card?", vi: 'Tôi lấy cái này. Tôi trả thẻ được không?' },
          { en: "It's twenty dollars. Can I pay by cash?", vi: 'Hai mươi đô ạ. Tôi trả tiền mặt nhé?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'What is the price of this coat? I will buy it.',
        natural: "How much is this? — I'll take it.",
        noteVi: 'Ngoài đời hỏi giá bằng "How much is this / are these?" và chốt mua bằng "I\'ll take it.".',
        noteEn: 'Shoppers say "How much is this?" and "I\'ll take it" rather than "What is the price?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'choice_change',
        titleVi: 'Size bạn cần tạm hết màu cũ, còn màu khác',
        titleEn: 'Requested size only available in another color',
        aiOpeningLine: 'Let me check the back... Oh, we are out of that size in black, but we do have it in navy blue and beige. Would you like to try one of those?',
        expectedKeywords: ['navy', 'blue', 'beige', 'try', 'sure', 'please']
      }
    ],
    fallbackReplies: [
      "Of course! Take your time looking around, and let me know if you see anything you like.",
      'That one is twenty dollars! The fitting rooms are right behind you if you want to try it on.',
      'Let me grab a smaller size for you—how does this one fit?',
      "Yes, we accept credit cards and contactless pay! Here is your bag and receipt—thank you!"
    ],
    isCustom: false,
    isActive: true
  },

  // 8. TIME & MAKING PLANS (Docx #8)
  {
    title: 'Time & Making Plans',
    titleVi: 'Hỏi giờ hiện tại & hẹn gặp mặt bạn bè',
    slug: 'time-and-making-plans',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '⏰',
    imageUrl: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'Practice checking the time politely ("Excuse me, do you have the time?"), telling the clock clearly, and making coffee plans for tomorrow ("Are you free tomorrow?", "Let\'s meet at...", "See you then!").',
    contextDescriptionVi:
      'Thực hành hỏi giờ với người lạ, trả lời giờ chuẩn ("three o\'clock" / "three thirty"), rủ bạn đi uống cà phê ngày mai và chốt lịch hẹn thật tự nhiên.',
    aiRole: 'Friend (Maya)',
    userRole: 'Friend',
    objectives: [
      'Tell the difference between "Do you have the time?" (hỏi giờ) and "Do you have time?" (hỏi rảnh không)',
      'Say exact and half-past times clearly without misusing "o\'clock" (Nói giờ đúng và giờ có phút chuẩn xác)',
      'Invite someone, agree on a meetup time, and sign off with "See you then!" (Hẹn giờ gặp và chào tạm biệt tự nhiên)'
    ],
    openingMessage: "Hey! Excuse me, do you have the time? My phone just died!",
    sampleVocabularies: [
      {
        wordOrPhrase: 'do you have the time',
        partOfSpeech: 'Cụm câu hỏi (Question phrase)',
        phonetic: '/duː juː hæv ðə taɪm/',
        meaning: 'Bây giờ mấy giờ rồi? (khác với "Do you have time?" = Bạn có rảnh không?)',
        exampleSentence: 'Excuse me, do you have the time?',
        exampleTranslation: 'Xin phép cho hỏi bây giờ mấy giờ rồi ạ?'
      },
      {
        wordOrPhrase: "o'clock",
        partOfSpeech: 'Trạng từ (Adverb)',
        phonetic: '/əˈklɑːk/',
        meaning: 'Giờ đúng (chỉ dùng khi không có phút lẻ, ví dụ three o\'clock)',
        exampleSentence: "It's three o'clock right now.",
        exampleTranslation: 'Bây giờ đang là ba giờ đúng.'
      },
      {
        wordOrPhrase: 'free tomorrow',
        partOfSpeech: 'Cụm tính từ (Adjective phrase)',
        phonetic: '/friː təˈmɑːroʊ/',
        meaning: 'Rảnh rỗi vào ngày mai',
        exampleSentence: 'Are you free tomorrow evening for coffee?',
        exampleTranslation: 'Tối mai bạn có rảnh đi uống cà phê không?'
      },
      {
        wordOrPhrase: 'See you then',
        partOfSpeech: 'Cụm chào tạm biệt (Farewell)',
        phonetic: '/siː juː ðen/',
        meaning: 'Hẹn gặp lại lúc đó nhé!',
        exampleSentence: "Let's meet at eight! — Sounds good, see you then!",
        exampleTranslation: 'Mình gặp nhau lúc 8 giờ nhé! — Nghe ổn đấy, hẹn lúc đó gặp!'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'What time is it? / It is [hour] [minutes].',
        sentence: "It's three thirty.",
        translation: 'Bây giờ là ba giờ ba mươi.',
        purposeVi: 'Hỏi giờ lịch sự và nói giờ đúng hoặc giờ có phút chính xác.',
        purposeEn: 'Ask and tell exact or half-past times clearly.',
        example: "It's three o'clock. Wait—actually it's three thirty.",
        situation: 'Bạn của bạn bị sập nguồn điện thoại và hỏi bây giờ là mấy giờ.',
        situationEn: 'Maya asks what time it is right now.',
        whenToUse: 'Khi trả lời giờ cho người đối diện.',
        whenToUseEn: 'When telling someone the time.',
        explanation: 'Giờ tròn dùng "o\'clock" (three o\'clock), nhưng hễ có phút thì BỎ "o\'clock" đi (three thirty). Chú ý: "do you have the time?" là hỏi giờ, khác "Do you have time?".',
        explanationEn: 'Use "o\'clock" only for full hours; omit it whenever minutes are included (three thirty).',
        structure: "What time is it? / Excuse me, do you have the time? -> It's [giờ] (o'clock / [phút]).",
        changeablePart: 'Thay giờ: three o\'clock (3:00), three thirty (3:30), eight fifteen (8:15)...',
        changeablePartEn: 'Swap numbers: three o\'clock, three thirty, eight o\'clock...',
        alternativeWords: ["three o'clock", 'three thirty', 'eight'],
        applyPrompt: 'Hãy trả lời đồng hồ đang chỉ 3 giờ 30 chiều.',
        applyPromptEn: 'Tell Maya that it is 3:30 right now.',
        applyTarget: "It's three thirty.",
        examples: [
          { en: "It's three thirty.", vi: 'Bây giờ là ba giờ rưỡi.' },
          { en: "It's three o'clock.", vi: 'Bây giờ là ba giờ đúng.' }
        ]
      },
      {
        pattern: 'Are you free tomorrow?',
        sentence: 'Are you free tomorrow? Want to grab coffee?',
        translation: 'Ngày mai bạn có rảnh không? Đi uống cà phê nhé?',
        purposeVi: 'Kiểm tra lịch rảnh trước khi mời ai đó hẹn gặp.',
        purposeEn: 'Check someone\'s availability before proposing a plan.',
        example: 'Are you free tomorrow? — Yes, I am free after seven.',
        situation: 'Bạn muốn rủ Maya đi uống cà phê vào tối mai.',
        situationEn: 'You want to invite Maya for coffee tomorrow evening.',
        whenToUse: 'Khi bắt đầu lên kế hoạch gặp mặt bạn bè.',
        whenToUseEn: 'When initiating plans to meet someone.',
        explanation: 'Hỏi trước "Are you free tomorrow?" — nếu rảnh đáp "Yes, I\'m free", nếu bận đáp "Sorry, I\'m busy".',
        explanationEn: 'Check availability first: reply "Yes, I\'m free" or "Sorry, I\'m busy".',
        structure: 'Are you free + [tomorrow / tonight / this Saturday]?',
        changeablePart: 'Thay mốc thời gian (tomorrow, tomorrow night, this weekend...).',
        changeablePartEn: 'Change time frame (tomorrow, tonight, this weekend...).',
        alternativeWords: ['tomorrow', 'tonight', 'this weekend'],
        applyPrompt: 'Hãy hỏi xem Maya có rảnh ngày mai để đi cà phê lúc 8 giờ tối không.',
        applyPromptEn: 'Ask Maya if she is free tomorrow.',
        applyTarget: 'Are you free tomorrow?',
        examples: [
          { en: 'Are you free tomorrow?', vi: 'Ngày mai bạn có rảnh không?' },
          { en: "Yes, I'm free! How about coffee?", vi: 'Có, mình rảnh! Đi uống cà phê nhé?' }
        ]
      },
      {
        pattern: "Let's meet at [time]. See you then!",
        sentence: "Let's meet at eight! See you then!",
        translation: 'Hẹn gặp lúc 8 giờ nhé! Hẹn lúc đó nha!',
        purposeVi: 'Chốt giờ hẹn cụ thể và chào kết tự nhiên thay cho "Bye" đơn điệu.',
        purposeEn: 'Lock in a meeting time and close with a warm sign-off.',
        example: "Let's meet at seven. See you tomorrow!",
        situation: 'Cả hai đều rảnh vào tối mai và cần chốt giờ gặp nhau.',
        situationEn: 'You both confirmed you are free and need to set a time.',
        whenToUse: 'Khi xác nhận giờ hẹn và kết thúc cuộc trò chuyện.',
        whenToUseEn: 'When agreeing on a time and saying goodbye.',
        explanation: 'Dùng "Let\'s meet at + [giờ]" để chốt lịch, sau đó kết bằng "See you then!" hoặc "See you tomorrow!" thay vì chỉ nói "Bye".',
        explanationEn: 'Finish confirming plans with "See you then!" or "See you tomorrow!" instead of plain "Bye".',
        structure: "Let's meet at + [Giờ]. [See you then / See you tomorrow]!",
        changeablePart: 'Thay [Giờ] bằng seven, eight, seven thirty...',
        changeablePartEn: 'Swap [time] with seven, eight, seven thirty...',
        alternativeWords: ['seven', 'eight', 'See you then!', 'See you tomorrow!'],
        applyPrompt: 'Hãy chốt hẹn lúc 8 giờ tối mai và nói "Hẹn gặp lúc đó nhé!".',
        applyPromptEn: 'Suggest meeting at eight and end with "See you then!".',
        applyTarget: "Let's meet at eight. See you then!",
        examples: [
          { en: "Let's meet at eight. See you then!", vi: 'Mình gặp nhau lúc 8 giờ nhé. Hẹn lúc đó nha!' },
          { en: "Let's meet at seven. See you tomorrow!", vi: 'Gặp lúc 7 giờ nhé. Hẹn gặp ngày mai!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Do you have time? (nhưng định hỏi mấy giờ)',
        natural: 'Excuse me, do you have the time?',
        noteVi: 'Thêm chữ "the" sẽ khác hoàn toàn: "do you have the time?" = mấy giờ rồi, còn "do you have time?" = bạn có rảnh không. Và có phút lẻ thì bỏ "o\'clock" (3:30 = three thirty).',
        noteEn: '"Do you have THE time?" asks for the clock; "Do you have time?" asks if someone is free.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bạn kia bận lúc 7 giờ, đề nghị dời sang 8 giờ',
        titleEn: 'Schedule shift to 8 PM',
        aiOpeningLine: "Oh, I'm actually busy at seven tomorrow! Would eight o'clock work for you instead?",
        expectedKeywords: ['eight', 'free', 'sure', 'okay', 'see you', 'then']
      }
    ],
    fallbackReplies: [
      'Oh, three thirty already! Thanks! Hey, by the way, are you free tomorrow for coffee?',
      "Awesome, I'm free tomorrow evening too! What time works best for you?",
      "Let's meet at eight at Central Brew then!",
      'Sounds like a plan! See you tomorrow!'
    ],
    isCustom: false,
    isActive: true
  },

  // 9. COMPLIMENTS (Docx #9)
  {
    title: 'Giving & Receiving Compliments',
    titleVi: 'Khen ngợi tinh tế & đáp lời khen tự nhiên',
    slug: 'giving-and-receiving-compliments',
    category: 'Social & Hobbies',
    cefrLevel: 'A1',
    icon: '🌟',
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'A friend compliments your outfit or bag. Instead of denying it ("No, it\'s cheap"), accept warmly with thanks plus a short detail, and give sincere compliments back.',
    contextDescriptionVi:
      'Một người bạn nước ngoài khen chiếc áo hoặc túi xách của bạn. Thay vì khiêm tốn từ chối khiến họ bối rối, hãy đón nhận lời khen vui vẻ kèm 1 câu kể nhỏ và khen lại thật tự nhiên.',
    aiRole: 'Friendly Friend (Chloe)',
    userRole: 'Friend',
    objectives: [
      'Accept a compliment warmly with "Thank you!" or "Thanks, that\'s so nice of you!" (Nhận lời khen vui vẻ thay vì chối)',
      'Compliment someone\'s style or achievements naturally ("Nice shirt!", "You look great!", "Good job!") (Khen người khác tự nhiên)',
      'Extend the chat by adding one small story (e.g., "Thanks! I got it in Saigon!") (Kể thêm 1 chi tiết nhỏ kéo dài câu chuyện)'
    ],
    openingMessage: 'Oh hey! Wait a second—I love your bag! Where did you get it?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'nice of you',
        partOfSpeech: 'Cụm tính từ (Adjective phrase)',
        phonetic: '/naɪs ʌv juː/',
        meaning: 'Bạn thật dễ mến / tốt bụng khi nói vậy',
        exampleSentence: "Thanks, that's so nice of you!",
        exampleTranslation: 'Cảm ơn nhé, bạn thật tốt bụng khi nói vậy!'
      },
      {
        wordOrPhrase: 'look great',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/lʊk ɡreɪt/',
        meaning: 'Trông rất tuyệt / rạng rỡ',
        exampleSentence: 'You look great today!',
        exampleTranslation: 'Hôm nay trông bạn thật rạng rỡ!'
      },
      {
        wordOrPhrase: 'Good job',
        partOfSpeech: 'Thán từ khen ngợi (Phrase)',
        phonetic: '/ɡʊd dʒɑːb/',
        meaning: 'Làm tốt lắm!',
        exampleSentence: 'Good job on your presentation today!',
        exampleTranslation: 'Hôm nay bạn thuyết trình tốt lắm!'
      },
      {
        wordOrPhrase: 'Great idea',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ɡreɪt aɪˈdiːə/',
        meaning: 'Ý tưởng tuyệt vời đấy!',
        exampleSentence: "That's a great idea! Let's do it.",
        exampleTranslation: 'Ý tưởng tuyệt vời đó! Làm vậy đi.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "Thanks, that's so nice of you! I got it in [place].",
        sentence: "Thanks, that's so nice of you! I got it in Saigon.",
        translation: 'Cảm ơn nhé, bạn thật dễ thương! Mình mua nó ở Sài Gòn đó.',
        purposeVi: 'Đón nhận lời khen một cách ấm áp và thêm chi tiết để giữ mạch trò chuyện.',
        purposeEn: 'Accept a compliment warmly and share one quick detail.',
        example: "Thank you! That's so nice of you to say.",
        situation: 'Chloe vừa khen chiếc túi hoặc áo của bạn rất đẹp.',
        situationEn: 'Chloe just complimented your bag or shirt.',
        whenToUse: 'Khi được người nước ngoài khen về trang phục hoặc món đồ.',
        whenToUseEn: 'Whenever someone gives you a compliment.',
        explanation: 'Người nước ngoài không quen kiểu xua tay "No, it\'s cheap!" — họ mong bạn mỉm cười cảm ơn rồi kể thêm 1 ý nhỏ.',
        explanationEn: 'Accept compliments graciously with thanks instead of rejecting them, then add a short detail.',
        structure: "[Thank you! / Thanks, that's so nice of you!] (+ I got it in [Nơi mua].)",
        changeablePart: 'Có thể kể thêm nơi mua hoặc tặng lại họ 1 lời khen.',
        changeablePartEn: 'Mention where you got it or return a compliment.',
        alternativeWords: ["That's so nice of you", 'Thank you!', 'Saigon'],
        applyPrompt: 'Hãy cảm ơn Chloe vì lời khen và kể bạn mua chiếc túi ở Sài Gòn.',
        applyPromptEn: 'Thank Chloe warmly and mention you got it in Saigon.',
        applyTarget: "Thanks, that's so nice of you! I got it in Saigon.",
        examples: [
          { en: "Thanks, that's so nice of you! I got it in Saigon.", vi: 'Cảm ơn nhé, bạn dễ thương quá! Mình mua ở Sài Gòn đấy.' },
          { en: 'Thank you! I really love it too.', vi: 'Cảm ơn nhé! Mình cũng rất thích nó.' }
        ]
      },
      {
        pattern: 'Nice [item]! / I love your [item]!',
        sentence: 'I like your shoes! Nice jacket too!',
        translation: 'Mình thích đôi giày của bạn đấy! Áo khoác cũng đẹp nữa!',
        purposeVi: 'Khen trang phục hoặc phụ kiện của người khác thật tự nhiên, ngắn gọn.',
        purposeEn: 'Compliment someone\'s outfit or accessories briefly.',
        example: 'Nice shirt! You look great today!',
        situation: 'Bạn muốn khen lại chiếc áo sơ mi, đồng hồ hoặc phong cách hôm nay của bạn mình.',
        situationEn: 'You notice your friend is wearing a stylish shirt or watch.',
        whenToUse: 'Khi gặp bạn bè hoặc đồng nghiệp và muốn mở lời thân thiện.',
        whenToUseEn: 'To break the ice and make someone feel good.',
        explanation: 'Không cần câu dài kiểu "Your shirt is very beautiful"; chỉ cần "I like/love your + [món đồ]" hoặc "Nice + [món đồ]!".',
        explanationEn: '"Nice shirt!" or "I love your shoes!" sounds natural and modern.',
        structure: '[I like your / I love your / Nice] + [Món đồ]! | You look great!',
        changeablePart: 'Thay [Món đồ] bằng shirt, watch, shoes, bag...',
        changeablePartEn: 'Replace with shirt, watch, shoes, bag...',
        alternativeWords: ['shirt', 'shoes', 'watch', 'You look great!'],
        applyPrompt: 'Hãy khen chiếc áo hoặc đôi giày của Chloe hôm nay trông rất tuyệt.',
        applyPromptEn: 'Compliment Chloe on her shirt or overall look.',
        applyTarget: 'Nice shirt! You look great!',
        examples: [
          { en: 'Nice shirt! You look great!', vi: 'Áo đẹp quá! Trông bạn tuyệt lắm!' },
          { en: 'I love your watch!', vi: 'Mình thích chiếc đồng hồ của bạn lắm!' }
        ]
      },
      {
        pattern: 'Good job! / Well done! / Great idea!',
        sentence: 'Good job on your English project! Great idea!',
        translation: 'Bạn làm dự án tiếng Anh tốt lắm! Ý tưởng rất hay!',
        purposeVi: 'Khen thành tích, công việc hoặc sáng kiến của bạn bè/đồng nghiệp.',
        purposeEn: 'Praise someone\'s work, effort, or suggestion.',
        example: 'Well done! You worked really hard on that.',
        situation: 'Bạn của bạn vừa hoàn thành tốt bài thuyết trình hoặc đề xuất một ý tưởng hay.',
        situationEn: 'Your friend just shared good work or a smart idea.',
        whenToUse: 'Khi khích lệ hoặc chúc mừng sự cố gắng của ai đó.',
        whenToUseEn: 'When acknowledging good effort or a bright idea.',
        explanation: 'Dùng "Good job!" / "Well done!" cho kết quả công việc, và "Great idea!" cho một gợi ý hay.',
        explanationEn: 'Use "Good job!" / "Well done!" for achievements and "Great idea!" for suggestions.',
        structure: 'Good job! / Well done! / Great idea!',
        changeablePart: 'Kết hợp lời khen phù hợp với điều họ vừa chia sẻ.',
        changeablePartEn: 'Pick the expression matching effort or an idea.',
        alternativeWords: ['Good job!', 'Well done!', 'Great idea!'],
        applyPrompt: 'Hãy khen Chloe "Làm tốt lắm!" hoặc "Ý tưởng tuyệt vời!".',
        applyPromptEn: 'Praise Chloe with "Good job!" or "Great idea!".',
        applyTarget: 'Good job! That is a great idea!',
        examples: [
          { en: 'Good job!', vi: 'Làm tốt lắm!' },
          { en: 'Great idea!', vi: 'Ý tưởng tuyệt vời!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'No, no, it is very cheap and ugly!',
        natural: "Thank you! That's so nice of you!",
        noteVi: 'Khi người nước ngoài khen, đừng chối phắt đi vì họ sẽ bối rối — hãy nhận lời khen kèm cảm ơn rồi kể thêm 1 chi tiết nhỏ.',
        noteEn: 'Accept compliments with a warm thank-you instead of denying them.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bạn kia vừa hoàn thành bài thuyết trình và hỏi ý kiến bạn',
        titleEn: 'Praise effort & a new idea',
        aiOpeningLine: 'By the way, I finally finished our team presentation slides and added a short quiz game at the end—what do you think?',
        expectedKeywords: ['good', 'job', 'well', 'done', 'great', 'idea', 'nice']
      }
    ],
    fallbackReplies: [
      "Aww, you're so sweet! Thank you!",
      'Saigon has so many cool shops! By the way, nice shirt too—you look great today!',
      "And hey, good job on finishing your homework early—maybe we should grab lunch together?",
      "Great idea! Let's go right now!"
    ],
    isCustom: false,
    isActive: true
  },

  // 10. WEATHER TALK (Docx #10)
  {
    title: 'Weather Small Talk',
    titleVi: 'Mở đầu trò chuyện tự nhiên về thời tiết',
    slug: 'weather-small-talk',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '🌦️',
    imageUrl: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are waiting in an elevator or sheltering from sudden heavy rain beside a friendly local. Start a natural weather chat ("It\'s so hot today, huh?", "Nice weather, right?") instead of textbook questions.',
    contextDescriptionVi:
      'Bạn đang đứng cùng thang máy hoặc trú mưa cạnh một người nước ngoài. Hãy tập mở lời tự nhiên bằng nhận xét thời tiết ("It\'s so hot today, huh?", "I know, right?") rồi kể thêm về mùa mưa ở quê hương bạn.',
    aiRole: 'Fellow Commuter (Ben)',
    userRole: 'Commuter',
    objectives: [
      'Open small talk with a natural weather observation + "huh?" or "right?" (Mở lời bằng nhận xét thời tiết kèm "huh?" hoặc "right?")',
      'Agree casually using "I know, right?" or "Yeah, it\'s so hot!" (Đáp đồng tình tự nhiên bằng "I know, right?")',
      'Extend the small talk briefly about weather where you live (Kể thêm 1 câu ngắn về thời tiết nơi bạn sống)'
    ],
    openingMessage: "Whew, it's raining again! Looks like we're both stuck waiting for it to slow down.",
    sampleVocabularies: [
      {
        wordOrPhrase: 'so hot',
        partOfSpeech: 'Cụm tính từ (Adjective phrase)',
        phonetic: '/soʊ hɒt/',
        meaning: 'Nóng quá trời luôn',
        exampleSentence: "It's so hot today, huh?",
        exampleTranslation: 'Hôm nay trời nóng quá ha?'
      },
      {
        wordOrPhrase: 'raining again',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/ˈreɪnɪŋ əˈɡen/',
        meaning: 'Trời lại mưa nữa rồi',
        exampleSentence: "Oh no, it's raining again!",
        exampleTranslation: 'Ôi trời, lại mưa nữa rồi!'
      },
      {
        wordOrPhrase: 'I know, right?',
        partOfSpeech: 'Cụm đồng tình (Expression)',
        phonetic: '/aɪ noʊ raɪt/',
        meaning: 'Đúng rồi đó, công nhận luôn!',
        exampleSentence: "It's so humid! — I know, right?",
        exampleTranslation: 'Trời ẩm quá! — Đúng rồi đó, công nhận luôn!'
      },
      {
        wordOrPhrase: 'rainy season',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈreɪni ˈsiːzn/',
        meaning: 'Mùa mưa',
        exampleSentence: "It's rainy season in Saigon right now.",
        exampleTranslation: 'Ở Sài Gòn bây giờ đang vào mùa mưa đó.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "It's so [weather] today, huh? / Nice weather, right?",
        sentence: "It's so hot today, huh?",
        translation: 'Hôm nay trời nóng quá ha?',
        purposeVi: 'Mở chuyện phiếm với người lạ cực tự nhiên chỉ bằng 1 câu nhận xét.',
        purposeEn: 'Start effortless small talk with an observation instead of a quiz question.',
        example: 'Nice weather today, right?',
        situation: 'Bạn đứng chờ mưa ngớt hoặc đứng cùng thang máy với một người nước ngoài.',
        situationEn: 'You are sharing an awning during sudden rain or riding an elevator.',
        whenToUse: 'Khi muốn bắt chuyện xã giao tự nhiên mà không bị gượng gạo.',
        whenToUseEn: 'When breaking the silence naturally with someone nearby.',
        explanation: 'Thay vì hỏi sách vở "What is the weather like today?", ngoài đời người ta nhận xét thẳng và thêm "huh?" hoặc "right?" ở cuối câu.',
        explanationEn: 'Make a direct observation with "huh?" or "right?" instead of asking "What is the weather like today?".',
        structure: "[It's so + Tính từ / It's raining again / Nice weather], [huh? / right?]",
        changeablePart: 'Thay tính từ thời tiết: hot, cold, sunny, rainy, windy...',
        changeablePartEn: 'Swap weather words: hot, cold, nice, raining...',
        alternativeWords: ['hot', 'nice weather', 'raining', 'cold'],
        applyPrompt: 'Trời đang mưa rất to, hãy mở lời bắt chuyện với người đứng cạnh.',
        applyPromptEn: 'Start small talk about the heavy rain outside.',
        applyTarget: "It's raining so hard today, huh?",
        examples: [
          { en: "It's raining again, huh?", vi: 'Trời lại mưa nữa rồi ha?' },
          { en: 'Nice weather today, right?', vi: 'Hôm nay thời tiết đẹp ha?' }
        ]
      },
      {
        pattern: 'I know, right? / Yeah, it is so [weather]!',
        sentence: "I know, right? It's raining again!",
        translation: 'Công nhận luôn! Trời lại mưa nữa rồi!',
        purposeVi: 'Đồng tình thật nhanh và tự nhiên khi người khác nhận xét về thời tiết.',
        purposeEn: 'Agree enthusiastically during casual weather small talk.',
        example: "Yeah, it's so hot today!",
        situation: 'Người đứng cạnh vừa phàn nàn hoặc khen thời tiết hôm nay.',
        situationEn: 'Your neighbor just remarked on the rain or heat.',
        whenToUse: 'Ngay khi muốn hưởng ứng nhận xét của đối phương.',
        whenToUseEn: 'In reply to any casual weather comment.',
        explanation: '"I know, right?" là cụm phản hồi cực kỳ đời thường dùng để gật gù đồng ý.',
        explanationEn: '"I know, right?" is an everyday phrase showing instant agreement.',
        structure: "I know, right? / Yeah, it's so + [thời tiết]!",
        changeablePart: 'Có thể nối thêm 1 nhận xét ngắn phía sau.',
        changeablePartEn: 'Optionally add a quick follow-up comment.',
        alternativeWords: ['I know, right?', 'Yeah, totally!', "It's so hot!"],
        applyPrompt: 'Hãy đồng tình thật tự nhiên với lời nhận xét trời lại mưa của Ben.',
        applyPromptEn: 'Agree with Ben using "I know, right?".',
        applyTarget: 'I know, right?',
        examples: [
          { en: 'I know, right?', vi: 'Đúng rồi đó, công nhận luôn!' },
          { en: "Yeah, it's pouring right now!", vi: 'Ừ, đang mưa như trút nước luôn!' }
        ]
      },
      {
        pattern: "It's rainy season in [city].",
        sentence: "It's rainy season in Saigon right now, so it rains almost every afternoon.",
        translation: 'Ở Sài Gòn đang mùa mưa nên hầu như chiều nào cũng mưa.',
        purposeVi: 'Chia sẻ thêm một nét thời tiết nơi bạn sống để kéo dài câu chuyện.',
        purposeEn: 'Share a brief detail about weather back home to keep the chat going.',
        example: "In Saigon, it's very hot during the dry season.",
        situation: 'Cuộc trò chuyện về thời tiết đang vui và bạn muốn giới thiệu thời tiết quê mình.',
        situationEn: 'You want to keep the small talk going by mentioning your hometown.',
        whenToUse: 'Sau bước chào và nhận xét thời tiết ban đầu.',
        whenToUseEn: 'As a natural follow-up after agreeing on the current weather.',
        explanation: 'Kể 1 câu ngắn về mùa mưa/nắng ở quê hương giúp đối phương dễ hỏi tiếp về đất nước bạn.',
        explanationEn: 'Mentioning seasons back home naturally invites friendly follow-up questions.',
        structure: "It's [rainy / dry / cold] season in [Thành phố].",
        changeablePart: 'Thay [Thành phố] bằng Saigon, Hanoi hoặc quê hương của bạn.',
        changeablePartEn: 'Replace with your city or country.',
        alternativeWords: ['rainy season', 'Saigon', 'hot'],
        applyPrompt: 'Hãy kể rằng ở Sài Gòn đang là mùa mưa.',
        applyPromptEn: 'Mention that it is rainy season in Saigon.',
        applyTarget: "It's rainy season in Saigon.",
        examples: [
          { en: "It's rainy season in Saigon.", vi: 'Ở Sài Gòn đang là mùa mưa đó.' },
          { en: "It's usually very sunny where I live.", vi: 'Chỗ mình sống thường rất nhiều nắng.' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'What is the weather like today? Today the weather is hot.',
        natural: "It's so hot today, huh? — I know, right?",
        noteVi: 'Cả hai đều đang đứng cùng chỗ nên không cần hỏi "thời tiết hôm nay thế nào"; hãy nhận xét trực tiếp và thêm "huh?" hoặc "right?" ở cuối câu.',
        noteEn: 'Comment directly on shared weather with "huh?" or "right?" instead of asking "What is the weather like?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Trời đột ngột tạnh và có cầu vồng / nắng lên',
        titleEn: 'Sudden weather change',
        aiOpeningLine: 'Oh look—the sun just came out right after the rain! Nice weather all of a sudden, right?',
        expectedKeywords: ['know', 'right', 'nice', 'sun', 'great', 'yeah']
      }
    ],
    fallbackReplies: [
      'Oh really? Does it rain for long during the rainy season in Saigon?',
      'Haha, I know, right? Good thing I remembered to bring my umbrella today!',
      'At least the air feels much cooler now compared to yesterday.',
      'Looks like the rain is finally clearing up! Have a great day!'
    ],
    isCustom: false,
    isActive: true
  }
];
