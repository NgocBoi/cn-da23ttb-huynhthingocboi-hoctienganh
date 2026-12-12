// Auto-synced built-in scenarios fallback (32 scenarios)
export const DEFAULT_SCENARIOS = [
  {
    "_id": "default_scenario_1",
    "title": "Ordering Food & Drinks",
    "titleVi": "Gọi đồ uống & món ăn ngoài đời thật",
    "slug": "ordering-at-coffee-shop",
    "category": "Food & Dining",
    "cefrLevel": "A1",
    "icon": "☕",
    "imageUrl": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You step up to a café counter. Respond to \"What can I get for you?\", order food or coffee with \"Can I get...\" or \"I'll have...\", answer \"For here or to go?\", and pay smoothly.",
    "contextDescriptionVi": "Bạn đang đứng trước quầy gọi món tại quán cà phê/đồ ăn. Hãy gọi món tự nhiên với \"Can I get..., please?\" hoặc \"I'll have...\", trả lời dùng tại chỗ hay mang đi và chọn cách thanh toán.",
    "aiRole": "Barista & Cashier",
    "userRole": "Customer",
    "objectives": [
      "Order a drink or meal politely using \"Can I get..., please?\" or \"I'll have...\" (Gọi món tự nhiên với \"Can I get...\" hoặc \"I'll have...\")",
      "Answer whether your order is \"For here\" or \"To go\" and confirm if anything else is needed (Trả lời dùng tại chỗ hay mang đi)",
      "Complete payment smoothly using cash or credit card (Chọn hình thức thanh toán và nhận hóa đơn)"
    ],
    "openingMessage": "Hi! Welcome to Central Brew. What can I get for you today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "iced latte",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˌaɪst ˈlɑːteɪ/",
        "meaning": "Cà phê latte đá",
        "exampleSentence": "Can I get an iced latte, please?",
        "exampleTranslation": "Cho tôi một ly cà phê latte đá, làm ơn?"
      },
      {
        "wordOrPhrase": "for here",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/fɔːr hɪr/",
        "meaning": "Ăn / uống tại quán",
        "exampleSentence": "For here, please.",
        "exampleTranslation": "Tôi dùng tại quán nhé."
      },
      {
        "wordOrPhrase": "to go",
        "partOfSpeech": "Cụm trạng từ (Adverbial phrase)",
        "phonetic": "/tə ɡoʊ/",
        "meaning": "Mang đi / Mang về",
        "exampleSentence": "Can I get a milk tea to go, please?",
        "exampleTranslation": "Cho tôi một ly trà sữa mang đi nhé?"
      },
      {
        "wordOrPhrase": "oat milk",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/oʊt mɪlk/",
        "meaning": "Sữa yến mạch",
        "exampleSentence": "Can I have oat milk instead of whole milk?",
        "exampleTranslation": "Tôi có thể đổi sang sữa yến mạch được không?"
      },
      {
        "wordOrPhrase": "receipt",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/rɪˈsiːt/",
        "meaning": "Biên lai / Hóa đơn thanh toán",
        "exampleSentence": "Here is your receipt and your drink!",
        "exampleTranslation": "Đây là hóa đơn và đồ uống của bạn!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Can I get + [item], please? / I'll have + [item].",
        "sentence": "Can I get an iced latte, please?",
        "translation": "Cho tôi một ly cà phê latte đá nhé?",
        "purposeVi": "Gọi đồ ăn hoặc đồ uống ngắn gọn, tự nhiên như người bản xứ.",
        "purposeEn": "Order a drink or meal casually and politely.",
        "example": "I'll have the chicken rice and a green tea, please.",
        "situation": "Nhân viên quầy hỏi bạn \"What can I get for you?\" hoặc \"Are you ready to order?\".",
        "situationEn": "The cashier smiles and asks \"What can I get for you?\".",
        "whenToUse": "Khi gọi món tại quán cà phê, trà sữa hoặc quán ăn nhanh.",
        "whenToUseEn": "When placing an order at a cafe or counter-service restaurant.",
        "explanation": "Thay vì nói dài \"I would like to order...\", ngoài đời người ta nói \"Can I get + [món], please?\" hoặc \"I'll have + [món]\". Thêm \"please\" sẽ lịch sự hơn nhiều.",
        "explanationEn": "\"Can I get..., please?\" and \"I'll have...\" are the most common real-life ordering patterns.",
        "structure": "Can I get + [Món], please? | I'll have + [Món], please.",
        "changeablePart": "Thay [Món] bằng a coffee, an iced latte, a milk tea, the chicken rice...",
        "changeablePartEn": "Swap [Món] with an iced latte, a green tea, a milk tea...",
        "alternativeWords": [
          "an iced latte",
          "a green tea",
          "a milk tea",
          "the chicken rice"
        ],
        "applyPrompt": "Hãy gọi một ly trà sữa hoặc cà phê đá mang đi.",
        "applyPromptEn": "Order a milk tea or iced latte to go.",
        "applyTarget": "Can I get a milk tea to go, please?",
        "examples": [
          {
            "en": "Can I get a milk tea to go, please?",
            "vi": "Cho tôi một ly trà sữa mang đi nhé?"
          },
          {
            "en": "I'll have the chicken rice, please.",
            "vi": "Cho tôi phần cơm gà nhé."
          }
        ]
      },
      {
        "pattern": "For here, please. / To go, please.",
        "sentence": "To go, please.",
        "translation": "Cho tôi mang đi nhé.",
        "purposeVi": "Trả lời nhanh câu hỏi \"For here or to go?\" của nhân viên.",
        "purposeEn": "Answer whether your order is dine-in or takeaway.",
        "example": "For here, please.",
        "situation": "Nhân viên hỏi bạn muốn dùng tại quán hay mang đi.",
        "situationEn": "The staff asks \"For here or to go?\".",
        "whenToUse": "Khi được hỏi hình thức dùng bữa/uống nước tại quầy.",
        "whenToUseEn": "Right after the cashier asks \"For here or to go?\".",
        "explanation": "\"For here\" nghĩa là dùng ngay tại quán, còn \"To go\" là đóng gói mang đi.",
        "explanationEn": "Say \"For here\" to stay at the shop, or \"To go\" for takeaway.",
        "structure": "[For here / To go], please.",
        "changeablePart": "Chọn một trong hai đáp án phù hợp với bạn.",
        "changeablePartEn": "Choose either \"For here\" or \"To go\".",
        "alternativeWords": [
          "To go",
          "For here"
        ],
        "applyPrompt": "Bạn muốn mang ly nước đi chứ không ngồi lại quán.",
        "applyPromptEn": "Tell the barista you want your drink to go.",
        "applyTarget": "To go, please.",
        "examples": [
          {
            "en": "To go, please.",
            "vi": "Cho tôi mang đi nhé."
          },
          {
            "en": "For here, please.",
            "vi": "Tôi dùng tại quán ạ."
          }
        ]
      },
      {
        "pattern": "That's it, thanks. / Credit card, please.",
        "sentence": "That's it, thanks. Credit card, please.",
        "translation": "Chỉ vậy thôi, cảm ơn. Tôi trả bằng thẻ nhé.",
        "purposeVi": "Xác nhận không gọi thêm món (\"Anything else?\") và chọn cách thanh toán.",
        "purposeEn": "Confirm your order is complete and pick your payment method.",
        "example": "That's it, thanks. Cash, please.",
        "situation": "Nhân viên hỏi \"Anything else?\" và \"Cash or credit card?\".",
        "situationEn": "The cashier asks if you need anything else and how you will pay.",
        "whenToUse": "Ở bước chốt đơn và trả tiền tại quầy.",
        "whenToUseEn": "At checkout when finishing your order.",
        "explanation": "Khi không gọi thêm món, nói \"That's it, thanks.\" và trả lời \"Cash, please\" hoặc \"Credit card, please\".",
        "explanationEn": "\"That's it, thanks\" wraps up your order clearly before choosing cash or card.",
        "structure": "That's it, thanks. | [Cash / Credit card], please.",
        "changeablePart": "Chọn \"Cash, please.\" hoặc \"Credit card, please.\".",
        "changeablePartEn": "Choose \"Cash, please\" or \"Credit card, please\".",
        "alternativeWords": [
          "That's it, thanks",
          "Credit card, please",
          "Cash, please"
        ],
        "applyPrompt": "Nói rằng bạn không gọi thêm nữa và sẽ trả bằng thẻ.",
        "applyPromptEn": "Say that is all and you will pay by credit card.",
        "applyTarget": "That's it, thanks. Credit card, please.",
        "examples": [
          {
            "en": "That's it, thanks.",
            "vi": "Vậy thôi ạ, cảm ơn."
          },
          {
            "en": "Credit card, please.",
            "vi": "Tôi trả bằng thẻ tín dụng ạ."
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I would like to order one cup of coffee to bring home.",
        "natural": "Can I get a coffee to go, please?",
        "noteVi": "Ngoài đời gọi món bằng \"Can I get..., please?\" hoặc \"I'll have...\" và dùng \"to go\" thay cho \"bring home\".",
        "noteEn": "Order naturally with \"Can I get..., please?\" or \"I'll have...\", and say \"to go\" for takeaway."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "choice_change",
        "titleVi": "Món bạn chọn tạm hết, cần chọn món thay thế",
        "titleEn": "Item out of stock twist",
        "aiOpeningLine": "I'm so sorry! We just ran out of regular whole milk for the latte. Would you like oat milk instead, or maybe a green tea?",
        "expectedKeywords": [
          "oat",
          "tea",
          "yes",
          "sure",
          "okay",
          "please"
        ]
      }
    ],
    "fallbackReplies": [
      "Sure! Would you like that for here or to go?",
      "Got it! Anything else for you today?",
      "No problem! Will that be cash or credit card?",
      "All set! Here is your receipt—have a wonderful day!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_2",
    "title": "Greeting & Saying Hello",
    "titleVi": "Chào hỏi tự nhiên theo từng mức độ thân thiết",
    "slug": "greeting-and-small-talk",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "👋",
    "imageUrl": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You bump into a colleague and a friendly local in London. Respond naturally to casual greetings like \"What's up?\", \"How's it going?\", or \"You alright?\" and ask how they are doing.",
    "contextDescriptionVi": "Bạn tình cờ gặp một đồng nghiệp mới và một người bạn bản xứ. Hãy đáp lại tự nhiên các cách chào thực tế như \"What's up?\", \"How's it going?\" hay \"You alright?\" và hỏi thăm lại họ.",
    "aiRole": "Friendly Colleague (Alex)",
    "userRole": "Acquaintance / Colleague",
    "objectives": [
      "Greet someone appropriately according to how close you are (Chào hỏi tự nhiên theo mức độ thân thiết)",
      "Respond briefly and positively to casual greetings (Đáp lại ngắn gọn, tự nhiên các câu hỏi thăm mở đầu)",
      "Keep the greeting flowing by asking \"How about you?\" (Hỏi ngược lại để duy trì phép lịch sự hội thoại)"
    ],
    "openingMessage": "Hey! How's it going today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "What's up?",
        "partOfSpeech": "Cụm chào hỏi (Greeting)",
        "phonetic": "/wʌts ʌp/",
        "meaning": "Dạo này sao rồi? / Có gì mới không?",
        "exampleSentence": "Hey! What's up? I haven't seen you all week.",
        "exampleTranslation": "Này! Dạo này sao rồi? Cả tuần nay mới gặp bạn đó."
      },
      {
        "wordOrPhrase": "How's it going?",
        "partOfSpeech": "Cụm chào hỏi (Greeting)",
        "phonetic": "/haʊz ɪt ˈɡoʊɪŋ/",
        "meaning": "Mọi việc dạo này thế nào rồi?",
        "exampleSentence": "Hi Alex, how's it going with your new project?",
        "exampleTranslation": "Chào Alex, dự án mới của bạn dạo này sao rồi?"
      },
      {
        "wordOrPhrase": "Pretty good",
        "partOfSpeech": "Cụm tính từ (Adjective phrase)",
        "phonetic": "/ˈprɪti ɡʊd/",
        "meaning": "Khá tốt / Vẫn ổn lắm",
        "exampleSentence": "I'm pretty good, thanks for asking!",
        "exampleTranslation": "Mình khá ổn, cảm ơn bạn đã hỏi thăm!"
      },
      {
        "wordOrPhrase": "Doing great",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/ˈduːɪŋ ɡreɪt/",
        "meaning": "Đang rất ổn / Rất tuyệt",
        "exampleSentence": "I'm doing great! How about you?",
        "exampleTranslation": "Mình rất ổn! Còn bạn thì sao?"
      },
      {
        "wordOrPhrase": "You alright?",
        "partOfSpeech": "Câu chào kiểu Anh (UK Greeting)",
        "phonetic": "/juː ɔːlˈraɪt/",
        "meaning": "Chào bạn, dạo này ổn chứ? (người Anh hay dùng như câu chào)",
        "exampleSentence": "Morning! You alright? — Yeah, I'm good. You?",
        "exampleTranslation": "Chào buổi sáng! Ổn chứ? — Ừ, mình ổn. Bạn sao?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Hello, how are you?",
        "sentence": "Hello, how are you?",
        "translation": "Xin chào, bạn có khỏe không?",
        "purposeVi": "Chào hỏi cơ bản, lịch sự với người mới quen hoặc chưa thân.",
        "purposeEn": "Polite, standard greeting for strangers or new acquaintances.",
        "example": "Hello, how are you? I'm doing great, thank you.",
        "situation": "Bạn gặp một người đồng nghiệp mới ở hành lang công ty.",
        "situationEn": "You meet a new colleague in the office hallway.",
        "whenToUse": "Khi chào người mới gặp lần đầu hoặc trong ngữ cảnh trang trọng.",
        "whenToUseEn": "When greeting someone for the first time or in polite settings.",
        "explanation": "Đây là cách chào lịch sự và an toàn nhất khi chưa thân thiết.",
        "explanationEn": "A safe, polite greeting when you do not know someone well.",
        "structure": "Hello, how are you? / How is it going?",
        "changeablePart": "Đổi sang \"How's it going?\" khi muốn nghe tự nhiên, đời thường hơn.",
        "changeablePartEn": "Switch to \"How's it going?\" for a more relaxed tone.",
        "alternativeWords": [
          "Hello, how are you?",
          "How's it going?",
          "What's up?"
        ],
        "applyPrompt": "Hãy chào đồng nghiệp mới một cách tự nhiên và hỏi dạo này họ sao rồi.",
        "applyPromptEn": "Greet your colleague naturally and ask how things are going.",
        "applyTarget": "Hey, how's it going?",
        "examples": [
          {
            "en": "Hey, how's it going?",
            "vi": "Chào bạn, dạo này sao rồi?"
          },
          {
            "en": "Hello, how are you today?",
            "vi": "Xin chào, hôm nay bạn khỏe không?"
          }
        ]
      },
      {
        "pattern": "I'm good. How about you?",
        "sentence": "I'm good. How about you?",
        "translation": "Mình ổn. Còn bạn thì sao?",
        "purposeVi": "Đáp lại lời chào ngắn gọn và hỏi thăm ngược lại người đối diện.",
        "purposeEn": "Reply positively to a greeting and return the question.",
        "example": "I'm good. How about you?",
        "situation": "Bạn của bạn vừa hỏi \"How's it going?\" hoặc \"What's up?\".",
        "situationEn": "Someone just greeted you with \"How's it going?\".",
        "whenToUse": "Ngay sau khi nghe ai đó chào hỏi thăm.",
        "whenToUseEn": "Right after someone asks how you are.",
        "explanation": "Người bản xứ hỏi \"How are you?\" như lời mở đầu nhanh, chỉ cần đáp ngắn gọn rồi hỏi lại \"How about you?\".",
        "explanationEn": "Native speakers use greetings as conversation openers, so keep your answer brief and bounce it back.",
        "structure": "[I'm good / Pretty good / Doing great]. How about you?",
        "changeablePart": "Thay trạng thái bằng \"Pretty good\" hoặc \"Doing great\".",
        "changeablePartEn": "Swap with \"Pretty good\" or \"Doing great\".",
        "alternativeWords": [
          "I'm good",
          "Pretty good",
          "Doing great"
        ],
        "applyPrompt": "Bạn muốn trả lời là mình khá ổn và hỏi lại đối phương.",
        "applyPromptEn": "Say you are pretty good and ask how they are.",
        "applyTarget": "Pretty good! How about you?",
        "examples": [
          {
            "en": "Pretty good! How about you?",
            "vi": "Khá ổn! Còn bạn thì sao?"
          },
          {
            "en": "Doing great! How about you?",
            "vi": "Tuyệt vời! Bạn thì sao?"
          }
        ]
      },
      {
        "pattern": "Yeah, I'm good. You?",
        "sentence": "Yeah, I'm good. You?",
        "translation": "Ừ, mình ổn. Bạn sao?",
        "purposeVi": "Đáp lại thật tự nhiên, ngắn gọn khi gặp người quen hoặc câu chào kiểu Anh \"You alright?\".",
        "purposeEn": "Reply casually to friendly greetings like \"You alright?\".",
        "example": "Yeah, I'm good. You?",
        "situation": "Một người bạn ở Anh gặp bạn và nói nhanh \"Hey, you alright?\".",
        "situationEn": "A friend in the UK says \"Hey, you alright?\" as a casual hello.",
        "whenToUse": "Khi giao tiếp thân mật, đời thường với bạn bè hoặc đồng nghiệp quen.",
        "whenToUseEn": "In casual everyday chats with friends or regular coworkers.",
        "explanation": "Trong tiếng Anh-Anh, \"You alright?\" chỉ đơn thuần là lời chào như \"How are you?\", không phải hỏi bạn có gặp chuyện gì không.",
        "explanationEn": "In British English, \"You alright?\" is simply a casual hello, not a concern check.",
        "structure": "Yeah, [I'm good / good]. You?",
        "changeablePart": "Có thể rút gọn tối đa thành \"Yeah, good. You?\".",
        "changeablePartEn": "Can be shortened even further to \"Yeah, good. You?\".",
        "alternativeWords": [
          "Yeah, I'm good. You?",
          "Yeah, good. You?",
          "Not bad, you?"
        ],
        "applyPrompt": "Hãy đáp lại thật ngắn gọn và thân mật khi bạn bè hỏi \"You alright?\".",
        "applyPromptEn": "Give a short casual reply to \"You alright?\".",
        "applyTarget": "Yeah, I'm good. You?",
        "examples": [
          {
            "en": "Yeah, I'm good. You?",
            "vi": "Ừ, mình ổn. Bạn thì sao?"
          },
          {
            "en": "Yeah, good! Heading to work?",
            "vi": "Ừ, ổn lắm! Đang đi làm à?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I am fine, thank you. And you?",
        "natural": "I'm good! How about you?",
        "noteVi": "Người bản xứ hỏi \"What's up?\" hay \"How's it going?\" chỉ để mở đầu câu chuyện, không phải hỏi chi tiết cuộc sống — chỉ cần đáp ngắn rồi hỏi lại.",
        "noteEn": "Casual greetings like \"What's up?\" are conversation openers; reply briefly instead of giving a textbook recital."
      },
      {
        "textbook": "Are you having a problem? (khi nghe \"You alright?\")",
        "natural": "Yeah, I'm good. You?",
        "noteVi": "Ở Anh, \"You alright?\" chỉ là cách chào đời thường tương đương \"Dạo này sao rồi?\".",
        "noteEn": "In the UK, \"You alright?\" is just a friendly hello meaning \"How are you?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Gặp người bạn thân dùng câu chào kiểu Anh",
        "titleEn": "Unexpected casual UK greeting",
        "aiOpeningLine": "Oh hey! Almost didn't recognize you—you alright?",
        "expectedKeywords": [
          "good",
          "great",
          "yeah",
          "you",
          "fine"
        ]
      }
    ],
    "fallbackReplies": [
      "Doing great, thanks! Hey, what's up? Heading to get some coffee?",
      "Nice! Have you been busy at work lately?",
      "Got it! Well, it was great bumping into you. Catch up soon!",
      "Have a great rest of your day! See you around!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_3",
    "title": "Introduce Yourself Naturally",
    "titleVi": "Giới thiệu bản thân ngắn gọn, tự nhiên",
    "slug": "introduce-yourself",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "🪪",
    "imageUrl": "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You meet a friendly international traveler named Henry at a community meetup. Introduce your name, hometown, and occupation naturally, and ask about him too.",
    "contextDescriptionVi": "Bạn gặp một người bạn nước ngoài tên Henry tại buổi giao lưu. Hãy giới thiệu tên, quê quán, nghề nghiệp bằng mẫu câu ngắn gọn tự nhiên và hỏi thăm lại anh ấy.",
    "aiRole": "Friendly Meetup Participant (Henry)",
    "userRole": "New Acquaintance",
    "objectives": [
      "State your name and country naturally using \"I'm...\" (Giới thiệu tên và đất nước bằng \"I'm...\")",
      "Share your occupation concisely using \"I'm a/an...\" (Nói về nghề nghiệp của bạn)",
      "Ask the other person where they are from and what they do (Hỏi lại quê quán và nghề nghiệp của đối phương)"
    ],
    "openingMessage": "Hi there! I'm Henry. I'm from America. Can you introduce yourself?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "introduce",
        "partOfSpeech": "Động từ (Verb)",
        "phonetic": "/ˌɪntrəˈduːs/",
        "meaning": "Giới thiệu (bản thân hoặc ai đó)",
        "exampleSentence": "Let me introduce myself—I am Anna from Vietnam.",
        "exampleTranslation": "Để tôi tự giới thiệu—tôi là Anna đến từ Việt Nam."
      },
      {
        "wordOrPhrase": "from Vietnam",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/frʌm ˌvjɛtˈnɑːm/",
        "meaning": "Đến từ Việt Nam",
        "exampleSentence": "I'm from Vietnam, and I live in Ho Chi Minh City.",
        "exampleTranslation": "Tôi đến từ Việt Nam và đang sống tại Thành phố Hồ Chí Minh."
      },
      {
        "wordOrPhrase": "what do you do",
        "partOfSpeech": "Câu hỏi (Question phrase)",
        "phonetic": "/wʌt duː juː duː/",
        "meaning": "Bạn làm nghề gì? (tự nhiên hơn \"What is your job?\")",
        "exampleSentence": "Nice to meet you! What do you do?",
        "exampleTranslation": "Rất vui được gặp bạn! Bạn làm nghề gì vậy?"
      },
      {
        "wordOrPhrase": "designer",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/dɪˈzaɪnər/",
        "meaning": "Nhà thiết kế",
        "exampleSentence": "I'm a graphic designer at a creative agency.",
        "exampleTranslation": "Tôi là nhà thiết kế đồ họa tại một công ty sáng tạo."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'm [name]. I'm from [country].",
        "sentence": "Hi, I'm Anna. I'm from Vietnam.",
        "translation": "Chào bạn, mình là Anna. Mình đến từ Việt Nam.",
        "purposeVi": "Giới thiệu tên và nơi bạn đến một cách tự nhiên, gọn nhẹ.",
        "purposeEn": "State your name and home country naturally.",
        "example": "Hi, I'm Anna. I'm from Vietnam.",
        "situation": "Bạn bắt đầu làm quen với Henry — người vừa giới thiệu tên và quốc tịch.",
        "situationEn": "Henry just told you his name and country, and now it is your turn.",
        "whenToUse": "Khi lần đầu tự giới thiệu với người nước ngoài.",
        "whenToUseEn": "When introducing yourself to someone new.",
        "explanation": "Thay vì nói dài dòng \"My name is...\", ngoài đời người bản xứ thường rút gọn là \"I'm + [tên]\".",
        "explanationEn": "In real conversations, \"I'm + [name]\" sounds warmer and more natural than \"My name is...\".",
        "structure": "Hi, I'm [Tên]. I'm from [Quốc gia / Thành phố].",
        "changeablePart": "Thay [Tên] và [Quốc gia] bằng thông tin của chính bạn.",
        "changeablePartEn": "Replace [name] and [country] with your own details.",
        "alternativeWords": [
          "Vietnam",
          "Hanoi",
          "Saigon"
        ],
        "applyPrompt": "Hãy tự giới thiệu tên của bạn và bạn đến từ Việt Nam.",
        "applyPromptEn": "Introduce your name and say you are from Vietnam.",
        "applyTarget": "Hi, I'm Minh. I'm from Vietnam.",
        "examples": [
          {
            "en": "Hi, I'm Minh. I'm from Vietnam.",
            "vi": "Chào bạn, mình là Minh. Mình đến từ Việt Nam."
          },
          {
            "en": "I'm Linh, from Da Nang.",
            "vi": "Mình là Linh, đến từ Đà Nẵng."
          }
        ]
      },
      {
        "pattern": "I'm a/an [job].",
        "sentence": "I'm a teacher.",
        "translation": "Tôi là giáo viên.",
        "purposeVi": "Nói ngắn gọn về nghề nghiệp của bạn.",
        "purposeEn": "State your occupation concisely.",
        "example": "I'm an engineer.",
        "situation": "Đối phương hỏi bạn đang làm công việc gì.",
        "situationEn": "Your partner asks about your job.",
        "whenToUse": "Khi trả lời câu hỏi \"What do you do?\".",
        "whenToUseEn": "When answering \"What do you do?\".",
        "explanation": "Dùng \"a\" trước phụ âm (a teacher) và \"an\" trước nguyên âm u, e, o, a, i (an engineer).",
        "explanationEn": "Use \"a\" before consonant sounds and \"an\" before vowel sounds.",
        "structure": "I'm [a / an] + [Nghề nghiệp].",
        "changeablePart": "Thay [Nghề nghiệp] bằng student, teacher, engineer, designer...",
        "changeablePartEn": "Replace with student, teacher, engineer, designer...",
        "alternativeWords": [
          "a student",
          "a teacher",
          "an engineer",
          "a developer"
        ],
        "applyPrompt": "Hãy nói nghề nghiệp của bạn (ví dụ sinh viên hoặc kỹ sư).",
        "applyPromptEn": "Say your occupation using \"I'm a/an...\".",
        "applyTarget": "I'm a student.",
        "examples": [
          {
            "en": "I'm a student.",
            "vi": "Mình là sinh viên."
          },
          {
            "en": "I'm an engineer.",
            "vi": "Mình là kỹ sư."
          }
        ]
      },
      {
        "pattern": "Where are you from? / What do you do?",
        "sentence": "Where are you from? What do you do?",
        "translation": "Bạn đến từ đâu? Bạn làm nghề gì vậy?",
        "purposeVi": "Hỏi thông tin cơ bản về đối phương một cách tự nhiên.",
        "purposeEn": "Ask someone about their hometown and job naturally.",
        "example": "Where are you from, and what do you do?",
        "situation": "Sau khi bạn đã giới thiệu xong và muốn tìm hiểu thêm về người đối diện.",
        "situationEn": "After introducing yourself, you want to learn about your partner.",
        "whenToUse": "Khi muốn duy trì cuộc trò chuyện làm quen hai chiều.",
        "whenToUseEn": "To keep a first-time conversation flowing both ways.",
        "explanation": "Trong giao tiếp thật, \"What do you do?\" tự nhiên hơn nhiều so với \"What is your job?\".",
        "explanationEn": "\"What do you do?\" sounds much more conversational than \"What's your job?\".",
        "structure": "What do you do? / Where are you from?",
        "changeablePart": "Có thể hỏi thêm tuổi bằng \"How old are you?\" nếu phù hợp ngữ cảnh thân mật.",
        "changeablePartEn": "Keep tone friendly when asking follow-up personal questions.",
        "alternativeWords": [
          "Where are you from?",
          "What do you do?",
          "What's your name?"
        ],
        "applyPrompt": "Hãy hỏi xem Henry làm nghề gì.",
        "applyPromptEn": "Ask Henry what he does for a living.",
        "applyTarget": "What do you do?",
        "examples": [
          {
            "en": "What do you do?",
            "vi": "Bạn làm nghề gì vậy?"
          },
          {
            "en": "Where are you from?",
            "vi": "Bạn đến từ đâu thế?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "My name is Anna. What is your job?",
        "natural": "I'm Anna. What do you do?",
        "noteVi": "Dùng \"I'm + tên\" và \"What do you do?\" nghe tự nhiên, thân thiện hơn nhiều so với hỏi thẳng \"What is your job?\".",
        "noteEn": "\"I'm [name]\" and \"What do you do?\" feel warm and natural rather than robotic."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Giới thiệu thêm một chi tiết về công việc hoặc nơi ở",
        "titleEn": "Add a quick follow-up detail",
        "aiOpeningLine": "Oh nice! Vietnam is on my travel list. Which city are you from, and what do you do there?",
        "expectedKeywords": [
          "from",
          "city",
          "work",
          "study",
          "student",
          "teacher",
          "engineer"
        ]
      }
    ],
    "fallbackReplies": [
      "Nice to meet you! Vietnam sounds amazing. How long have you been learning English?",
      "That's really cool! I work as a software designer in Seattle.",
      "And where are you living right now—still in Vietnam?",
      "So nice meeting you! Hope we get to chat again soon."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_4",
    "title": "Talking About Hobbies",
    "titleVi": "Trò chuyện về sở thích lúc rảnh rỗi",
    "slug": "talking-about-hobbies",
    "category": "Social & Hobbies",
    "cefrLevel": "A1",
    "icon": "🎨",
    "imageUrl": "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are chatting with a new international friend over lunch. Respond to \"Nice to meet you\", talk about what you like and dislike doing for fun with one extra detail, and ask back.",
    "contextDescriptionVi": "Bạn đang trò chuyện cùng một người bạn nước ngoài mới quen. Hãy đáp lại \"Nice to meet you\", chia sẻ điều bạn thích và không thích làm lúc rảnh kèm thêm 1 chi tiết nhỏ.",
    "aiRole": "New Friend (Henry)",
    "userRole": "Friend",
    "objectives": [
      "Respond naturally to \"Nice to meet you\" (Đáp lại \"Nice to meet you\" bằng \"You too!\" hoặc \"Nice to meet you, too\")",
      "Describe things you like, love, and dislike doing for fun (Nói về điều bạn thích, rất thích và không thích)",
      "Add one small extra detail and ask \"How about you?\" (Thêm 1 chi tiết nhỏ và hỏi lại đối phương)"
    ],
    "openingMessage": "Nice to meet you! What do you usually do for fun in your free time?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "for fun",
        "partOfSpeech": "Cụm trạng từ (Adverbial phrase)",
        "phonetic": "/fɔːr fʌn/",
        "meaning": "Để giải trí / Lúc rảnh rỗi",
        "exampleSentence": "What do you like doing for fun on weekends?",
        "exampleTranslation": "Cuối tuần bạn hay làm gì để giải trí vậy?"
      },
      {
        "wordOrPhrase": "cooking",
        "partOfSpeech": "Danh động từ (Gerund)",
        "phonetic": "/ˈkʊkɪŋ/",
        "meaning": "Việc nấu ăn",
        "exampleSentence": "I like cooking, mostly Vietnamese food.",
        "exampleTranslation": "Mình thích nấu ăn, chủ yếu là các món Việt Nam."
      },
      {
        "wordOrPhrase": "reading",
        "partOfSpeech": "Danh động từ (Gerund)",
        "phonetic": "/ˈriːdɪŋ/",
        "meaning": "Việc đọc sách",
        "exampleSentence": "I like reading mystery novels before bed.",
        "exampleTranslation": "Mình thích đọc tiểu thuyết trinh thám trước khi ngủ."
      },
      {
        "wordOrPhrase": "traveling",
        "partOfSpeech": "Danh động từ (Gerund)",
        "phonetic": "/ˈtrævəlɪŋ/",
        "meaning": "Việc đi du lịch",
        "exampleSentence": "I love traveling to coastal cities with friends.",
        "exampleTranslation": "Mình rất thích đi du lịch đến các thành phố biển cùng bạn bè."
      },
      {
        "wordOrPhrase": "running",
        "partOfSpeech": "Danh động từ (Gerund)",
        "phonetic": "/ˈrʌnɪŋ/",
        "meaning": "Việc chạy bộ",
        "exampleSentence": "I don't like running when it's too hot outside.",
        "exampleTranslation": "Mình không thích chạy bộ khi ngoài trời quá nóng."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "What do you do for fun?",
        "sentence": "What do you do for fun?",
        "translation": "Lúc rảnh bạn hay làm gì để giải trí?",
        "purposeVi": "Hỏi về sở thích một cách tự nhiên như người bản xứ.",
        "purposeEn": "Ask about hobbies naturally in spoken English.",
        "example": "What do you do for fun on the weekend?",
        "situation": "Bạn muốn hỏi xem người bạn mới quen hay làm gì khi rảnh rỗi.",
        "situationEn": "You want to ask your new friend what they enjoy in their free time.",
        "whenToUse": "Khi trò chuyện làm quen về sở thích cá nhân.",
        "whenToUseEn": "When chatting casually about hobbies and interests.",
        "explanation": "Ở trường thường học \"What are your hobbies?\", nhưng ngoài đời \"What do you do for fun?\" phổ biến và tự nhiên hơn.",
        "explanationEn": "\"What do you do for fun?\" sounds much more natural than \"What are your hobbies?\".",
        "structure": "What do you do for fun? / Nice to meet you, too!",
        "changeablePart": "Có thể trả lời nhanh \"You too!\" khi ai đó nói \"Nice to meet you\".",
        "changeablePartEn": "Use \"You too!\" as a quick friendly reply to \"Nice to meet you\".",
        "alternativeWords": [
          "for fun",
          "on weekends",
          "in your free time"
        ],
        "applyPrompt": "Hãy hỏi bạn mình lúc rảnh hay làm gì để giải trí.",
        "applyPromptEn": "Ask your friend what they do for fun.",
        "applyTarget": "What do you do for fun?",
        "examples": [
          {
            "en": "What do you do for fun?",
            "vi": "Lúc rảnh bạn hay làm gì vậy?"
          },
          {
            "en": "Nice to meet you, too! What do you do for fun?",
            "vi": "Mình cũng rất vui được gặp bạn! Lúc rảnh bạn hay làm gì?"
          }
        ]
      },
      {
        "pattern": "I like + [V-ing]. (+ extra detail)",
        "sentence": "I like cooking, mostly Vietnamese food.",
        "translation": "Mình thích nấu ăn, chủ yếu là món Việt.",
        "purposeVi": "Diễn đạt sở thích kèm thêm 1 chi tiết nhỏ để câu trả lời sinh động.",
        "purposeEn": "Express a hobby with one extra detail to sound engaging.",
        "example": "I love music and traveling.",
        "situation": "Đối phương vừa hỏi bạn thích làm gì khi rảnh.",
        "situationEn": "Your friend asked what you do in your spare time.",
        "whenToUse": "Khi kể về sở thích và muốn mở rộng nhẹ câu chuyện.",
        "whenToUseEn": "When sharing hobbies and adding flavor to keep the chat going.",
        "explanation": "Dùng \"like\" cho thích vừa, \"love\" cho rất thích, và thêm 1 ý nhỏ phía sau như \"mostly Vietnamese food\".",
        "explanationEn": "Use \"like\" or \"love\" + V-ing/noun, and tack on a quick detail so your answer feels conversational.",
        "structure": "I [like / love] + [V-ing / Danh từ]. + [Chi tiết thêm]",
        "changeablePart": "Thay bằng \"reading\", \"cooking\", \"music\", \"traveling\"...",
        "changeablePartEn": "Swap with \"reading\", \"cooking\", \"music\", \"traveling\"...",
        "alternativeWords": [
          "cooking",
          "reading",
          "listening to music",
          "traveling"
        ],
        "applyPrompt": "Hãy nói bạn rất thích nghe nhạc hoặc nấu món Việt.",
        "applyPromptEn": "Say you love music or cooking Vietnamese food.",
        "applyTarget": "I like cooking, mostly Vietnamese food.",
        "examples": [
          {
            "en": "I like cooking, mostly Vietnamese food.",
            "vi": "Mình thích nấu ăn, chủ yếu là món Việt."
          },
          {
            "en": "I love traveling and trying new food.",
            "vi": "Mình rất thích đi du lịch và thử đồ ăn mới."
          }
        ]
      },
      {
        "pattern": "I don't like + [V-ing]. How about you?",
        "sentence": "I don't like running. How about you?",
        "translation": "Mình không thích chạy bộ. Còn bạn thì sao?",
        "purposeVi": "Nói điều không thích và chuyển lượt hỏi lại cho đối phương.",
        "purposeEn": "Share something you dislike and pass the turn back.",
        "example": "I don't like waking up early. How about you?",
        "situation": "Bạn muốn chia sẻ một hoạt động mình không thích làm và hỏi lại Henry.",
        "situationEn": "You want to mention a dislike and ask Henry about his hobbies.",
        "whenToUse": "Khi chia sẻ sở thích thật lòng và giữ cuộc trò chuyện hai chiều.",
        "whenToUseEn": "When sharing personal preferences in a two-way chat.",
        "explanation": "Sau động từ \"like / don't like\", hoạt động thường để dạng V-ing và kết bằng \"How about you?\".",
        "explanationEn": "Follow \"don't like\" with an -ing verb and finish with \"How about you?\".",
        "structure": "I don't like + [V-ing]. How about you?",
        "changeablePart": "Thay [V-ing] bằng hoạt động bạn không thích (running, swimming, cleaning...).",
        "changeablePartEn": "Replace [V-ing] with any activity you dislike.",
        "alternativeWords": [
          "running",
          "swimming",
          "waking up early"
        ],
        "applyPrompt": "Hãy nói bạn không thích chạy bộ và hỏi lại bạn mình.",
        "applyPromptEn": "Say you do not like running and ask \"How about you?\".",
        "applyTarget": "I don't like running. How about you?",
        "examples": [
          {
            "en": "I don't like running. How about you?",
            "vi": "Mình không thích chạy bộ. Còn bạn thì sao?"
          },
          {
            "en": "I don't like staying indoors all day.",
            "vi": "Mình không thích ở trong nhà cả ngày."
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "What are your hobbies? My hobby is reading book.",
        "natural": "What do you do for fun? I like reading, mostly novels.",
        "noteVi": "Nói \"What do you do for fun?\" rồi trả lời \"I like + V-ing\" kèm 1 chi tiết nhỏ nghe tự nhiên hơn nhiều so với \"My hobby is...\".",
        "noteEn": "Ask \"What do you do for fun?\" and add one specific detail instead of saying \"My hobby is...\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bạn mới rủ tham gia hoạt động cuối tuần",
        "titleEn": "Weekend activity invitation",
        "aiOpeningLine": "Oh, I love that too! Actually, some friends and I are playing badminton this Saturday—do you like playing sports, or do you prefer something else?",
        "expectedKeywords": [
          "like",
          "love",
          "prefer",
          "sports",
          "saturday",
          "rather"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh nice! What kind of food or genre do you enjoy most?",
      "Haha, I totally get you! I'm not a big fan of waking up early either.",
      "As for me, I love hiking and taking photos on weekends. Have you ever tried hiking?",
      "Sounds like we have a lot in common! Let's hang out sometime!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_5",
    "title": "Thank You & Sorry Naturally",
    "titleVi": "Cảm ơn, xin lỗi và đáp lại lịch sự ngoài đời",
    "slug": "thank-you-and-sorry",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "🙏",
    "imageUrl": "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are walking through a busy café. You politely say \"Excuse me\" to pass by, apologize naturally when you bump someone, thank them when they help pick up your bag, and respond warmly.",
    "contextDescriptionVi": "Bạn đang đi qua một quán cà phê đông người. Hãy tập dùng \"Excuse me\" để xin phép đi qua, xin lỗi khi lỡ va chạm, cảm ơn thật tự nhiên khi được giúp và đáp lại lời cảm ơn/xin lỗi.",
    "aiRole": "Friendly Stranger (Sam)",
    "userRole": "Passerby",
    "objectives": [
      "Use \"Excuse me\" politely to pass through a crowd or get attention (Dùng \"Excuse me\" để xin phép đi qua hoặc gây chú ý)",
      "Say thank you warmly and reply naturally with \"No problem\" or \"Anytime\" (Cảm ơn và đáp lại tự nhiên)",
      "Apologize appropriately (\"Sorry!\" / \"I'm so sorry!\") and reassure others with \"No worries!\" (Xin lỗi đúng mức độ và trấn an người khác)"
    ],
    "openingMessage": "Whoa, almost bumped into you! Oops, I dropped my coffee cup—wait, let me grab your notebook for you. Here you go!",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "Excuse me",
        "partOfSpeech": "Cụm lịch sự (Polite phrase)",
        "phonetic": "/ɪkˈskjuːz miː/",
        "meaning": "Xin lỗi / Xin phép (khi đi qua chỗ đông hoặc muốn hỏi ai đó)",
        "exampleSentence": "Excuse me, could I get through here?",
        "exampleTranslation": "Xin phép cho mình đi qua chỗ này một chút nhé?"
      },
      {
        "wordOrPhrase": "Thanks a lot",
        "partOfSpeech": "Cụm cảm ơn (Expression)",
        "phonetic": "/θæŋks ə lɒt/",
        "meaning": "Cảm ơn rất nhiều",
        "exampleSentence": "Thanks a lot for picking up my bag!",
        "exampleTranslation": "Cảm ơn bạn nhiều lắm vì đã nhặt giúp mình cái túi!"
      },
      {
        "wordOrPhrase": "No problem",
        "partOfSpeech": "Cụm đáp lời (Response)",
        "phonetic": "/noʊ ˈprɑːbləm/",
        "meaning": "Không có gì đâu (tự nhiên hơn \"You're welcome\")",
        "exampleSentence": "Thanks a lot! — No problem, anytime.",
        "exampleTranslation": "Cảm ơn nhiều nhé! — Không có gì đâu, lúc nào cũng sẵn lòng."
      },
      {
        "wordOrPhrase": "No worries",
        "partOfSpeech": "Cụm trấn an (Response)",
        "phonetic": "/noʊ ˈwɜːriz/",
        "meaning": "Không sao đâu / Đừng bận tâm nhé",
        "exampleSentence": "I'm so sorry I stepped on your shoe! — No worries, it's okay.",
        "exampleTranslation": "Xin lỗi bạn nhiều vì lỡ giẫm vào giày! — Không sao đâu, ổn mà."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Thanks a lot! / Thank you so much!",
        "sentence": "Thanks a lot for your help!",
        "translation": "Cảm ơn bạn rất nhiều vì đã giúp đỡ!",
        "purposeVi": "Bày tỏ lòng cảm ơn chân thành, thân thiện hơn \"Thank you\" đơn thuần.",
        "purposeEn": "Express warm gratitude beyond a plain \"Thank you\".",
        "example": "Thank you so much! That really helped.",
        "situation": "Người bên cạnh vừa nhặt giúp bạn cuốn sổ bị rơi.",
        "situationEn": "A stranger nearby just picked up your dropped notebook.",
        "whenToUse": "Khi ai đó giúp bạn một việc hoặc nhường đường cho bạn.",
        "whenToUseEn": "Whenever someone helps you out or holds the door.",
        "explanation": "Dùng \"Thanks a lot!\" hoặc \"Thank you so much!\" để thể hiện sự cảm kích tự nhiên.",
        "explanationEn": "Use \"Thanks a lot!\" or \"Thank you so much!\" for genuine warmth.",
        "structure": "[Thanks a lot / Thank you so much] (for + ...)!",
        "changeablePart": "Có thể thêm \"for picking that up\" hoặc nói ngắn gọn \"Thanks a lot!\".",
        "changeablePartEn": "Optionally add why you are thanking them, or keep it short.",
        "alternativeWords": [
          "Thanks a lot!",
          "Thank you so much!",
          "Excuse me"
        ],
        "applyPrompt": "Hãy cảm ơn người vừa nhặt giúp bạn cuốn sổ.",
        "applyPromptEn": "Thank the person who just handed back your notebook.",
        "applyTarget": "Thanks a lot!",
        "examples": [
          {
            "en": "Thanks a lot!",
            "vi": "Cảm ơn nhiều nhé!"
          },
          {
            "en": "Thank you so much for picking that up!",
            "vi": "Cảm ơn bạn rất nhiều vì đã nhặt giúp!"
          }
        ]
      },
      {
        "pattern": "No problem. / Anytime.",
        "sentence": "No problem! Anytime.",
        "translation": "Không có gì đâu! Lúc nào cũng sẵn lòng.",
        "purposeVi": "Đáp lại lời cảm ơn một cách thoải mái, hiện đại.",
        "purposeEn": "Respond casually and warmly to a thank-you.",
        "example": "Sure, no problem at all!",
        "situation": "Người đối diện vừa cảm ơn bạn vì đã giữ cửa hoặc chỉ chỗ.",
        "situationEn": "Someone just thanked you for helping them.",
        "whenToUse": "Khi muốn đáp lại lời cảm ơn tự nhiên ngoài đời.",
        "whenToUseEn": "As an everyday alternative to \"You are welcome\".",
        "explanation": "Ngoài đời, người bản xứ thường dùng \"No problem\", \"Sure!\" hoặc \"Anytime\" thay cho \"You're welcome\".",
        "explanationEn": "\"No problem\", \"Sure!\", and \"Anytime\" feel relaxed and modern.",
        "structure": "No problem. / Sure! / Anytime.",
        "changeablePart": "Chọn 1 trong 3 cụm tùy mức độ thân thiện.",
        "changeablePartEn": "Pick any of the three friendly responses.",
        "alternativeWords": [
          "No problem!",
          "Sure!",
          "Anytime!"
        ],
        "applyPrompt": "Khi ai đó cảm ơn bạn, hãy đáp lại tự nhiên không rập khuôn.",
        "applyPromptEn": "Reply naturally when someone says thank you.",
        "applyTarget": "No problem! Anytime.",
        "examples": [
          {
            "en": "No problem!",
            "vi": "Không có gì đâu!"
          },
          {
            "en": "Sure, anytime!",
            "vi": "Chắc chắn rồi, có gì đâu!"
          }
        ]
      },
      {
        "pattern": "I'm so sorry! / No worries!",
        "sentence": "I'm so sorry! Did I spill your coffee?",
        "translation": "Mình xin lỗi nhiều nha! Mình có làm đổ cà phê của bạn không?",
        "purposeVi": "Xin lỗi chân thành hoặc trấn an lại ai đó khi xảy ra va chạm nhỏ.",
        "purposeEn": "Apologize sincerely or reassure someone after a minor mishap.",
        "example": "No worries! Don't worry about it.",
        "situation": "Hai người vô tình đụng nhẹ nhau ở lối đi đông người.",
        "situationEn": "Two people accidentally bump into each other in a busy spot.",
        "whenToUse": "Khi bạn vô ý làm phiền ai đó, hoặc muốn bảo họ đừng ngại.",
        "whenToUseEn": "When apologizing for a mistake or reassuring someone.",
        "explanation": "Nhẹ dùng \"Sorry!\", lỗi lớn hơn dùng \"I'm so sorry!\", còn muốn hỏi đường qua chỗ đông dùng \"Excuse me\". Đáp lại thì nói \"No worries!\".",
        "explanationEn": "Say \"Sorry!\" for small slips, \"I'm so sorry!\" for bigger ones, \"Excuse me\" to get past someone, and \"No worries!\" to forgive.",
        "structure": "[Sorry / I'm so sorry]! | [No worries / It's okay / Don't worry about it].",
        "changeablePart": "Thay đổi giữa lời xin lỗi và câu trấn an tùy vai của bạn.",
        "changeablePartEn": "Choose apology or reassurance depending on what happened.",
        "alternativeWords": [
          "Sorry!",
          "I'm so sorry!",
          "No worries!",
          "Don't worry about it"
        ],
        "applyPrompt": "Hãy nói \"Không sao đâu, đừng lo nhé\" khi người kia xin lỗi bạn.",
        "applyPromptEn": "Reassure the person with \"No worries\" when they apologize.",
        "applyTarget": "No worries! Don't worry about it.",
        "examples": [
          {
            "en": "No worries! It's okay.",
            "vi": "Không sao đâu! Ổn mà."
          },
          {
            "en": "Excuse me, I'm so sorry about that!",
            "vi": "Xin lỗi nhé, mình thật sự xin lỗi!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Sorry, where is the exit? / You are welcome.",
        "natural": "Excuse me, where is the exit? / No problem!",
        "noteVi": "Xin phép hỏi đường hoặc đi qua chỗ đông nhớ dùng \"Excuse me\" (tránh dùng \"Sorry\"). Đáp lại cảm ơn ngoài đời dùng \"No problem\" hoặc \"No worries\" nghe rất tự nhiên.",
        "noteEn": "Use \"Excuse me\" (not \"Sorry\") to ask strangers or pass through a crowd, and reply with \"No problem\" or \"No worries\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Vô tình làm rơi đồ của người đối diện",
        "titleEn": "Minor bump in a crowded walkway",
        "aiOpeningLine": "Oops, my bag bumped into your shoulder! I am so sorry about that—thank you for holding the door for me!",
        "expectedKeywords": [
          "worries",
          "okay",
          "problem",
          "sorry",
          "excuse",
          "anytime"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh, no worries at all! It's super crowded in here today.",
      "By the way, excuse me, could I squeeze past you to grab a napkin?",
      "Thanks a lot! You are so kind.",
      "No problem, have a wonderful day ahead!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_6",
    "title": "Asking for Directions",
    "titleVi": "Hỏi đường & nghe chỉ đường đơn giản ngoài đời",
    "slug": "asking-for-directions",
    "category": "Travel",
    "cefrLevel": "A1",
    "icon": "🗺️",
    "imageUrl": "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are exploring a new city and need to find the nearest train station or restroom. Ask a helpful local concisely, follow directions like \"go straight\" and \"turn left\", and ask them to repeat if needed.",
    "contextDescriptionVi": "Bạn đang đi du lịch và cần tìm nhà ga hoặc nhà vệ sinh gần nhất. Hãy hỏi người dân địa phương thật ngắn gọn, nghe các chỉ dẫn rẽ trái/phải và nhờ nhắc lại lịch sự nếu nghe chưa kịp.",
    "aiRole": "Helpful Local (Emma)",
    "userRole": "Tourist",
    "objectives": [
      "Start politely with \"Excuse me, where is the...?\" (Mở lời lịch sự bằng \"Excuse me, where is the...?\")",
      "Understand basic directional cues like go straight, turn left/right, on your left/right (Hiểu chỉ dẫn đi thẳng, rẽ trái/phải)",
      "Ask someone to repeat politely with \"Sorry, can you say that again?\" and thank them (Nhờ nhắc lại nếu nghe không kịp và cảm ơn)"
    ],
    "openingMessage": "Hi there! You look a little lost. Need help finding somewhere?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "go straight",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/ɡoʊ streɪt/",
        "meaning": "Đi thẳng",
        "exampleSentence": "Go straight down this street for two blocks.",
        "exampleTranslation": "Hãy đi thẳng xuống con đường này khoảng hai dãy nhà."
      },
      {
        "wordOrPhrase": "turn left",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/tɜːrn left/",
        "meaning": "Rẽ trái",
        "exampleSentence": "Turn left at the traffic lights.",
        "exampleTranslation": "Hãy rẽ trái ngay chỗ đèn giao thông."
      },
      {
        "wordOrPhrase": "turn right",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/tɜːrn raɪt/",
        "meaning": "Rẽ phải",
        "exampleSentence": "Turn right after the coffee shop.",
        "exampleTranslation": "Rẽ phải ngay sau quán cà phê."
      },
      {
        "wordOrPhrase": "on your left",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/ɑːn jʊər left/",
        "meaning": "Ở bên tay trái của bạn",
        "exampleSentence": "The train station is right on your left.",
        "exampleTranslation": "Nhà ga nằm ngay bên tay trái của bạn."
      },
      {
        "wordOrPhrase": "restroom",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈrestruːm/",
        "meaning": "Nhà vệ sinh công cộng (tiếng Anh Mỹ; ở Anh dùng \"toilet\", Canada dùng \"washroom\")",
        "exampleSentence": "Excuse me, where is the restroom?",
        "exampleTranslation": "Xin phép hỏi nhà vệ sinh ở đâu vậy ạ?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Excuse me, where is the [place]?",
        "sentence": "Excuse me, where is the station?",
        "translation": "Xin phép cho hỏi nhà ga ở đâu vậy ạ?",
        "purposeVi": "Hỏi vị trí một địa điểm ngắn gọn, tự nhiên hơn câu dài dòng sách vở.",
        "purposeEn": "Ask where a place is politely and concisely.",
        "example": "Excuse me, where is the bathroom?",
        "situation": "Bạn đang tìm nhà ga tàu điện hoặc nhà vệ sinh ở nơi công cộng.",
        "situationEn": "You need to locate the train station or restroom quickly.",
        "whenToUse": "Khi muốn hỏi đường một người qua đường hoặc nhân viên cửa hàng.",
        "whenToUseEn": "When asking a stranger or staff member for directions.",
        "explanation": "Thay vì câu quá dài \"Could you please tell me the way to...\", người bản xứ hay hỏi gọn \"Excuse me, where is the...?\".",
        "explanationEn": "Short and natural: just start with \"Excuse me\" followed by \"where is the...?\".",
        "structure": "Excuse me, where is the + [Địa điểm]?",
        "changeablePart": "Thay [Địa điểm] bằng station, restroom, bathroom, bank, bus stop...",
        "changeablePartEn": "Replace [place] with station, restroom, exit, pharmacy...",
        "alternativeWords": [
          "station",
          "restroom",
          "bathroom",
          "bus stop"
        ],
        "applyPrompt": "Bạn đang cần tìm nhà vệ sinh ở nhà hàng. Hãy hỏi nhân viên.",
        "applyPromptEn": "Ask where the restroom is politely.",
        "applyTarget": "Excuse me, where is the restroom?",
        "examples": [
          {
            "en": "Excuse me, where is the restroom?",
            "vi": "Xin lỗi cho hỏi nhà vệ sinh ở đâu ạ?"
          },
          {
            "en": "Excuse me, where is the subway station?",
            "vi": "Xin phép hỏi ga tàu điện ngầm ở đâu ạ?"
          }
        ]
      },
      {
        "pattern": "Sorry, can you say that again?",
        "sentence": "Sorry, can you say that again?",
        "translation": "Xin lỗi, bạn có thể nói lại câu đó được không?",
        "purposeVi": "Nhờ người chỉ đường nói chậm hoặc nhắc lại khi bạn nghe chưa rõ.",
        "purposeEn": "Ask the speaker to repeat directions if they spoke too fast.",
        "example": "Sorry, can you say that again a bit slower?",
        "situation": "Người địa phương chỉ đường quá nhanh gồm nhiều ngã rẽ khiến bạn chưa kịp nhớ.",
        "situationEn": "The local gives multiple turns quickly and you missed the second part.",
        "whenToUse": "Khi bạn nghe chưa kịp trong bất kỳ cuộc hội thoại nào.",
        "whenToUseEn": "Whenever you miss what someone said in real life.",
        "explanation": "Đừng ngại hỏi lại! Nói \"Sorry, can you say that again?\" giúp đối phương nói chậm và rõ hơn.",
        "explanationEn": "Never hesitate to ask someone to repeat; locals will gladly slow down.",
        "structure": "Sorry, can you say that again?",
        "changeablePart": "Có thể thêm \"please\" ở cuối câu để lịch sự hơn.",
        "changeablePartEn": "Optionally add \"please\" at the end.",
        "alternativeWords": [
          "say that again",
          "repeat that",
          "speak slowly"
        ],
        "applyPrompt": "Bạn nghe chưa rõ bước rẽ phải/trái. Hãy nhờ Emma nhắc lại.",
        "applyPromptEn": "Politely ask Emma to repeat what she just said.",
        "applyTarget": "Sorry, can you say that again?",
        "examples": [
          {
            "en": "Sorry, can you say that again?",
            "vi": "Xin lỗi, bạn nói lại giúp mình được không?"
          },
          {
            "en": "So go straight and turn left? Thank you so much!",
            "vi": "Vậy là đi thẳng rồi rẽ trái đúng không ạ? Cảm ơn nhiều lắm!"
          }
        ]
      },
      {
        "pattern": "Go straight, turn [left/right]. Thank you so much!",
        "sentence": "Got it—go straight and turn left. Thank you so much!",
        "translation": "Mình hiểu rồi — đi thẳng rồi rẽ trái. Cảm ơn bạn rất nhiều!",
        "purposeVi": "Xác nhận lại hướng đi để khỏi nhầm đường và cảm ơn người giúp.",
        "purposeEn": "Confirm the directions and thank the person warmly.",
        "example": "It's on my right, right? Thank you so much!",
        "situation": "Bạn muốn nhắc lại hướng dẫn để chắc chắn mình đi đúng đường.",
        "situationEn": "You repeat the directions back briefly to make sure you got it right.",
        "whenToUse": "Ngay trước khi kết thúc cuộc hỏi đường.",
        "whenToUseEn": "Before walking away after getting directions.",
        "explanation": "Nhắc lại \"go straight / turn left / on my right\" giúp tránh đi lạc và rất lịch sự khi kết bằng \"Thank you so much!\".",
        "explanationEn": "Repeating the route confirms understanding before ending with thanks.",
        "structure": "Go straight -> Turn [left / right] -> It is on my [left / right]. Thank you so much!",
        "changeablePart": "Thay \"left\" / \"right\" đúng theo lời người chỉ đường.",
        "changeablePartEn": "Substitute left or right as instructed.",
        "alternativeWords": [
          "go straight",
          "turn left",
          "turn right",
          "on your left"
        ],
        "applyPrompt": "Hãy xác nhận đường đi và nói lời cảm ơn thật lịch sự.",
        "applyPromptEn": "Confirm the directions and say thank you so much.",
        "applyTarget": "Go straight and turn right? Thank you so much!",
        "examples": [
          {
            "en": "Go straight and turn right? Thank you so much!",
            "vi": "Đi thẳng rồi rẽ phải đúng không ạ? Cảm ơn rất nhiều!"
          },
          {
            "en": "Okay, it's on my left. Thanks a lot!",
            "vi": "Rồi ạ, nằm bên tay trái. Cảm ơn nhiều nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Could you please tell me the way to the WC?",
        "natural": "Excuse me, where is the restroom?",
        "noteVi": "Mỹ dùng \"restroom\" (công cộng/nhà hàng) hoặc \"bathroom\" (nhà/khách sạn), Anh dùng \"toilet\", Canada dùng \"washroom\". Tránh dùng chữ WC.",
        "noteEn": "US uses \"restroom\"/\"bathroom\", UK uses \"toilet\", and Canada uses \"washroom\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Lối đi chính đang sửa chữa nên phải rẽ vòng",
        "titleEn": "Detour due to road maintenance",
        "aiOpeningLine": "Oh wait—the main entrance is closed today. Go straight past the bakery, turn right at the corner, and you will see it on your left. Did you catch that?",
        "expectedKeywords": [
          "again",
          "straight",
          "right",
          "left",
          "thank",
          "got it"
        ]
      }
    ],
    "fallbackReplies": [
      "Sure! Just go straight down this road for two minutes, then turn left at the coffee shop. It's right on your right!",
      "No problem! I will say it slower: go straight, turn left at the traffic lights, and look on your right.",
      "Yes, exactly! You cannot miss it—there is a big blue sign outside.",
      "You're welcome! Enjoy exploring the city!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_7",
    "title": "Shopping for Clothes & Sizes",
    "titleVi": "Mua sắm quần áo, hỏi giá, thử đồ & trả tiền",
    "slug": "shopping-for-clothes",
    "category": "Shopping",
    "cefrLevel": "A2",
    "icon": "🛍️",
    "imageUrl": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are browsing a clothing store. Say \"I'm just looking, thanks\" at first, then ask how much an item is, ask to try it on, request a smaller or bigger size, and decide to buy by card.",
    "contextDescriptionVi": "Bạn đang đi mua sắm ở cửa hàng thời trang. Hãy đáp lại khi nhân viên chào đón, hỏi giá tiền, xin mặc thử, hỏi size lớn hơn/nhỏ hơn và thanh toán bằng thẻ khi quyết định mua.",
    "aiRole": "Sales Assistant",
    "userRole": "Shopper",
    "objectives": [
      "Respond politely if you are only browsing (\"I'm just looking, thanks\") (Trả lời khéo nếu chỉ đang xem hàng)",
      "Ask the price and request to try items on in another size (Hỏi giá, xin thử đồ và hỏi size nhỏ/lớn hơn)",
      "Confirm your purchase and ask to pay by card (Chốt mua với \"I'll take it\" và hỏi trả thẻ)"
    ],
    "openingMessage": "Hi there! Welcome to Urban Style. Can I help you with anything today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "just looking",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/dʒʌst ˈlʊkɪŋ/",
        "meaning": "Chỉ đang xem thôi",
        "exampleSentence": "I'm just looking, thanks.",
        "exampleTranslation": "Mình chỉ đang xem qua thôi, cảm ơn nhé."
      },
      {
        "wordOrPhrase": "try on",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/traɪ ɑːn/",
        "meaning": "Mặc thử / Đi thử (quần áo, giày dép)",
        "exampleSentence": "Can I try this on in the fitting room?",
        "exampleTranslation": "Tôi có thể mặc thử cái này trong phòng thử đồ không?"
      },
      {
        "wordOrPhrase": "smaller size",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈsmɔːlər saɪz/",
        "meaning": "Cỡ nhỏ hơn",
        "exampleSentence": "Do you have this jacket in a smaller size?",
        "exampleTranslation": "Cửa hàng có chiếc áo khoác này cỡ nhỏ hơn không?"
      },
      {
        "wordOrPhrase": "I'll take it",
        "partOfSpeech": "Câu cố định (Idiom)",
        "phonetic": "/aɪl teɪk ɪt/",
        "meaning": "Tôi lấy cái này / Tôi chốt mua món này",
        "exampleSentence": "It fits great! I'll take it.",
        "exampleTranslation": "Mặc vừa lắm! Tôi lấy cái này."
      },
      {
        "wordOrPhrase": "fitting room",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈfɪtɪŋ ruːm/",
        "meaning": "Phòng thử đồ",
        "exampleSentence": "The fitting rooms are right over there.",
        "exampleTranslation": "Phòng thử đồ ở ngay đằng kia."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'm just looking, thanks. / How much is this?",
        "sentence": "How much is this pair of shoes?",
        "translation": "Đôi giày này bao nhiêu tiền vậy ạ?",
        "purposeVi": "Từ chối khéo lúc mới xem hoặc hỏi giá nhanh gọn.",
        "purposeEn": "Say you are only browsing, or ask the price naturally.",
        "example": "I'm just looking, thanks. Actually, how much are these?",
        "situation": "Bạn vừa bước vào shop, nhân viên hỏi \"Can I help you?\" và bạn thấy một món đồ ưng ý.",
        "situationEn": "A sales assistant greets you and you notice an item you like.",
        "whenToUse": "Khi mới bước vào cửa hàng hoặc khi muốn xem giá sản phẩm.",
        "whenToUseEn": "When browsing a store or checking item prices.",
        "explanation": "Ngoài đời hỏi gọn \"How much is this?\" (1 món) hoặc \"How much are these?\" (nhiều món / đôi giày), không cần nói dài \"What is the price of this?\".",
        "explanationEn": "Use \"How much is this?\" for singular items and \"How much are these?\" for plural/pairs.",
        "structure": "I'm just looking, thanks. | How much [is this / are these]?",
        "changeablePart": "Dùng \"is this\" cho 1 áo/túi và \"are these\" cho giày/quần nhiều cái.",
        "changeablePartEn": "Use \"is this\" (singular) or \"are these\" (plural/shoes).",
        "alternativeWords": [
          "is this",
          "are these",
          "just looking"
        ],
        "applyPrompt": "Bạn rất thích một đôi giày và muốn hỏi giá của nó.",
        "applyPromptEn": "Ask how much a pair of shoes costs.",
        "applyTarget": "How much are these?",
        "examples": [
          {
            "en": "How much is this jacket?",
            "vi": "Chiếc áo khoác này giá bao nhiêu?"
          },
          {
            "en": "How much are these shoes?",
            "vi": "Đôi giày này bao nhiêu tiền vậy?"
          }
        ]
      },
      {
        "pattern": "Can I try this on? / Do you have a [smaller/bigger] size?",
        "sentence": "Can I try this on? Do you have a smaller size?",
        "translation": "Tôi thử cái này được không? Bạn có size nhỏ hơn không?",
        "purposeVi": "Xin phép mặc thử và hỏi đổi kích cỡ rộng/chật hơn.",
        "purposeEn": "Ask to try something on and request another size.",
        "example": "Do you have a bigger size in black?",
        "situation": "Bạn muốn mặc thử áo hoặc cảm thấy cỡ hiện tại hơi rộng/chật.",
        "situationEn": "You want to try an item on or need a different size.",
        "whenToUse": "Trước và trong lúc vào phòng thử đồ.",
        "whenToUseEn": "Before heading to the fitting room or after checking the fit.",
        "explanation": "Dùng chung khung câu \"Can I...\" rất dễ nhớ: \"Can I try this on?\". Nếu cần đổi size, hỏi \"Do you have a smaller/bigger size?\".",
        "explanationEn": "Reuse the versatile \"Can I...\" frame to try clothes on, then ask for a smaller or bigger size.",
        "structure": "Can I try [this / these] on? | Do you have a [smaller / bigger] size?",
        "changeablePart": "Đổi \"smaller\" (nhỏ hơn) thành \"bigger\" (lớn hơn) theo nhu cầu.",
        "changeablePartEn": "Switch between \"smaller\" and \"bigger\".",
        "alternativeWords": [
          "try this on",
          "a smaller size",
          "a bigger size"
        ],
        "applyPrompt": "Chiếc áo hơi rộng, bạn muốn hỏi nhân viên có cỡ nhỏ hơn không.",
        "applyPromptEn": "Ask if they have the item in a smaller size.",
        "applyTarget": "Do you have a smaller size?",
        "examples": [
          {
            "en": "Can I try this on?",
            "vi": "Tôi mặc thử cái này được không?"
          },
          {
            "en": "Do you have a bigger size?",
            "vi": "Cửa hàng có size lớn hơn không?"
          }
        ]
      },
      {
        "pattern": "I'll take it. Can I pay by card?",
        "sentence": "I'll take it. Can I pay by card?",
        "translation": "Tôi lấy cái này nhé. Tôi thanh toán bằng thẻ được không?",
        "purposeVi": "Chốt mua sản phẩm và hỏi phương thức thanh toán thẻ.",
        "purposeEn": "Confirm your purchase and ask to pay with a card.",
        "example": "They fit great! I'll take them. Can I pay by card?",
        "situation": "Sau khi thử đồ vừa vặn, bạn mang ra quầy thu ngân để thanh toán.",
        "situationEn": "The item fits well and you are ready to pay at the register.",
        "whenToUse": "Khi đã quyết định mua hàng.",
        "whenToUseEn": "When finalizing your purchase at the counter.",
        "explanation": "Câu \"I'll take it.\" (hoặc \"I'll take them.\") báo cho nhân viên biết bạn chốt mua ngay, kèm \"Can I pay by card?\".",
        "explanationEn": "\"I'll take it.\" is the standard natural phrase to say you will buy an item.",
        "structure": "I'll take [it / them]. Can I pay by card?",
        "changeablePart": "Dùng \"it\" cho 1 món và \"them\" cho nhiều món/đôi giày.",
        "changeablePartEn": "Use \"it\" for a single item and \"them\" for plural.",
        "alternativeWords": [
          "I'll take it",
          "pay by card",
          "cash"
        ],
        "applyPrompt": "Hãy báo với nhân viên bạn mua món này và hỏi thanh toán bằng thẻ.",
        "applyPromptEn": "Say you will buy it and ask if you can pay by card.",
        "applyTarget": "I'll take it. Can I pay by card?",
        "examples": [
          {
            "en": "I'll take it. Can I pay by card?",
            "vi": "Tôi lấy cái này. Tôi trả thẻ được không?"
          },
          {
            "en": "It's twenty dollars. Can I pay by cash?",
            "vi": "Hai mươi đô ạ. Tôi trả tiền mặt nhé?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "What is the price of this coat? I will buy it.",
        "natural": "How much is this? — I'll take it.",
        "noteVi": "Ngoài đời hỏi giá bằng \"How much is this / are these?\" và chốt mua bằng \"I'll take it.\".",
        "noteEn": "Shoppers say \"How much is this?\" and \"I'll take it\" rather than \"What is the price?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "choice_change",
        "titleVi": "Size bạn cần tạm hết màu cũ, còn màu khác",
        "titleEn": "Requested size only available in another color",
        "aiOpeningLine": "Let me check the back... Oh, we are out of that size in black, but we do have it in navy blue and beige. Would you like to try one of those?",
        "expectedKeywords": [
          "navy",
          "blue",
          "beige",
          "try",
          "sure",
          "please"
        ]
      }
    ],
    "fallbackReplies": [
      "Of course! Take your time looking around, and let me know if you see anything you like.",
      "That one is twenty dollars! The fitting rooms are right behind you if you want to try it on.",
      "Let me grab a smaller size for you—how does this one fit?",
      "Yes, we accept credit cards and contactless pay! Here is your bag and receipt—thank you!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_8",
    "title": "Time & Making Plans",
    "titleVi": "Hỏi giờ hiện tại & hẹn gặp mặt bạn bè",
    "slug": "time-and-making-plans",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "⏰",
    "imageUrl": "https://images.unsplash.com/photo-1501139083538-0139583c060f?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "Practice checking the time politely (\"Excuse me, do you have the time?\"), telling the clock clearly, and making coffee plans for tomorrow (\"Are you free tomorrow?\", \"Let's meet at...\", \"See you then!\").",
    "contextDescriptionVi": "Thực hành hỏi giờ với người lạ, trả lời giờ chuẩn (\"three o'clock\" / \"three thirty\"), rủ bạn đi uống cà phê ngày mai và chốt lịch hẹn thật tự nhiên.",
    "aiRole": "Friend (Maya)",
    "userRole": "Friend",
    "objectives": [
      "Tell the difference between \"Do you have the time?\" (hỏi giờ) and \"Do you have time?\" (hỏi rảnh không)",
      "Say exact and half-past times clearly without misusing \"o'clock\" (Nói giờ đúng và giờ có phút chuẩn xác)",
      "Invite someone, agree on a meetup time, and sign off with \"See you then!\" (Hẹn giờ gặp và chào tạm biệt tự nhiên)"
    ],
    "openingMessage": "Hey! Excuse me, do you have the time? My phone just died!",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "do you have the time",
        "partOfSpeech": "Cụm câu hỏi (Question phrase)",
        "phonetic": "/duː juː hæv ðə taɪm/",
        "meaning": "Bây giờ mấy giờ rồi? (khác với \"Do you have time?\" = Bạn có rảnh không?)",
        "exampleSentence": "Excuse me, do you have the time?",
        "exampleTranslation": "Xin phép cho hỏi bây giờ mấy giờ rồi ạ?"
      },
      {
        "wordOrPhrase": "o'clock",
        "partOfSpeech": "Trạng từ (Adverb)",
        "phonetic": "/əˈklɑːk/",
        "meaning": "Giờ đúng (chỉ dùng khi không có phút lẻ, ví dụ three o'clock)",
        "exampleSentence": "It's three o'clock right now.",
        "exampleTranslation": "Bây giờ đang là ba giờ đúng."
      },
      {
        "wordOrPhrase": "free tomorrow",
        "partOfSpeech": "Cụm tính từ (Adjective phrase)",
        "phonetic": "/friː təˈmɑːroʊ/",
        "meaning": "Rảnh rỗi vào ngày mai",
        "exampleSentence": "Are you free tomorrow evening for coffee?",
        "exampleTranslation": "Tối mai bạn có rảnh đi uống cà phê không?"
      },
      {
        "wordOrPhrase": "See you then",
        "partOfSpeech": "Cụm chào tạm biệt (Farewell)",
        "phonetic": "/siː juː ðen/",
        "meaning": "Hẹn gặp lại lúc đó nhé!",
        "exampleSentence": "Let's meet at eight! — Sounds good, see you then!",
        "exampleTranslation": "Mình gặp nhau lúc 8 giờ nhé! — Nghe ổn đấy, hẹn lúc đó gặp!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "What time is it? / It is [hour] [minutes].",
        "sentence": "It's three thirty.",
        "translation": "Bây giờ là ba giờ ba mươi.",
        "purposeVi": "Hỏi giờ lịch sự và nói giờ đúng hoặc giờ có phút chính xác.",
        "purposeEn": "Ask and tell exact or half-past times clearly.",
        "example": "It's three o'clock. Wait—actually it's three thirty.",
        "situation": "Bạn của bạn bị sập nguồn điện thoại và hỏi bây giờ là mấy giờ.",
        "situationEn": "Maya asks what time it is right now.",
        "whenToUse": "Khi trả lời giờ cho người đối diện.",
        "whenToUseEn": "When telling someone the time.",
        "explanation": "Giờ tròn dùng \"o'clock\" (three o'clock), nhưng hễ có phút thì BỎ \"o'clock\" đi (three thirty). Chú ý: \"do you have the time?\" là hỏi giờ, khác \"Do you have time?\".",
        "explanationEn": "Use \"o'clock\" only for full hours; omit it whenever minutes are included (three thirty).",
        "structure": "What time is it? / Excuse me, do you have the time? -> It's [giờ] (o'clock / [phút]).",
        "changeablePart": "Thay giờ: three o'clock (3:00), three thirty (3:30), eight fifteen (8:15)...",
        "changeablePartEn": "Swap numbers: three o'clock, three thirty, eight o'clock...",
        "alternativeWords": [
          "three o'clock",
          "three thirty",
          "eight"
        ],
        "applyPrompt": "Hãy trả lời đồng hồ đang chỉ 3 giờ 30 chiều.",
        "applyPromptEn": "Tell Maya that it is 3:30 right now.",
        "applyTarget": "It's three thirty.",
        "examples": [
          {
            "en": "It's three thirty.",
            "vi": "Bây giờ là ba giờ rưỡi."
          },
          {
            "en": "It's three o'clock.",
            "vi": "Bây giờ là ba giờ đúng."
          }
        ]
      },
      {
        "pattern": "Are you free tomorrow?",
        "sentence": "Are you free tomorrow? Want to grab coffee?",
        "translation": "Ngày mai bạn có rảnh không? Đi uống cà phê nhé?",
        "purposeVi": "Kiểm tra lịch rảnh trước khi mời ai đó hẹn gặp.",
        "purposeEn": "Check someone's availability before proposing a plan.",
        "example": "Are you free tomorrow? — Yes, I am free after seven.",
        "situation": "Bạn muốn rủ Maya đi uống cà phê vào tối mai.",
        "situationEn": "You want to invite Maya for coffee tomorrow evening.",
        "whenToUse": "Khi bắt đầu lên kế hoạch gặp mặt bạn bè.",
        "whenToUseEn": "When initiating plans to meet someone.",
        "explanation": "Hỏi trước \"Are you free tomorrow?\" — nếu rảnh đáp \"Yes, I'm free\", nếu bận đáp \"Sorry, I'm busy\".",
        "explanationEn": "Check availability first: reply \"Yes, I'm free\" or \"Sorry, I'm busy\".",
        "structure": "Are you free + [tomorrow / tonight / this Saturday]?",
        "changeablePart": "Thay mốc thời gian (tomorrow, tomorrow night, this weekend...).",
        "changeablePartEn": "Change time frame (tomorrow, tonight, this weekend...).",
        "alternativeWords": [
          "tomorrow",
          "tonight",
          "this weekend"
        ],
        "applyPrompt": "Hãy hỏi xem Maya có rảnh ngày mai để đi cà phê lúc 8 giờ tối không.",
        "applyPromptEn": "Ask Maya if she is free tomorrow.",
        "applyTarget": "Are you free tomorrow?",
        "examples": [
          {
            "en": "Are you free tomorrow?",
            "vi": "Ngày mai bạn có rảnh không?"
          },
          {
            "en": "Yes, I'm free! How about coffee?",
            "vi": "Có, mình rảnh! Đi uống cà phê nhé?"
          }
        ]
      },
      {
        "pattern": "Let's meet at [time]. See you then!",
        "sentence": "Let's meet at eight! See you then!",
        "translation": "Hẹn gặp lúc 8 giờ nhé! Hẹn lúc đó nha!",
        "purposeVi": "Chốt giờ hẹn cụ thể và chào kết tự nhiên thay cho \"Bye\" đơn điệu.",
        "purposeEn": "Lock in a meeting time and close with a warm sign-off.",
        "example": "Let's meet at seven. See you tomorrow!",
        "situation": "Cả hai đều rảnh vào tối mai và cần chốt giờ gặp nhau.",
        "situationEn": "You both confirmed you are free and need to set a time.",
        "whenToUse": "Khi xác nhận giờ hẹn và kết thúc cuộc trò chuyện.",
        "whenToUseEn": "When agreeing on a time and saying goodbye.",
        "explanation": "Dùng \"Let's meet at + [giờ]\" để chốt lịch, sau đó kết bằng \"See you then!\" hoặc \"See you tomorrow!\" thay vì chỉ nói \"Bye\".",
        "explanationEn": "Finish confirming plans with \"See you then!\" or \"See you tomorrow!\" instead of plain \"Bye\".",
        "structure": "Let's meet at + [Giờ]. [See you then / See you tomorrow]!",
        "changeablePart": "Thay [Giờ] bằng seven, eight, seven thirty...",
        "changeablePartEn": "Swap [time] with seven, eight, seven thirty...",
        "alternativeWords": [
          "seven",
          "eight",
          "See you then!",
          "See you tomorrow!"
        ],
        "applyPrompt": "Hãy chốt hẹn lúc 8 giờ tối mai và nói \"Hẹn gặp lúc đó nhé!\".",
        "applyPromptEn": "Suggest meeting at eight and end with \"See you then!\".",
        "applyTarget": "Let's meet at eight. See you then!",
        "examples": [
          {
            "en": "Let's meet at eight. See you then!",
            "vi": "Mình gặp nhau lúc 8 giờ nhé. Hẹn lúc đó nha!"
          },
          {
            "en": "Let's meet at seven. See you tomorrow!",
            "vi": "Gặp lúc 7 giờ nhé. Hẹn gặp ngày mai!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Do you have time? (nhưng định hỏi mấy giờ)",
        "natural": "Excuse me, do you have the time?",
        "noteVi": "Thêm chữ \"the\" sẽ khác hoàn toàn: \"do you have the time?\" = mấy giờ rồi, còn \"do you have time?\" = bạn có rảnh không. Và có phút lẻ thì bỏ \"o'clock\" (3:30 = three thirty).",
        "noteEn": "\"Do you have THE time?\" asks for the clock; \"Do you have time?\" asks if someone is free."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bạn kia bận lúc 7 giờ, đề nghị dời sang 8 giờ",
        "titleEn": "Schedule shift to 8 PM",
        "aiOpeningLine": "Oh, I'm actually busy at seven tomorrow! Would eight o'clock work for you instead?",
        "expectedKeywords": [
          "eight",
          "free",
          "sure",
          "okay",
          "see you",
          "then"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh, three thirty already! Thanks! Hey, by the way, are you free tomorrow for coffee?",
      "Awesome, I'm free tomorrow evening too! What time works best for you?",
      "Let's meet at eight at Central Brew then!",
      "Sounds like a plan! See you tomorrow!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_9",
    "title": "Giving & Receiving Compliments",
    "titleVi": "Khen ngợi tinh tế & đáp lời khen tự nhiên",
    "slug": "giving-and-receiving-compliments",
    "category": "Social & Hobbies",
    "cefrLevel": "A1",
    "icon": "🌟",
    "imageUrl": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "A friend compliments your outfit or bag. Instead of denying it (\"No, it's cheap\"), accept warmly with thanks plus a short detail, and give sincere compliments back.",
    "contextDescriptionVi": "Một người bạn nước ngoài khen chiếc áo hoặc túi xách của bạn. Thay vì khiêm tốn từ chối khiến họ bối rối, hãy đón nhận lời khen vui vẻ kèm 1 câu kể nhỏ và khen lại thật tự nhiên.",
    "aiRole": "Friendly Friend (Chloe)",
    "userRole": "Friend",
    "objectives": [
      "Accept a compliment warmly with \"Thank you!\" or \"Thanks, that's so nice of you!\" (Nhận lời khen vui vẻ thay vì chối)",
      "Compliment someone's style or achievements naturally (\"Nice shirt!\", \"You look great!\", \"Good job!\") (Khen người khác tự nhiên)",
      "Extend the chat by adding one small story (e.g., \"Thanks! I got it in Saigon!\") (Kể thêm 1 chi tiết nhỏ kéo dài câu chuyện)"
    ],
    "openingMessage": "Oh hey! Wait a second—I love your bag! Where did you get it?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "nice of you",
        "partOfSpeech": "Cụm tính từ (Adjective phrase)",
        "phonetic": "/naɪs ʌv juː/",
        "meaning": "Bạn thật dễ mến / tốt bụng khi nói vậy",
        "exampleSentence": "Thanks, that's so nice of you!",
        "exampleTranslation": "Cảm ơn nhé, bạn thật tốt bụng khi nói vậy!"
      },
      {
        "wordOrPhrase": "look great",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/lʊk ɡreɪt/",
        "meaning": "Trông rất tuyệt / rạng rỡ",
        "exampleSentence": "You look great today!",
        "exampleTranslation": "Hôm nay trông bạn thật rạng rỡ!"
      },
      {
        "wordOrPhrase": "Good job",
        "partOfSpeech": "Thán từ khen ngợi (Phrase)",
        "phonetic": "/ɡʊd dʒɑːb/",
        "meaning": "Làm tốt lắm!",
        "exampleSentence": "Good job on your presentation today!",
        "exampleTranslation": "Hôm nay bạn thuyết trình tốt lắm!"
      },
      {
        "wordOrPhrase": "Great idea",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ɡreɪt aɪˈdiːə/",
        "meaning": "Ý tưởng tuyệt vời đấy!",
        "exampleSentence": "That's a great idea! Let's do it.",
        "exampleTranslation": "Ý tưởng tuyệt vời đó! Làm vậy đi."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Thanks, that's so nice of you! I got it in [place].",
        "sentence": "Thanks, that's so nice of you! I got it in Saigon.",
        "translation": "Cảm ơn nhé, bạn thật dễ thương! Mình mua nó ở Sài Gòn đó.",
        "purposeVi": "Đón nhận lời khen một cách ấm áp và thêm chi tiết để giữ mạch trò chuyện.",
        "purposeEn": "Accept a compliment warmly and share one quick detail.",
        "example": "Thank you! That's so nice of you to say.",
        "situation": "Chloe vừa khen chiếc túi hoặc áo của bạn rất đẹp.",
        "situationEn": "Chloe just complimented your bag or shirt.",
        "whenToUse": "Khi được người nước ngoài khen về trang phục hoặc món đồ.",
        "whenToUseEn": "Whenever someone gives you a compliment.",
        "explanation": "Người nước ngoài không quen kiểu xua tay \"No, it's cheap!\" — họ mong bạn mỉm cười cảm ơn rồi kể thêm 1 ý nhỏ.",
        "explanationEn": "Accept compliments graciously with thanks instead of rejecting them, then add a short detail.",
        "structure": "[Thank you! / Thanks, that's so nice of you!] (+ I got it in [Nơi mua].)",
        "changeablePart": "Có thể kể thêm nơi mua hoặc tặng lại họ 1 lời khen.",
        "changeablePartEn": "Mention where you got it or return a compliment.",
        "alternativeWords": [
          "That's so nice of you",
          "Thank you!",
          "Saigon"
        ],
        "applyPrompt": "Hãy cảm ơn Chloe vì lời khen và kể bạn mua chiếc túi ở Sài Gòn.",
        "applyPromptEn": "Thank Chloe warmly and mention you got it in Saigon.",
        "applyTarget": "Thanks, that's so nice of you! I got it in Saigon.",
        "examples": [
          {
            "en": "Thanks, that's so nice of you! I got it in Saigon.",
            "vi": "Cảm ơn nhé, bạn dễ thương quá! Mình mua ở Sài Gòn đấy."
          },
          {
            "en": "Thank you! I really love it too.",
            "vi": "Cảm ơn nhé! Mình cũng rất thích nó."
          }
        ]
      },
      {
        "pattern": "Nice [item]! / I love your [item]!",
        "sentence": "I like your shoes! Nice jacket too!",
        "translation": "Mình thích đôi giày của bạn đấy! Áo khoác cũng đẹp nữa!",
        "purposeVi": "Khen trang phục hoặc phụ kiện của người khác thật tự nhiên, ngắn gọn.",
        "purposeEn": "Compliment someone's outfit or accessories briefly.",
        "example": "Nice shirt! You look great today!",
        "situation": "Bạn muốn khen lại chiếc áo sơ mi, đồng hồ hoặc phong cách hôm nay của bạn mình.",
        "situationEn": "You notice your friend is wearing a stylish shirt or watch.",
        "whenToUse": "Khi gặp bạn bè hoặc đồng nghiệp và muốn mở lời thân thiện.",
        "whenToUseEn": "To break the ice and make someone feel good.",
        "explanation": "Không cần câu dài kiểu \"Your shirt is very beautiful\"; chỉ cần \"I like/love your + [món đồ]\" hoặc \"Nice + [món đồ]!\".",
        "explanationEn": "\"Nice shirt!\" or \"I love your shoes!\" sounds natural and modern.",
        "structure": "[I like your / I love your / Nice] + [Món đồ]! | You look great!",
        "changeablePart": "Thay [Món đồ] bằng shirt, watch, shoes, bag...",
        "changeablePartEn": "Replace with shirt, watch, shoes, bag...",
        "alternativeWords": [
          "shirt",
          "shoes",
          "watch",
          "You look great!"
        ],
        "applyPrompt": "Hãy khen chiếc áo hoặc đôi giày của Chloe hôm nay trông rất tuyệt.",
        "applyPromptEn": "Compliment Chloe on her shirt or overall look.",
        "applyTarget": "Nice shirt! You look great!",
        "examples": [
          {
            "en": "Nice shirt! You look great!",
            "vi": "Áo đẹp quá! Trông bạn tuyệt lắm!"
          },
          {
            "en": "I love your watch!",
            "vi": "Mình thích chiếc đồng hồ của bạn lắm!"
          }
        ]
      },
      {
        "pattern": "Good job! / Well done! / Great idea!",
        "sentence": "Good job on your English project! Great idea!",
        "translation": "Bạn làm dự án tiếng Anh tốt lắm! Ý tưởng rất hay!",
        "purposeVi": "Khen thành tích, công việc hoặc sáng kiến của bạn bè/đồng nghiệp.",
        "purposeEn": "Praise someone's work, effort, or suggestion.",
        "example": "Well done! You worked really hard on that.",
        "situation": "Bạn của bạn vừa hoàn thành tốt bài thuyết trình hoặc đề xuất một ý tưởng hay.",
        "situationEn": "Your friend just shared good work or a smart idea.",
        "whenToUse": "Khi khích lệ hoặc chúc mừng sự cố gắng của ai đó.",
        "whenToUseEn": "When acknowledging good effort or a bright idea.",
        "explanation": "Dùng \"Good job!\" / \"Well done!\" cho kết quả công việc, và \"Great idea!\" cho một gợi ý hay.",
        "explanationEn": "Use \"Good job!\" / \"Well done!\" for achievements and \"Great idea!\" for suggestions.",
        "structure": "Good job! / Well done! / Great idea!",
        "changeablePart": "Kết hợp lời khen phù hợp với điều họ vừa chia sẻ.",
        "changeablePartEn": "Pick the expression matching effort or an idea.",
        "alternativeWords": [
          "Good job!",
          "Well done!",
          "Great idea!"
        ],
        "applyPrompt": "Hãy khen Chloe \"Làm tốt lắm!\" hoặc \"Ý tưởng tuyệt vời!\".",
        "applyPromptEn": "Praise Chloe with \"Good job!\" or \"Great idea!\".",
        "applyTarget": "Good job! That is a great idea!",
        "examples": [
          {
            "en": "Good job!",
            "vi": "Làm tốt lắm!"
          },
          {
            "en": "Great idea!",
            "vi": "Ý tưởng tuyệt vời!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "No, no, it is very cheap and ugly!",
        "natural": "Thank you! That's so nice of you!",
        "noteVi": "Khi người nước ngoài khen, đừng chối phắt đi vì họ sẽ bối rối — hãy nhận lời khen kèm cảm ơn rồi kể thêm 1 chi tiết nhỏ.",
        "noteEn": "Accept compliments with a warm thank-you instead of denying them."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bạn kia vừa hoàn thành bài thuyết trình và hỏi ý kiến bạn",
        "titleEn": "Praise effort & a new idea",
        "aiOpeningLine": "By the way, I finally finished our team presentation slides and added a short quiz game at the end—what do you think?",
        "expectedKeywords": [
          "good",
          "job",
          "well",
          "done",
          "great",
          "idea",
          "nice"
        ]
      }
    ],
    "fallbackReplies": [
      "Aww, you're so sweet! Thank you!",
      "Saigon has so many cool shops! By the way, nice shirt too—you look great today!",
      "And hey, good job on finishing your homework early—maybe we should grab lunch together?",
      "Great idea! Let's go right now!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_10",
    "title": "Weather Small Talk",
    "titleVi": "Mở đầu trò chuyện tự nhiên về thời tiết",
    "slug": "weather-small-talk",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "🌦️",
    "imageUrl": "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are waiting in an elevator or sheltering from sudden heavy rain beside a friendly local. Start a natural weather chat (\"It's so hot today, huh?\", \"Nice weather, right?\") instead of textbook questions.",
    "contextDescriptionVi": "Bạn đang đứng cùng thang máy hoặc trú mưa cạnh một người nước ngoài. Hãy tập mở lời tự nhiên bằng nhận xét thời tiết (\"It's so hot today, huh?\", \"I know, right?\") rồi kể thêm về mùa mưa ở quê hương bạn.",
    "aiRole": "Fellow Commuter (Ben)",
    "userRole": "Commuter",
    "objectives": [
      "Open small talk with a natural weather observation + \"huh?\" or \"right?\" (Mở lời bằng nhận xét thời tiết kèm \"huh?\" hoặc \"right?\")",
      "Agree casually using \"I know, right?\" or \"Yeah, it's so hot!\" (Đáp đồng tình tự nhiên bằng \"I know, right?\")",
      "Extend the small talk briefly about weather where you live (Kể thêm 1 câu ngắn về thời tiết nơi bạn sống)"
    ],
    "openingMessage": "Whew, it's raining again! Looks like we're both stuck waiting for it to slow down.",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "so hot",
        "partOfSpeech": "Cụm tính từ (Adjective phrase)",
        "phonetic": "/soʊ hɒt/",
        "meaning": "Nóng quá trời luôn",
        "exampleSentence": "It's so hot today, huh?",
        "exampleTranslation": "Hôm nay trời nóng quá ha?"
      },
      {
        "wordOrPhrase": "raining again",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/ˈreɪnɪŋ əˈɡen/",
        "meaning": "Trời lại mưa nữa rồi",
        "exampleSentence": "Oh no, it's raining again!",
        "exampleTranslation": "Ôi trời, lại mưa nữa rồi!"
      },
      {
        "wordOrPhrase": "I know, right?",
        "partOfSpeech": "Cụm đồng tình (Expression)",
        "phonetic": "/aɪ noʊ raɪt/",
        "meaning": "Đúng rồi đó, công nhận luôn!",
        "exampleSentence": "It's so humid! — I know, right?",
        "exampleTranslation": "Trời ẩm quá! — Đúng rồi đó, công nhận luôn!"
      },
      {
        "wordOrPhrase": "rainy season",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈreɪni ˈsiːzn/",
        "meaning": "Mùa mưa",
        "exampleSentence": "It's rainy season in Saigon right now.",
        "exampleTranslation": "Ở Sài Gòn bây giờ đang vào mùa mưa đó."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "It's so [weather] today, huh? / Nice weather, right?",
        "sentence": "It's so hot today, huh?",
        "translation": "Hôm nay trời nóng quá ha?",
        "purposeVi": "Mở chuyện phiếm với người lạ cực tự nhiên chỉ bằng 1 câu nhận xét.",
        "purposeEn": "Start effortless small talk with an observation instead of a quiz question.",
        "example": "Nice weather today, right?",
        "situation": "Bạn đứng chờ mưa ngớt hoặc đứng cùng thang máy với một người nước ngoài.",
        "situationEn": "You are sharing an awning during sudden rain or riding an elevator.",
        "whenToUse": "Khi muốn bắt chuyện xã giao tự nhiên mà không bị gượng gạo.",
        "whenToUseEn": "When breaking the silence naturally with someone nearby.",
        "explanation": "Thay vì hỏi sách vở \"What is the weather like today?\", ngoài đời người ta nhận xét thẳng và thêm \"huh?\" hoặc \"right?\" ở cuối câu.",
        "explanationEn": "Make a direct observation with \"huh?\" or \"right?\" instead of asking \"What is the weather like today?\".",
        "structure": "[It's so + Tính từ / It's raining again / Nice weather], [huh? / right?]",
        "changeablePart": "Thay tính từ thời tiết: hot, cold, sunny, rainy, windy...",
        "changeablePartEn": "Swap weather words: hot, cold, nice, raining...",
        "alternativeWords": [
          "hot",
          "nice weather",
          "raining",
          "cold"
        ],
        "applyPrompt": "Trời đang mưa rất to, hãy mở lời bắt chuyện với người đứng cạnh.",
        "applyPromptEn": "Start small talk about the heavy rain outside.",
        "applyTarget": "It's raining so hard today, huh?",
        "examples": [
          {
            "en": "It's raining again, huh?",
            "vi": "Trời lại mưa nữa rồi ha?"
          },
          {
            "en": "Nice weather today, right?",
            "vi": "Hôm nay thời tiết đẹp ha?"
          }
        ]
      },
      {
        "pattern": "I know, right? / Yeah, it is so [weather]!",
        "sentence": "I know, right? It's raining again!",
        "translation": "Công nhận luôn! Trời lại mưa nữa rồi!",
        "purposeVi": "Đồng tình thật nhanh và tự nhiên khi người khác nhận xét về thời tiết.",
        "purposeEn": "Agree enthusiastically during casual weather small talk.",
        "example": "Yeah, it's so hot today!",
        "situation": "Người đứng cạnh vừa phàn nàn hoặc khen thời tiết hôm nay.",
        "situationEn": "Your neighbor just remarked on the rain or heat.",
        "whenToUse": "Ngay khi muốn hưởng ứng nhận xét của đối phương.",
        "whenToUseEn": "In reply to any casual weather comment.",
        "explanation": "\"I know, right?\" là cụm phản hồi cực kỳ đời thường dùng để gật gù đồng ý.",
        "explanationEn": "\"I know, right?\" is an everyday phrase showing instant agreement.",
        "structure": "I know, right? / Yeah, it's so + [thời tiết]!",
        "changeablePart": "Có thể nối thêm 1 nhận xét ngắn phía sau.",
        "changeablePartEn": "Optionally add a quick follow-up comment.",
        "alternativeWords": [
          "I know, right?",
          "Yeah, totally!",
          "It's so hot!"
        ],
        "applyPrompt": "Hãy đồng tình thật tự nhiên với lời nhận xét trời lại mưa của Ben.",
        "applyPromptEn": "Agree with Ben using \"I know, right?\".",
        "applyTarget": "I know, right?",
        "examples": [
          {
            "en": "I know, right?",
            "vi": "Đúng rồi đó, công nhận luôn!"
          },
          {
            "en": "Yeah, it's pouring right now!",
            "vi": "Ừ, đang mưa như trút nước luôn!"
          }
        ]
      },
      {
        "pattern": "It's rainy season in [city].",
        "sentence": "It's rainy season in Saigon right now, so it rains almost every afternoon.",
        "translation": "Ở Sài Gòn đang mùa mưa nên hầu như chiều nào cũng mưa.",
        "purposeVi": "Chia sẻ thêm một nét thời tiết nơi bạn sống để kéo dài câu chuyện.",
        "purposeEn": "Share a brief detail about weather back home to keep the chat going.",
        "example": "In Saigon, it's very hot during the dry season.",
        "situation": "Cuộc trò chuyện về thời tiết đang vui và bạn muốn giới thiệu thời tiết quê mình.",
        "situationEn": "You want to keep the small talk going by mentioning your hometown.",
        "whenToUse": "Sau bước chào và nhận xét thời tiết ban đầu.",
        "whenToUseEn": "As a natural follow-up after agreeing on the current weather.",
        "explanation": "Kể 1 câu ngắn về mùa mưa/nắng ở quê hương giúp đối phương dễ hỏi tiếp về đất nước bạn.",
        "explanationEn": "Mentioning seasons back home naturally invites friendly follow-up questions.",
        "structure": "It's [rainy / dry / cold] season in [Thành phố].",
        "changeablePart": "Thay [Thành phố] bằng Saigon, Hanoi hoặc quê hương của bạn.",
        "changeablePartEn": "Replace with your city or country.",
        "alternativeWords": [
          "rainy season",
          "Saigon",
          "hot"
        ],
        "applyPrompt": "Hãy kể rằng ở Sài Gòn đang là mùa mưa.",
        "applyPromptEn": "Mention that it is rainy season in Saigon.",
        "applyTarget": "It's rainy season in Saigon.",
        "examples": [
          {
            "en": "It's rainy season in Saigon.",
            "vi": "Ở Sài Gòn đang là mùa mưa đó."
          },
          {
            "en": "It's usually very sunny where I live.",
            "vi": "Chỗ mình sống thường rất nhiều nắng."
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "What is the weather like today? Today the weather is hot.",
        "natural": "It's so hot today, huh? — I know, right?",
        "noteVi": "Cả hai đều đang đứng cùng chỗ nên không cần hỏi \"thời tiết hôm nay thế nào\"; hãy nhận xét trực tiếp và thêm \"huh?\" hoặc \"right?\" ở cuối câu.",
        "noteEn": "Comment directly on shared weather with \"huh?\" or \"right?\" instead of asking \"What is the weather like?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Trời đột ngột tạnh và có cầu vồng / nắng lên",
        "titleEn": "Sudden weather change",
        "aiOpeningLine": "Oh look—the sun just came out right after the rain! Nice weather all of a sudden, right?",
        "expectedKeywords": [
          "know",
          "right",
          "nice",
          "sun",
          "great",
          "yeah"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh really? Does it rain for long during the rainy season in Saigon?",
      "Haha, I know, right? Good thing I remembered to bring my umbrella today!",
      "At least the air feels much cooler now compared to yesterday.",
      "Looks like the rain is finally clearing up! Have a great day!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_11",
    "title": "Keeping in Touch & Making Friends",
    "titleVi": "Xin số điện thoại, mạng xã hội & giữ liên lạc",
    "slug": "keep-in-touch",
    "category": "Social & Hobbies",
    "cefrLevel": "A2",
    "icon": "📱",
    "imageUrl": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You had a great conversation with Henry, a new international friend, before he has to leave. Suggest keeping in touch, ask for his Instagram or phone number, share yours smoothly, and promise to text.",
    "contextDescriptionVi": "Bạn vừa trò chuyện rất vui với một người bạn nước ngoài tên Henry trước khi cả hai chia tay. Hãy rủ giữ liên lạc, hỏi số điện thoại hoặc Instagram/Facebook, đọc số tự nhiên và hẹn nhắn tin sau.",
    "aiRole": "New Friend (Henry)",
    "userRole": "New Friend",
    "objectives": [
      "Suggest staying connected naturally (\"Let's keep in touch!\") (Chủ động rủ giữ liên lạc)",
      "Ask for a phone number or social media (\"Can I get your number?\", \"Are you on Instagram?\") (Xin số điện thoại hoặc tài khoản mạng xã hội)",
      "Promise to reach out later using \"I'll text you!\" or \"I'll add you!\" (Hẹn nhắn tin hoặc kết bạn sau)"
    ],
    "openingMessage": "It was so fun chatting with you today! I have to head out soon, though—let's keep in touch!",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "keep in touch",
        "partOfSpeech": "Cụm động từ (Idiom)",
        "phonetic": "/kiːp ɪn tʌtʃ/",
        "meaning": "Giữ liên lạc",
        "exampleSentence": "Let's keep in touch! Are you on Instagram?",
        "exampleTranslation": "Mình giữ liên lạc nhé! Bạn có dùng Instagram không?"
      },
      {
        "wordOrPhrase": "phone number",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/foʊn ˈnʌmbər/",
        "meaning": "Số điện thoại",
        "exampleSentence": "Can I get your phone number?",
        "exampleTranslation": "Cho mình xin số điện thoại của bạn được không?"
      },
      {
        "wordOrPhrase": "Here you go",
        "partOfSpeech": "Cụm giao tiếp (Expression)",
        "phonetic": "/hɪr juː ɡoʊ/",
        "meaning": "Của bạn đây (khi đưa điện thoại hoặc đồ vật cho ai)",
        "exampleSentence": "Here you go, my Instagram is already open.",
        "exampleTranslation": "Đây nhé, mình mở sẵn trang Instagram rồi."
      },
      {
        "wordOrPhrase": "I'll text you",
        "partOfSpeech": "Câu giao tiếp (Expression)",
        "phonetic": "/aɪl tekst juː/",
        "meaning": "Mình sẽ nhắn tin cho bạn",
        "exampleSentence": "Got it! I'll text you tonight.",
        "exampleTranslation": "Lưu rồi nhé! Tối nay mình sẽ nhắn tin cho bạn."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Let's keep in touch! Can I get your number?",
        "sentence": "Let's keep in touch! Can I get your number?",
        "translation": "Mình giữ liên lạc nhé! Cho mình xin số điện thoại được không?",
        "purposeVi": "Đề nghị giữ liên lạc và xin số điện thoại ngắn gọn, tự nhiên.",
        "purposeEn": "Ask to stay in touch and exchange phone numbers.",
        "example": "Sure! Can I get your number before you go?",
        "situation": "Cuộc trò chuyện kết thúc vui vẻ và bạn muốn giữ liên hệ với đối phương.",
        "situationEn": "Your new friend is about to leave and you want to swap contacts.",
        "whenToUse": "Trước khi chia tay một người bạn mới quen.",
        "whenToUseEn": "At the end of a friendly meetup.",
        "explanation": "Thay vì nói dài \"Could you give me your phone number?\", ngoài đời nói gọn \"Can I get your number?\". Khi đọc số điện thoại, số 0 đọc là \"oh\".",
        "explanationEn": "\"Can I get your number?\" is short and natural; remember to read digit 0 as \"oh\" when dictating phone numbers.",
        "structure": "Let's keep in touch! Can I get your number?",
        "changeablePart": "Có thể đổi \"number\" thành \"Instagram\" hoặc \"email\".",
        "changeablePartEn": "Swap \"number\" with \"Instagram\" or \"WhatsApp\".",
        "alternativeWords": [
          "keep in touch",
          "your number",
          "Instagram"
        ],
        "applyPrompt": "Hãy nói \"Mình giữ liên lạc nhé\" và xin số điện thoại của Henry.",
        "applyPromptEn": "Suggest keeping in touch and ask for Henry's number.",
        "applyTarget": "Let's keep in touch! Can I get your number?",
        "examples": [
          {
            "en": "Let's keep in touch! Can I get your number?",
            "vi": "Giữ liên lạc nhé! Cho mình xin số của bạn nhé?"
          },
          {
            "en": "It's oh nine one two...",
            "vi": "Số mình là không chín một hai..."
          }
        ]
      },
      {
        "pattern": "Are you on [Instagram / Facebook]? / Do you have [app]?",
        "sentence": "Are you on Instagram? Do you have Facebook?",
        "translation": "Bạn có dùng Instagram không? Bạn có Facebook không?",
        "purposeVi": "Hỏi tài khoản mạng xã hội để kết bạn nhanh.",
        "purposeEn": "Ask which social media platforms someone uses.",
        "example": "What's your Instagram?",
        "situation": "Bạn muốn xin tài khoản Instagram của Henry để dễ nhắn tin và xem ảnh.",
        "situationEn": "You want to add Henry on Instagram.",
        "whenToUse": "Khi muốn kết nối qua mạng xã hội thay vì chỉ số điện thoại.",
        "whenToUseEn": "When exchanging social media handles.",
        "explanation": "Với mạng xã hội, dùng giới từ \"on\": \"Are you on Instagram?\" hoặc hỏi thẳng \"What's your Instagram?\".",
        "explanationEn": "Use \"Are you on + [platform]?\" or \"Do you have + [platform]?\".",
        "structure": "Are you on + [Mạng xã hội]? / Do you have + [Ứng dụng]?",
        "changeablePart": "Thay bằng Instagram, Facebook, Zalo, WhatsApp...",
        "changeablePartEn": "Swap with Instagram, Facebook, WhatsApp...",
        "alternativeWords": [
          "Instagram",
          "Facebook",
          "WhatsApp"
        ],
        "applyPrompt": "Hãy hỏi Henry xem anh ấy có dùng Instagram không.",
        "applyPromptEn": "Ask Henry if he is on Instagram.",
        "applyTarget": "Are you on Instagram?",
        "examples": [
          {
            "en": "Are you on Instagram?",
            "vi": "Bạn có dùng Instagram không?"
          },
          {
            "en": "What's your Instagram?",
            "vi": "Nick Instagram của bạn là gì thế?"
          }
        ]
      },
      {
        "pattern": "Here you go. / I'll text you! / I'll add you!",
        "sentence": "Here you go! I'll add you and text you later.",
        "translation": "Đây nhé! Mình sẽ kết bạn và nhắn tin cho bạn sau nha.",
        "purposeVi": "Đưa tài khoản/điện thoại và hẹn chủ động nhắn tin hoặc kết bạn.",
        "purposeEn": "Share your contact and promise to text or add them.",
        "example": "Sure! I'll text you this weekend.",
        "situation": "Sau khi bạn và Henry trao đổi xong số hoặc Instagram.",
        "situationEn": "Right after exchanging contact handles.",
        "whenToUse": "Ngay khi kết thúc việc lưu số / kết bạn.",
        "whenToUseEn": "After saving someone's number or handle.",
        "explanation": "Khi mở sẵn tài khoản trên điện thoại đưa cho bạn xem, nói \"Here you go.\", rồi kết bằng \"I'll text you!\" hoặc \"I'll add you!\".",
        "explanationEn": "Say \"Here you go\" when showing your phone screen, and close with \"I'll text you!\" or \"I'll add you!\".",
        "structure": "[Sure / Here you go]! [I'll text you / I'll add you]!",
        "changeablePart": "Dùng \"text\" cho nhắn tin và \"add\" cho kết bạn.",
        "changeablePartEn": "Use \"text\" for messaging and \"add\" for adding on social media.",
        "alternativeWords": [
          "Here you go",
          "I'll text you!",
          "I'll add you!"
        ],
        "applyPrompt": "Hãy nói bạn sẽ kết bạn và nhắn tin cho Henry sau nhé.",
        "applyPromptEn": "Tell Henry you will add and text him.",
        "applyTarget": "Here you go! I'll text you!",
        "examples": [
          {
            "en": "I'll text you!",
            "vi": "Mình sẽ nhắn tin cho bạn!"
          },
          {
            "en": "I'll add you on Instagram!",
            "vi": "Mình sẽ kết bạn Instagram với bạn nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Could you give me your phone number? Zero nine one two...",
        "natural": "Can I get your number? Oh nine one two...",
        "noteVi": "Khi đọc số điện thoại bằng tiếng Anh, hãy đọc từng số một và đọc số 0 là \"oh\".",
        "noteEn": "Say \"Can I get your number?\" and pronounce digit 0 as \"oh\" when reading phone numbers aloud."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Không tìm thấy tên tài khoản nên chuyển sang xin số",
        "titleEn": "Handle not found; switch to phone number",
        "aiOpeningLine": "Hmm, my phone signal is weak so Instagram isn't loading! Can I get your phone number instead? You can read it digit by digit!",
        "expectedKeywords": [
          "oh",
          "nine",
          "number",
          "here",
          "text"
        ]
      }
    ],
    "fallbackReplies": [
      "Of course! I'm on Instagram—my handle is @henry.travels. What's yours?",
      "Oh nice, I found you! Here you go, want my phone number too just in case?",
      "Awesome, I've saved your contact! I'll text you when we plan the weekend meetup.",
      "I'll add you right away! Take care and see you soon!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_12",
    "title": "Asking for Help Politely",
    "titleVi": "Nhờ người xung quanh giúp đỡ bằng \"Can / Could you...\"",
    "slug": "asking-for-help",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "📸",
    "imageUrl": "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are sightseeing and want someone nearby to take a photo for you, open a heavy door, or help hold your bag for a moment. Use \"Can you...?\" and \"Could you..., please?\" naturally.",
    "contextDescriptionVi": "Bạn đang đi du lịch và cần nhờ một người đứng cạnh chụp giúp tấm hình, mở giúp cửa hoặc cầm giúp chiếc túi một lát. Hãy thực hành cấu trúc \"Can/Could you + [việc cần nhờ]?\" thật lịch sự.",
    "aiRole": "Friendly Traveler (Henry)",
    "userRole": "Traveler",
    "objectives": [
      "Ask for general or specific help naturally using \"Can you + [verb]?\" (Nhờ giúp một việc cụ thể bằng \"Can you...?\")",
      "Upgrade politeness with \"Could you..., please?\" (Tăng độ lịch sự với \"Could you..., please?\")",
      "Respond graciously when helping or thanking someone (Đáp lại bằng \"Sure / No problem\" và cảm ơn bằng \"Thanks a lot!\")"
    ],
    "openingMessage": "Whoa, that suitcase looks pretty heavy! Hi there—you're heading up the stairs too?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "help me",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/help miː/",
        "meaning": "Giúp đỡ tôi",
        "exampleSentence": "Excuse me, can you help me for a second?",
        "exampleTranslation": "Xin lỗi, bạn có thể giúp mình một chút được không?"
      },
      {
        "wordOrPhrase": "take a photo",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/teɪk ə ˈfoʊtoʊ/",
        "meaning": "Chụp ảnh",
        "exampleSentence": "Can you take a photo for us?",
        "exampleTranslation": "Bạn chụp giúp tụi mình một tấm hình được không?"
      },
      {
        "wordOrPhrase": "hold my bag",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/hoʊld maɪ bæɡ/",
        "meaning": "Cầm giúp túi của tôi",
        "exampleSentence": "Could you hold my bag for a moment, please?",
        "exampleTranslation": "Bạn cầm giúp mình cái túi một lát được không?"
      },
      {
        "wordOrPhrase": "open the door",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/ˈoʊpən ðə dɔːr/",
        "meaning": "Mở cửa",
        "exampleSentence": "Could you open the door, please? My hands are full.",
        "exampleTranslation": "Bạn mở giúp mình cánh cửa với được không? Tay mình đang bận quá."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Can you help me? / Can you + [verb]?",
        "sentence": "Can you take a photo for us?",
        "translation": "Bạn chụp giúp tụi mình một tấm hình nhé?",
        "purposeVi": "Nhờ ai đó làm giúp một việc cụ thể thật ngắn gọn, dễ nhớ.",
        "purposeEn": "Ask someone for a specific favor concisely.",
        "example": "Can you open the door?",
        "situation": "Bạn đi du lịch đến một cảnh đẹp và muốn nhờ người bên cạnh chụp ảnh hoặc mở cửa.",
        "situationEn": "You want a passerby to take your photo or open a door.",
        "whenToUse": "Khi nhờ những việc nhỏ hằng ngày.",
        "whenToUseEn": "For quick everyday favors.",
        "explanation": "Thay vì câu sách vở rất dài \"Excuse me, would you mind helping me?\", chỉ cần nói \"Can you + [việc muốn nhờ]?\".",
        "explanationEn": "Use the simple formula \"Can you + [action]?\" instead of overly wordy textbook requests.",
        "structure": "Can you + [Động từ / Việc muốn nhờ]?",
        "changeablePart": "Thay [Việc muốn nhờ] bằng help me, take a photo for us, open the door...",
        "changeablePartEn": "Swap the action: help me, take a photo for us, hold this bag...",
        "alternativeWords": [
          "help me",
          "take a photo for us",
          "open the door"
        ],
        "applyPrompt": "Bạn muốn nhờ người bên cạnh chụp giúp một tấm ảnh kỷ niệm.",
        "applyPromptEn": "Ask someone nearby to take a photo for you.",
        "applyTarget": "Can you take a photo for us?",
        "examples": [
          {
            "en": "Can you take a photo for us?",
            "vi": "Chụp giúp tụi mình một tấm hình nhé?"
          },
          {
            "en": "Can you help me?",
            "vi": "Bạn có thể giúp mình không?"
          }
        ]
      },
      {
        "pattern": "Could you + [verb], please?",
        "sentence": "Could you hold my bag, please?",
        "translation": "Bạn vui lòng cầm giúp mình cái túi được không?",
        "purposeVi": "Nhờ vả một cách lịch sự và mềm mỏng hơn bằng \"Could you..., please?\".",
        "purposeEn": "Make a polite request using \"Could you..., please?\".",
        "example": "Could you help me, please?",
        "situation": "Bạn cần buộc dây giày hoặc tìm vé nên muốn nhờ Henry cầm giúp chiếc túi.",
        "situationEn": "You need both hands free and ask Henry to hold your bag.",
        "whenToUse": "Khi nhờ người lạ hoặc đồng nghiệp một cách lịch sự.",
        "whenToUseEn": "When politely asking a stranger or acquaintance for help.",
        "explanation": "Mẹo nhỏ: đổi \"Can\" thành \"Could\" và thêm \"please\" ở cuối câu sẽ nghe lịch sự, trang nhã hơn ngay lập tức.",
        "explanationEn": "Upgrade \"Can\" to \"Could\" and add \"please\" at the end for instant politeness.",
        "structure": "Could you + [Động từ / Việc cần nhờ], please?",
        "changeablePart": "Thay [Việc cần nhờ] bằng hold my bag, help me, open the door...",
        "changeablePartEn": "Swap action with hold my bag, help me, pass the water...",
        "alternativeWords": [
          "hold my bag",
          "help me",
          "take a picture"
        ],
        "applyPrompt": "Hãy nhờ Henry cầm giúp chiếc túi một lát thật lịch sự.",
        "applyPromptEn": "Politely ask Henry to hold your bag.",
        "applyTarget": "Could you hold my bag, please?",
        "examples": [
          {
            "en": "Could you hold my bag, please?",
            "vi": "Bạn cầm giúp mình cái túi được không ạ?"
          },
          {
            "en": "Could you help me, please?",
            "vi": "Bạn giúp mình một chút được không ạ?"
          }
        ]
      },
      {
        "pattern": "Sure! No problem! / Thanks a lot!",
        "sentence": "Thanks a lot! That really helped.",
        "translation": "Cảm ơn nhiều lắm! Giúp ích cho mình nhiều thật đó.",
        "purposeVi": "Đáp nhận sự sẵn lòng hoặc nói lời cảm ơn ngay sau khi được giúp đỡ.",
        "purposeEn": "Thank someone warmly right after they help you.",
        "example": "Sure, no problem! — Thanks a lot!",
        "situation": "Người bạn vừa giúp bạn chụp ảnh hoặc xách túi xong.",
        "situationEn": "Henry finishes helping you with your bag or photo.",
        "whenToUse": "Ngay sau khi nhận được sự giúp đỡ.",
        "whenToUseEn": "Right after someone finishes doing you a favor.",
        "explanation": "Luôn nhớ nói \"Thanks a lot!\" sau khi người ta nói \"Sure!\" / \"No problem!\" để giữ thiện cảm.",
        "explanationEn": "Always close a favor warmly with \"Thanks a lot!\".",
        "structure": "Sure! No problem! | Thanks a lot!",
        "changeablePart": "Có thể nói thêm \"I appreciate it!\" nếu muốn nhấn mạnh.",
        "changeablePartEn": "Optionally add \"Thank you so much!\".",
        "alternativeWords": [
          "Thanks a lot!",
          "Sure!",
          "No problem!"
        ],
        "applyPrompt": "Hãy cảm ơn Henry sau khi anh ấy giúp bạn xong.",
        "applyPromptEn": "Thank Henry warmly for helping you.",
        "applyTarget": "Thanks a lot!",
        "examples": [
          {
            "en": "Thanks a lot!",
            "vi": "Cảm ơn bạn nhiều lắm!"
          },
          {
            "en": "Sure! No problem at all!",
            "vi": "Chắc chắn rồi! Không vấn đề gì!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Excuse me, would you mind helping me carry this bag?",
        "natural": "Could you hold my bag, please?",
        "noteVi": "Ngoài đời ưu tiên câu ngắn \"Can you + việc cần nhờ?\" hoặc lịch sự hơn thì dùng \"Could you..., please?\".",
        "noteEn": "Prefer concise \"Can you...\" or polite \"Could you..., please?\" over stiff textbook structures."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Chụp thêm 1 tấm ngang nữa nhé",
        "titleEn": "Asking for one more shot",
        "aiOpeningLine": "Sure, no problem! Wait—one person blinked in that shot. Would you like me to take one more photo from this angle?",
        "expectedKeywords": [
          "yes",
          "please",
          "could",
          "one more",
          "thanks",
          "lot"
        ]
      }
    ],
    "fallbackReplies": [
      "Sure, no problem! Happy to hold your bag for a minute.",
      "Of course! Smile—one, two, three... Got it! Want to check if it looks good?",
      "Anytime! Is there anything else I can help you with?",
      "No problem at all! Have a great time sightseeing!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_13",
    "title": "Saying No Politely",
    "titleVi": "Từ chối lời mời, mời thêm món thật khéo léo",
    "slug": "polite-refusal",
    "category": "Daily Life",
    "cefrLevel": "A2",
    "icon": "🙅",
    "imageUrl": "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "Your friend Henry keeps offering more coffee, snacks, and an evening hangout, but you are full and busy tonight. Decline politely using \"No, thanks\", \"I'm good, thanks\", and \"I'd love to, but I can't. Maybe next time!\".",
    "contextDescriptionVi": "Henry nhiệt tình mời bạn uống thêm cà phê, ăn bánh và rủ đi chơi tối nay, nhưng bạn đã đủ rồi và đang bận. Hãy từ chối khéo mà vẫn thân thiện, giữ thiện cảm bằng \"I'm good, thanks\" hay \"Maybe next time!\".",
    "aiRole": "Generous Friend (Henry)",
    "userRole": "Guest",
    "objectives": [
      "Decline extra food or drinks politely without sounding blunt (\"No, thanks.\", \"I'm good, thanks.\") (Từ chối lịch sự khi được mời thêm)",
      "Refuse an invitation kindly using \"I'd love to, but I can't.\" (Từ chối khéo lời rủ đi chơi vì bận)",
      "Leave the door open warmly with \"Maybe next time!\" (Hẹn dịp khác để giữ thiện cảm)"
    ],
    "openingMessage": "Here, sit down! Would you like more coffee or another piece of cake?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "No, thanks",
        "partOfSpeech": "Cụm từ chối (Expression)",
        "phonetic": "/noʊ θæŋks/",
        "meaning": "Không, cảm ơn nhé (lịch sự hơn nói mỗi \"No!\")",
        "exampleSentence": "More coffee? — No, thanks.",
        "exampleTranslation": "Uống thêm cà phê nhé? — Không, cảm ơn bạn."
      },
      {
        "wordOrPhrase": "I'm good, thanks",
        "partOfSpeech": "Cụm từ chối (Expression)",
        "phonetic": "/aɪm ɡʊd θæŋks/",
        "meaning": "Mình ổn rồi / Không cần thêm đâu, cảm ơn nhé",
        "exampleSentence": "Want another slice? — I'm good, thanks!",
        "exampleTranslation": "Thêm một miếng nhé? — Mình đủ rồi, cảm ơn nha!"
      },
      {
        "wordOrPhrase": "I'd love to, but I can't",
        "partOfSpeech": "Mẫu câu từ chối lời mời (Expression)",
        "phonetic": "/aɪd lʌv tuː bʌt aɪ kænt/",
        "meaning": "Mình rất muốn đi, nhưng mình không đi được rồi",
        "exampleSentence": "I'd love to, but I can't tonight. I have a deadline.",
        "exampleTranslation": "Mình rất muốn đi, nhưng tối nay không được rồi. Mình có hạn chót công việc."
      },
      {
        "wordOrPhrase": "Maybe next time",
        "partOfSpeech": "Cụm hẹn lại (Expression)",
        "phonetic": "/ˈmeɪbi nekst taɪm/",
        "meaning": "Để lần sau nhé!",
        "exampleSentence": "I'm busy tonight—maybe next time!",
        "exampleTranslation": "Tối nay mình bận rồi — để lần sau nhé!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'm good, thanks. / No, thanks.",
        "sentence": "I'm good, thanks.",
        "translation": "Mình đủ rồi, cảm ơn nhé.",
        "purposeVi": "Từ chối thêm đồ ăn, đồ uống hoặc tờ rơi một cách tự nhiên, không bị cộc lốc.",
        "purposeEn": "Politely turn down extra drinks, food, or offers.",
        "example": "More coffee? — No, thanks. I had enough.",
        "situation": "Henry cầm bình cà phê mời bạn rót thêm một ly nữa.",
        "situationEn": "Henry offers to pour you another cup of coffee.",
        "whenToUse": "Khi muốn từ chối món được mời thêm hoặc nhân viên chào hàng.",
        "whenToUseEn": "When offered refills or extra items you do not want.",
        "explanation": "Chỉ nói \"No!\" sẽ bị cộc. Thêm 1 chữ thành \"No, thanks.\" hoặc nói \"I'm good, thanks\" (= mình ổn, không cần thêm) nghe cực kỳ tự nhiên.",
        "explanationEn": "Say \"No, thanks.\" or \"I'm good, thanks.\" (\"I have enough\") instead of a blunt \"No!\".",
        "structure": "[No, thanks / I'm good, thanks].",
        "changeablePart": "Chọn một trong hai cụm đều rất tự nhiên.",
        "changeablePartEn": "Use either expression smoothly.",
        "alternativeWords": [
          "No, thanks",
          "I'm good, thanks"
        ],
        "applyPrompt": "Henry mời thêm cà phê nhưng bạn uống đủ rồi. Hãy từ chối khéo.",
        "applyPromptEn": "Henry offers more coffee; decline politely.",
        "applyTarget": "I'm good, thanks.",
        "examples": [
          {
            "en": "I'm good, thanks.",
            "vi": "Mình đủ rồi, cảm ơn nhé."
          },
          {
            "en": "No, thanks. That was delicious though!",
            "vi": "Không, cảm ơn. Cơ mà ngon lắm!"
          }
        ]
      },
      {
        "pattern": "I'd love to, but I can't. Maybe next time!",
        "sentence": "I'd love to, but I can't tonight. Maybe next time!",
        "translation": "Mình rất muốn đi, nhưng tối nay không được rồi. Để lần sau nhé!",
        "purposeVi": "Từ chối lời rủ đi chơi mà vẫn cho thấy bạn trân trọng lời mời.",
        "purposeEn": "Decline a hangout invitation kindly while keeping future plans open.",
        "example": "I'd love to, but I have to finish some work. Maybe next time!",
        "situation": "Henry rủ bạn tối nay đi xem phim hoặc ăn tối cùng nhóm bạn.",
        "situationEn": "Henry invites you out tonight, but you already have plans.",
        "whenToUse": "Khi bận và muốn từ chối lời rủ đi chơi một cách lịch sự.",
        "whenToUseEn": "When turning down an invitation because you are busy.",
        "explanation": "Mở đầu bằng \"I'd love to...\" thể hiện sự hào hứng, rồi nối \"...but I can't\" và chốt bằng \"Maybe next time!\" để giữ cơ hội cho lần sau.",
        "explanationEn": "\"I'd love to, but I can't\" softens the refusal, and \"Maybe next time!\" keeps the friendship warm.",
        "structure": "I'd love to, but I can't (+ lý do ngắn). Maybe next time!",
        "changeablePart": "Có thể thêm lý do ngắn như \"I'm busy tonight\" hoặc giữ ngắn gọn.",
        "changeablePartEn": "Optionally add a short reason like \"I have work\".",
        "alternativeWords": [
          "I'd love to, but I can't",
          "Maybe next time!"
        ],
        "applyPrompt": "Bạn bận tối nay nên không đi chơi được. Hãy từ chối khéo và hẹn lần sau.",
        "applyPromptEn": "Decline Henry's invitation politely and say \"Maybe next time!\".",
        "applyTarget": "I'd love to, but I can't. Maybe next time!",
        "examples": [
          {
            "en": "I'd love to, but I can't. Maybe next time!",
            "vi": "Mình rất muốn, nhưng không đi được. Để lần sau nhé!"
          },
          {
            "en": "Sorry, I'm busy tonight—maybe next time!",
            "vi": "Xin lỗi tối nay mình bận rồi — để lần sau nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "No, I do not want it.",
        "natural": "No, thanks. / I'm good, thanks.",
        "noteVi": "Ngoài giao tiếp hàng ngày, \"I'm good\" sau lời mời không phải là \"tôi khỏe\", mà có nghĩa là \"tôi ổn rồi, không cần thêm đâu\".",
        "noteEn": "When offered food or help, \"I'm good, thanks\" means \"I have enough, no thank you\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bạn nhiệt tình mời đi chơi cuối tuần ngay lúc đó",
        "titleEn": "Persistent friendly invitation",
        "aiOpeningLine": "Got it, no problem! Wait—a few of us are going to the night market tonight at 8. Want to come with us?",
        "expectedKeywords": [
          "love",
          "but",
          "can't",
          "next",
          "time",
          "busy",
          "sorry"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh, alright! At least have a bottle of water for the road—no?",
      "Fair enough! By the way, we're grabbing dinner with some friends tonight. Wanna join us?",
      "Totally understand! Definitely maybe next time then!",
      "Have a relaxing evening and catch up soon!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_14",
    "title": "Checking On a Friend",
    "titleVi": "Hỏi thăm & an ủi tinh tế khi bạn bè buồn, mệt",
    "slug": "checking-on-someone",
    "category": "Social & Hobbies",
    "cefrLevel": "A2",
    "icon": "🫂",
    "imageUrl": "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "Your friend Henry is sitting quietly looking upset. Check on him gently using \"Are you okay?\", \"What happened?\", or \"What's wrong?\", and comfort him with \"Don't worry\", \"It's okay\", and \"I'm here for you\".",
    "contextDescriptionVi": "Người bạn nước ngoài tên Henry đang ngồi im lặng với vẻ mặt buồn. Hãy mở lời hỏi thăm nhẹ nhàng và nói lời động viên ấm áp để an ủi anh ấy.",
    "aiRole": "Upset Friend (Henry)",
    "userRole": "Supportive Friend",
    "objectives": [
      "Open gently with \"Are you okay?\", \"What happened?\", or \"What's wrong?\" (Mở lời hỏi thăm nhẹ nhàng)",
      "Avoid harsh phrasing like \"What's wrong with you?\" (Tránh cách hỏi nặng nề dễ gây hiểu nhầm)",
      "Offer warm reassurance with \"Don't worry\", \"It's okay\", and \"I'm here for you\" (An ủi, động viên chân thành)"
    ],
    "openingMessage": "(Sighs quietly and looks down...) Hey... Sorry, I just had a really bad day today.",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "Are you okay?",
        "partOfSpeech": "Câu hỏi thăm (Question)",
        "phonetic": "/ɑːr juː oʊˈkeɪ/",
        "meaning": "Bạn ổn không?",
        "exampleSentence": "Hey Henry, are you okay? You look a bit tired.",
        "exampleTranslation": "Này Henry, bạn ổn không? Trông bạn hơi mệt đấy."
      },
      {
        "wordOrPhrase": "What happened?",
        "partOfSpeech": "Câu hỏi (Question)",
        "phonetic": "/wʌt ˈhæpənd/",
        "meaning": "Có chuyện gì xảy ra vậy?",
        "exampleSentence": "I'm sorry to hear that. What happened?",
        "exampleTranslation": "Mình rất tiếc khi nghe vậy. Đã có chuyện gì thế?"
      },
      {
        "wordOrPhrase": "What's wrong?",
        "partOfSpeech": "Câu hỏi (Question)",
        "phonetic": "/wʌts rɒŋ/",
        "meaning": "Có chuyện gì vậy? (nhẹ nhàng hơn \"What's wrong with you?\")",
        "exampleSentence": "You seem quiet today—what's wrong?",
        "exampleTranslation": "Hôm nay trông bạn trầm quá — có chuyện gì vậy?"
      },
      {
        "wordOrPhrase": "I'm here for you",
        "partOfSpeech": "Câu động viên (Expression)",
        "phonetic": "/aɪm hɪr fɔːr juː/",
        "meaning": "Có mình ở đây bên cạnh bạn mà",
        "exampleSentence": "Don't worry, it's okay. I'm here for you.",
        "exampleTranslation": "Đừng lo nhé, không sao đâu. Có mình ở đây với bạn mà."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Are you okay? / What happened? / What's wrong?",
        "sentence": "Are you okay? What happened?",
        "translation": "Bạn ổn không? Có chuyện gì xảy ra vậy?",
        "purposeVi": "Mở lời hỏi thăm khi thấy bạn bè buồn bã hoặc gặp rắc rối.",
        "purposeEn": "Check gently on someone who seems upset or stressed.",
        "example": "You look down today. What's wrong?",
        "situation": "Henry vừa thở dài nói hôm nay anh ấy có một ngày rất tệ.",
        "situationEn": "Henry looks down and says he had a rough day.",
        "whenToUse": "Khi thấy người đối diện buồn, mệt hoặc gặp chuyện không vui.",
        "whenToUseEn": "When noticing a friend seems upset or exhausted.",
        "explanation": "Hỏi \"What's wrong?\" thay vì \"What's wrong with you?\" — bỏ hai chữ \"with you\" để câu nghe cảm thông chứ không bị giống trách móc.",
        "explanationEn": "Always drop \"with you\": say \"What's wrong?\" or \"What happened?\" to sound caring, not accusatory.",
        "structure": "Are you okay? | [What happened / What's wrong]?",
        "changeablePart": "Kết hợp 1 câu hỏi tình trạng + 1 câu hỏi lý do.",
        "changeablePartEn": "Combine a gentle check-in with \"What happened?\".",
        "alternativeWords": [
          "Are you okay?",
          "What happened?",
          "What's wrong?"
        ],
        "applyPrompt": "Henry nói \"I had a bad day\". Hãy hỏi thăm xem anh ấy có ổn không và chuyện gì đã xảy ra.",
        "applyPromptEn": "Ask Henry if he is okay and what happened.",
        "applyTarget": "Are you okay? What happened?",
        "examples": [
          {
            "en": "Are you okay? What happened?",
            "vi": "Bạn ổn không? Đã có chuyện gì thế?"
          },
          {
            "en": "Hey, what's wrong? Want to talk about it?",
            "vi": "Này, có chuyện gì thế? Muốn kể cho mình nghe không?"
          }
        ]
      },
      {
        "pattern": "Don't worry. / It's okay. / I'm here for you.",
        "sentence": "Don't worry, it's okay. I'm here for you.",
        "translation": "Đừng lo nhé, rồi mọi chuyện sẽ ổn thôi. Có mình ở đây bên bạn mà.",
        "purposeVi": "Trấn an và mang lại sự ấm áp khi bạn bè chia sẻ nỗi buồn.",
        "purposeEn": "Reassure and comfort a friend going through a tough moment.",
        "example": "It's okay, everyone makes mistakes. I'm here for you.",
        "situation": "Sau khi Henry kể về rắc rối trong công việc hoặc thi trượt.",
        "situationEn": "After Henry explains why he is feeling down.",
        "whenToUse": "Khi muốn an ủi và lắng nghe người khác.",
        "whenToUseEn": "When offering emotional support to a friend.",
        "explanation": "Ba câu ngắn \"Don't worry.\", \"It's okay.\", \"I'm here for you.\" rất dễ nói nhưng truyền tải sự quan tâm chân thành.",
        "explanationEn": "Simple, warm lines like \"I'm here for you\" mean a lot when comforting someone.",
        "structure": "Don't worry. It's okay. I'm here for you.",
        "changeablePart": "Có thể ghép thêm \"Tomorrow will be better\" nếu muốn.",
        "changeablePartEn": "Keep it sincere and reassuring.",
        "alternativeWords": [
          "Don't worry",
          "It's okay",
          "I'm here for you"
        ],
        "applyPrompt": "Hãy nói lời an ủi \"Đừng lo, không sao đâu, có mình ở đây mà\" với Henry.",
        "applyPromptEn": "Comfort Henry using \"Don't worry\", \"It's okay\", and \"I'm here for you\".",
        "applyTarget": "Don't worry, it's okay. I'm here for you.",
        "examples": [
          {
            "en": "Don't worry, it's okay. I'm here for you.",
            "vi": "Đừng lo, không sao đâu. Có mình ở đây bên bạn mà."
          },
          {
            "en": "I'm sorry you had a bad day. Take it easy!",
            "vi": "Tiếc quá hôm nay bạn gặp chuyện buồn. Thư giãn chút nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "What is wrong with you?",
        "natural": "Are you okay? What's wrong?",
        "noteVi": "Cẩn thận câu \"What's wrong with you?\" nghe khá gay gắt giống như \"Bạn bị làm sao vậy hả?\". Hãy bỏ \"with you\" chỉ nói \"What's wrong?\" hoặc \"What happened?\".",
        "noteEn": "Never say \"What's wrong with you?\" to comfort someone; drop \"with you\" and use \"What's wrong?\" or \"What happened?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Bạn lo lắng mình làm hỏng dự án nhóm",
        "titleEn": "Friend worries about a mistake at work",
        "aiOpeningLine": "Thanks for asking... I missed an important email at work today, and I feel awful about it. Do you think I messed everything up?",
        "expectedKeywords": [
          "worry",
          "okay",
          "here",
          "for",
          "you",
          "fine",
          "better"
        ]
      }
    ],
    "fallbackReplies": [
      "Thank you for asking... I just got stuck in traffic for two hours and missed an important meeting.",
      "Hearing that really helps, honestly. Thank you for listening to me.",
      "Yeah, you're right—I shouldn't be too hard on myself. I'll sort it out tomorrow morning.",
      "I'm really glad you're here for me. Let's grab something warm to drink!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_15",
    "title": "Congratulations & Good Luck",
    "titleVi": "Chúc mừng tin vui & chúc may mắn đầy nhiệt huyết",
    "slug": "congratulations-and-good-luck",
    "category": "Social & Hobbies",
    "cefrLevel": "A1",
    "icon": "🎉",
    "imageUrl": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "Your friend Henry just landed a new job, and another friend has an upcoming interview and birthday. Celebrate warmly with \"Congratulations!\", \"You deserve it!\", \"Happy birthday!\", \"Good luck!\", and \"You can do it!\".",
    "contextDescriptionVi": "Henry vừa báo tin vui đậu việc mới, và sắp tới lại có buổi thử việc quan trọng. Hãy chúc mừng thật nhiệt tình thay vì chỉ nói \"Good!\", đồng thời thực hành chúc sinh nhật và chúc may mắn đúng chuẩn bản xứ.",
    "aiRole": "Excited Friend (Henry)",
    "userRole": "Friend",
    "objectives": [
      "Celebrate good news warmly (\"Congratulations!\", \"Congrats!\", \"You deserve it!\") (Chúc mừng tin vui thật nhiệt tình, nhớ âm cuối -s)",
      "Give natural birthday wishes (\"Happy birthday!\") instead of stiff phrasing (Chúc mừng sinh nhật ngắn gọn, tự nhiên)",
      "Encourage someone before a test or interview (\"Good luck!\", \"You can do it!\") (Chúc may mắn và tiếp thêm động lực)"
    ],
    "openingMessage": "Guess what?! I finally got a new job at that design studio!",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "Congratulations",
        "partOfSpeech": "Thán từ (Interjection)",
        "phonetic": "/kənˌɡrætʃəˈleɪʃnz/",
        "meaning": "Chúc mừng nhé! (nhớ luôn có chữ \"s\" ở cuối)",
        "exampleSentence": "Congratulations on getting your new job!",
        "exampleTranslation": "Chúc mừng bạn đã nhận được công việc mới nhé!"
      },
      {
        "wordOrPhrase": "You deserve it",
        "partOfSpeech": "Câu khen tặng (Expression)",
        "phonetic": "/juː dɪˈzɜːrv ɪt/",
        "meaning": "Bạn hoàn toàn xứng đáng với điều đó mà!",
        "exampleSentence": "You worked so hard—you deserve it!",
        "exampleTranslation": "Bạn đã cố gắng nhiều lắm — hoàn toàn xứng đáng luôn!"
      },
      {
        "wordOrPhrase": "Good luck",
        "partOfSpeech": "Cụm chúc mừng (Expression)",
        "phonetic": "/ɡʊd lʌk/",
        "meaning": "Chúc may mắn nhé!",
        "exampleSentence": "Good luck on your big day tomorrow!",
        "exampleTranslation": "Chúc bạn may mắn vào ngày quan trọng mai nhé!"
      },
      {
        "wordOrPhrase": "You can do it",
        "partOfSpeech": "Câu khích lệ (Expression)",
        "phonetic": "/juː kæn duː ɪt/",
        "meaning": "Bạn chắc chắn làm được mà!",
        "exampleSentence": "Don't be nervous—you can do it!",
        "exampleTranslation": "Đừng hồi hộp nha — bạn làm được mà!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Congratulations! You deserve it!",
        "sentence": "Congratulations! You deserve it!",
        "translation": "Chúc mừng nhé! Bạn hoàn toàn xứng đáng mà!",
        "purposeVi": "Chia vui nồng nhiệt khi ai đó thi đậu, có việc mới hoặc thăng chức.",
        "purposeEn": "Celebrate someone's good news with enthusiasm.",
        "example": "Congrats! You worked so hard, you deserve it!",
        "situation": "Henry vừa khoe anh ấy mới được nhận vào công việc mơ ước.",
        "situationEn": "Henry just shared exciting news about getting a new job.",
        "whenToUse": "Khi bạn bè, đồng nghiệp có thành tích hoặc tin vui.",
        "whenToUseEn": "When hearing about a promotion, new job, or passing an exam.",
        "explanation": "Chỉ nói \"Good!\" sẽ hơi lạnh lùng. Dùng \"Congratulations!\" (nhớ chữ -s cuối) hoặc nói gọn \"Congrats!\", rồi thêm \"You deserve it!\".",
        "explanationEn": "\"Good!\" feels cold; always use \"Congratulations!\" (with the final -s) or \"Congrats!\" plus \"You deserve it!\".",
        "structure": "[Congratulations! / Congrats!] You deserve it!",
        "changeablePart": "Dùng \"Congrats!\" với bạn thân; \"Congratulations!\" cho mọi tình huống.",
        "changeablePartEn": "Use \"Congrats!\" with close friends or \"Congratulations!\" anytime.",
        "alternativeWords": [
          "Congratulations!",
          "Congrats!",
          "You deserve it!"
        ],
        "applyPrompt": "Henry khoe \"I got a new job!\". Hãy chúc mừng anh ấy thật nhiệt tình.",
        "applyPromptEn": "Congratulate Henry enthusiastically on his new job.",
        "applyTarget": "Congratulations! You deserve it!",
        "examples": [
          {
            "en": "Congratulations! You deserve it!",
            "vi": "Chúc mừng nhé! Bạn xứng đáng mà!"
          },
          {
            "en": "Congrats! I'm so happy for you!",
            "vi": "Chúc mừng nha! Mình mừng cho bạn quá!"
          }
        ]
      },
      {
        "pattern": "Good luck! You can do it!",
        "sentence": "Good luck! You can do it!",
        "translation": "Chúc may mắn nhé! Bạn làm được mà!",
        "purposeVi": "Động viên, tiếp thêm sự tự tin cho người sắp thi hoặc sắp đi làm ngày đầu.",
        "purposeEn": "Wish someone luck and boost their confidence before a challenge.",
        "example": "Happy birthday and good luck with your first week!",
        "situation": "Bạn của bạn sắp bước vào ngày đầu nhận việc hoặc buổi phỏng vấn quan trọng.",
        "situationEn": "Your friend is nervous about an upcoming interview or first day.",
        "whenToUse": "Trước các cột mốc thử thách như thi cử, phỏng vấn, ngày đầu đi làm.",
        "whenToUseEn": "Right before exams, interviews, or big presentations.",
        "explanation": "Kết hợp \"Good luck!\" với \"You can do it!\" giúp người nghe cảm thấy cực kỳ được tiếp sức. Chúc sinh nhật chỉ cần ngắn gọn \"Happy birthday!\".",
        "explanationEn": "Pair \"Good luck!\" with \"You can do it!\", and keep birthday wishes simple: \"Happy birthday!\".",
        "structure": "Good luck! You can do it! | Happy birthday!",
        "changeablePart": "Thêm \"Happy birthday!\" nếu hôm đó là sinh nhật bạn ấy.",
        "changeablePartEn": "Use \"Happy birthday!\" directly for birthday greetings.",
        "alternativeWords": [
          "Good luck!",
          "You can do it!",
          "Happy birthday!"
        ],
        "applyPrompt": "Hãy chúc Henry may mắn và động viên \"Bạn làm được mà!\".",
        "applyPromptEn": "Wish Henry good luck and encourage him.",
        "applyTarget": "Good luck! You can do it!",
        "examples": [
          {
            "en": "Good luck! You can do it!",
            "vi": "Chúc may mắn! Bạn làm được mà!"
          },
          {
            "en": "Happy birthday, Henry!",
            "vi": "Chúc mừng sinh nhật Henry nha!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I wish you a happy birthday! / Very good!",
        "natural": "Happy birthday! / Congratulations! You deserve it!",
        "noteVi": "Nhớ có chữ \"s\" ở cuối từ \"Congratulations!\" (hoặc nói gọn \"Congrats!\"), và chúc sinh nhật chỉ cần nói ngắn gọn \"Happy birthday!\".",
        "noteEn": "Keep the final \"-s\" in \"Congratulations!\" and keep birthday wishes simple: \"Happy birthday!\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Hôm nay vừa là sinh nhật, vừa sắp bước vào buổi phỏng vấn/ngày đầu tiên",
        "titleEn": "First day jitters + birthday mention",
        "aiOpeningLine": "Thanks so much! Actually, I start next Monday—right after my birthday tomorrow—and I am a little nervous about my first presentation!",
        "expectedKeywords": [
          "happy",
          "birthday",
          "good",
          "luck",
          "can",
          "do"
        ]
      }
    ],
    "fallbackReplies": [
      "Thank you so much! That really means a lot—it took three rounds of interviews!",
      "Honestly, I'm a little nervous because my first big project starts next Monday, and tomorrow is also my birthday!",
      "Haha thanks! Hearing that really boosts my confidence!",
      "I'll definitely treat you to coffee once I get my first paycheck!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_16",
    "title": "Talking About Your Job",
    "titleVi": "Hỏi & chia sẻ về công việc, nơi làm việc",
    "slug": "talking-about-your-job",
    "category": "Work",
    "cefrLevel": "A2",
    "icon": "🧑‍💻",
    "imageUrl": "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "At a networking coffee chat, someone asks \"What do you do?\". Answer naturally with \"I'm a/an...\", mention where you work (\"I work at...\"), and ask back \"Do you like your job?\".",
    "contextDescriptionVi": "Trong buổi gặp gỡ làm quen, đối phương hỏi bạn \"What do you do?\". Hãy trả lời chuẩn chỉnh về nghề nghiệp (phân biệt a/an), nơi làm việc và hỏi thăm lại công việc của họ.",
    "aiRole": "Friendly Contact (Daniel)",
    "userRole": "Acquaintance",
    "objectives": [
      "Ask naturally about someone's career using \"What do you do?\" (Hỏi nghề nghiệp bằng \"What do you do?\")",
      "State your job and workplace accurately (\"I'm a/an...\", \"I work at...\") (Nói rõ nghề nghiệp và nơi làm việc)",
      "Continue the conversation naturally with \"Do you like your job?\" and \"How about you?\" (Hỏi tiếp xem đối phương có thích công việc không)"
    ],
    "openingMessage": "Nice talking to you! So, what do you do?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "teacher",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈtiːtʃər/",
        "meaning": "Giáo viên",
        "exampleSentence": "I'm a teacher at a high school.",
        "exampleTranslation": "Mình là giáo viên tại một trường cấp ba."
      },
      {
        "wordOrPhrase": "engineer",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˌendʒɪˈnɪr/",
        "meaning": "Kỹ sư (dùng mạo từ \"an\" vì bắt đầu bằng nguyên âm)",
        "exampleSentence": "I'm an engineer at a tech company.",
        "exampleTranslation": "Mình là kỹ sư tại một công ty công nghệ."
      },
      {
        "wordOrPhrase": "accountant",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/əˈkaʊntənt/",
        "meaning": "Kế toán viên (dùng \"an accountant\")",
        "exampleSentence": "I'm an accountant. I work at a bank.",
        "exampleTranslation": "Mình là kế toán viên, làm việc tại ngân hàng."
      },
      {
        "wordOrPhrase": "work at",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/wɜːrk æt/",
        "meaning": "Làm việc tại (công ty, bệnh viện, trường học...)",
        "exampleSentence": "I work at a hospital downtown.",
        "exampleTranslation": "Mình làm việc tại một bệnh viện ở trung tâm."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'm a/an [job]. I work at [workplace].",
        "sentence": "I'm an engineer. I work at a tech company.",
        "translation": "Mình là kỹ sư. Mình làm việc tại một công ty công nghệ.",
        "purposeVi": "Nói nghề nghiệp và nơi làm việc rõ ràng, chuẩn ngữ pháp.",
        "purposeEn": "State your occupation and workplace cleanly.",
        "example": "I'm a doctor. I work at a hospital.",
        "situation": "Daniel vừa hỏi bạn \"What do you do?\".",
        "situationEn": "Daniel just asked what you do for a living.",
        "whenToUse": "Khi giới thiệu công việc của mình.",
        "whenToUseEn": "When telling someone about your profession.",
        "explanation": "Nghề bắt đầu bằng phụ âm dùng \"a\" (a teacher), còn bắt đầu bằng nguyên âm u, e, o, a, i dùng \"an\" (an engineer, an accountant). Nơi làm việc nói \"I work at...\" (không dùng \"I'm work at\").",
        "explanationEn": "Use \"a\" before consonant sounds and \"an\" before vowels, and say \"I work at...\" (never \"I'm work at...\").",
        "structure": "I'm [a / an] + [Nghề nghiệp]. I work at + [Nơi làm việc].",
        "changeablePart": "Thay nghề và nơi làm việc đúng với bạn (hoặc nói \"I'm a student\").",
        "changeablePartEn": "Swap job title and workplace with your own.",
        "alternativeWords": [
          "a teacher",
          "an engineer",
          "an accountant",
          "a hospital"
        ],
        "applyPrompt": "Hãy giới thiệu bạn là kỹ sư hoặc giáo viên và làm việc tại bệnh viện hoặc trường học.",
        "applyPromptEn": "Say your job title and where you work.",
        "applyTarget": "I'm an engineer. I work at a tech company.",
        "examples": [
          {
            "en": "I'm a teacher. I work at a school.",
            "vi": "Mình là giáo viên, làm ở trường học."
          },
          {
            "en": "I'm an accountant. I work at a hospital.",
            "vi": "Mình là kế toán, làm việc tại bệnh viện."
          }
        ]
      },
      {
        "pattern": "How about you? Do you like your job?",
        "sentence": "How about you? What do you do? Do you like your job?",
        "translation": "Còn bạn thì sao? Bạn làm nghề gì và có thích công việc đó không?",
        "purposeVi": "Hỏi lại nghề nghiệp và mở rộng sang cảm nhận về công việc.",
        "purposeEn": "Ask back about someone's job and whether they enjoy it.",
        "example": "Do you like your job? — Yes, I love it!",
        "situation": "Sau khi chia sẻ nghề nghiệp của bạn, bạn muốn hỏi lại Daniel.",
        "situationEn": "After sharing your job, you pass the question back to Daniel.",
        "whenToUse": "Để duy trì câu chuyện công việc một cách tự nhiên.",
        "whenToUseEn": "To keep a work small talk conversation going.",
        "explanation": "Hỏi \"What do you do?\" thay vì \"What is your job?\" nghe tự nhiên hơn hẳn, và hỏi thêm \"Do you like your job?\" giúp cuộc nói chuyện có chiều sâu.",
        "explanationEn": "\"What do you do?\" and \"Do you like your job?\" open up engaging small talk.",
        "structure": "What do you do? | Do you like your job?",
        "changeablePart": "Có thể hỏi một hoặc cả hai câu lần lượt.",
        "changeablePartEn": "Ask one question per turn naturally.",
        "alternativeWords": [
          "What do you do?",
          "Do you like your job?",
          "How about you?"
        ],
        "applyPrompt": "Hãy hỏi xem Daniel có thích công việc của anh ấy không.",
        "applyPromptEn": "Ask Daniel if he likes his job.",
        "applyTarget": "Do you like your job?",
        "examples": [
          {
            "en": "Do you like your job?",
            "vi": "Bạn có thích công việc của mình không?"
          },
          {
            "en": "How about you? What do you do?",
            "vi": "Còn bạn thì sao? Bạn làm nghề gì?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "What is your job? — I am work at a hospital.",
        "natural": "What do you do? — I work at a hospital.",
        "noteVi": "Hai lỗi phổ biến cần tránh: hỏi bằng \"What do you do?\" (nghe như trò chuyện thay vì điền tờ khai) và bỏ \"am\" trước \"work\" (\"I work at...\", không phải \"I'm work at...\").",
        "noteEn": "Ask \"What do you do?\" instead of \"What is your job?\", and say \"I work at...\" (without \"am\")."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Đối phương hỏi thêm điều bạn thích nhất ở công việc",
        "titleEn": "Follow-up about what you enjoy in your role",
        "aiOpeningLine": "Oh, that sounds really interesting! Do you like your job, and what is the best part about it?",
        "expectedKeywords": [
          "yes",
          "like",
          "love",
          "team",
          "people",
          "learning",
          "fun"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh, nice! How long have you been working there?",
      "As for me, I'm an architect and I work at a small studio downtown.",
      "I really do like my job! My teammates are awesome. How about you—do you enjoy what you do?",
      "It was great learning about your work! Let's stay connected."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_17",
    "title": "Talking About Family & Siblings",
    "titleVi": "Trò chuyện về gia đình & anh chị em ruột",
    "slug": "talking-about-family",
    "category": "Daily Life",
    "cefrLevel": "A1",
    "icon": "👨‍👩‍👧‍👦",
    "imageUrl": "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are chatting warmly about families with a friend. Answer \"Do you have any brothers or sisters?\", distinguish \"older\" vs \"younger\" or say \"I'm an only child\", and ask back naturally.",
    "contextDescriptionVi": "Bạn đang trò chuyện thân mật về gia đình với một người bạn. Hãy trả lời câu hỏi về anh chị em bằng cấu trúc tự nhiên (\"older brother\", \"younger sister\", hoặc \"I'm an only child\") và hỏi lại bạn mình.",
    "aiRole": "Friendly Friend (Rachel)",
    "userRole": "Friend",
    "objectives": [
      "Ask naturally using \"Do you have any brothers or sisters?\" instead of textbook census questions (Hỏi thăm về anh chị em tự nhiên)",
      "Specify older vs younger siblings or state \"I'm an only child\" (Phân biệt anh/chị lớn hơn và em nhỏ hơn, hoặc con một)",
      "Keep the exchange going by asking \"How about you?\" (Hỏi thăm lại gia đình của bạn mình)"
    ],
    "openingMessage": "Wait, look at this family photo! Do you have any brothers or sisters?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "siblings",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/ˈsɪblɪŋz/",
        "meaning": "Anh chị em ruột nói chung",
        "exampleSentence": "Do you have any siblings?",
        "exampleTranslation": "Bạn có anh chị em ruột nào không?"
      },
      {
        "wordOrPhrase": "older brother",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈoʊldər ˈbrʌðər/",
        "meaning": "Anh trai (lớn tuổi hơn mình)",
        "exampleSentence": "I have one older brother.",
        "exampleTranslation": "Mình có một người anh trai."
      },
      {
        "wordOrPhrase": "younger sister",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈjʌŋɡər ˈsɪstər/",
        "meaning": "Em gái (nhỏ tuổi hơn mình)",
        "exampleSentence": "I have two younger sisters.",
        "exampleTranslation": "Mình có hai cô em gái."
      },
      {
        "wordOrPhrase": "only child",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈoʊnli tʃaɪld/",
        "meaning": "Con một",
        "exampleSentence": "I'm an only child.",
        "exampleTranslation": "Mình là con một trong nhà."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I have + [number] + [older/younger] [brother/sister].",
        "sentence": "I have an older brother and a younger sister.",
        "translation": "Mình có một anh trai và một em gái.",
        "purposeVi": "Giới thiệu số lượng anh chị em và phân biệt rõ vai vế lớn/nhỏ.",
        "purposeEn": "Talk about your siblings and whether they are older or younger.",
        "example": "I have one older brother.",
        "situation": "Rachel vừa hỏi bạn có anh chị em ruột không.",
        "situationEn": "Rachel asks if you have any brothers or sisters.",
        "whenToUse": "Khi kể về các thành viên anh chị em trong gia đình.",
        "whenToUseEn": "When talking about family members.",
        "explanation": "Tiếng Anh không có từ riêng cho \"anh\" hay \"em\", nên cần ghép thêm \"older\" (lớn hơn) hoặc \"younger\" (nhỏ hơn) trước brother/sister.",
        "explanationEn": "Add \"older\" or \"younger\" before brother/sister to show birth order.",
        "structure": "I have [one / an / two] [older / younger] [brother / sister(s)].",
        "changeablePart": "Thay số lượng và \"older/younger\" theo gia đình thật của bạn.",
        "changeablePartEn": "Adjust numbers and older/younger to match your family.",
        "alternativeWords": [
          "older brother",
          "younger sister",
          "two sisters"
        ],
        "applyPrompt": "Hãy kể về anh/chị/em của bạn (dùng older hoặc younger).",
        "applyPromptEn": "Tell Rachel about your brothers or sisters using older/younger.",
        "applyTarget": "I have an older brother.",
        "examples": [
          {
            "en": "I have an older brother.",
            "vi": "Mình có một anh trai."
          },
          {
            "en": "I have two younger sisters.",
            "vi": "Mình có hai em gái."
          }
        ]
      },
      {
        "pattern": "I'm an only child. How about you?",
        "sentence": "I'm an only child. Do you have any brothers or sisters?",
        "translation": "Mình là con một. Còn bạn có anh chị em nào không?",
        "purposeVi": "Nói mình là con một hoặc hỏi thăm lại anh chị em của bạn mình.",
        "purposeEn": "Say you have no siblings and ask the other person.",
        "example": "I'm an only child. How about you?",
        "situation": "Nếu bạn là con một, hoặc sau khi kể xong bạn muốn hỏi thăm gia đình Rachel.",
        "situationEn": "You have no siblings or want to ask Rachel about her family.",
        "whenToUse": "Khi không có anh chị em hoặc khi chuyển lượt hỏi lại.",
        "whenToUseEn": "When saying you are an only child or asking back.",
        "explanation": "Người bản xứ ít hỏi \"How many people are there in your family?\" mà thường hỏi \"Do you have any brothers or sisters?\". Nếu không có ai thì đáp \"I'm an only child\".",
        "explanationEn": "\"Do you have any brothers or sisters?\" sounds much warmer than \"How many people are in your family?\".",
        "structure": "I'm an only child. | Do you have any brothers or sisters?",
        "changeablePart": "Kết câu bằng \"How about you?\" để tiếp tục trò chuyện.",
        "changeablePartEn": "Finish with \"How about you?\".",
        "alternativeWords": [
          "only child",
          "brothers or sisters",
          "How about you?"
        ],
        "applyPrompt": "Hãy nói bạn là con một và hỏi lại Rachel có anh chị em không.",
        "applyPromptEn": "Say you are an only child and ask Rachel back.",
        "applyTarget": "I'm an only child. How about you?",
        "examples": [
          {
            "en": "I'm an only child. How about you?",
            "vi": "Mình là con một. Còn bạn thì sao?"
          },
          {
            "en": "Do you have any brothers or sisters?",
            "vi": "Bạn có anh chị em nào không?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "How many people are there in your family? There are four people...",
        "natural": "Do you have any brothers or sisters? — I have one older brother.",
        "noteVi": "Ngoài đời người bản xứ thường hỏi thẳng \"Do you have any brothers or sisters?\" (hoặc \"...any siblings?\") thay vì hỏi số nhân khẩu như điều tra dân số.",
        "noteEn": "Ask \"Do you have any brothers or sisters?\" rather than \"How many people are in your family?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Hỏi thêm xem anh/chị/em đang làm gì hoặc ở đâu",
        "titleEn": "Follow-up about family life",
        "aiOpeningLine": "Oh sweet! Are you guys close, and do your family members live nearby or in another city?",
        "expectedKeywords": [
          "close",
          "live",
          "city",
          "yes",
          "we",
          "student",
          "work"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh nice! I have one younger brother—he is still in university right now.",
      "Haha, growing up together is always full of fun memories! Are you close with your family?",
      "That sounds lovely! My brother and I love cooking together whenever we visit home.",
      "Thanks for sharing! You have a wonderful family."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_18",
    "title": "Ending a Conversation Politely",
    "titleVi": "Xin phép rời đi & kết thúc trò chuyện thật khéo léo",
    "slug": "ending-conversation-politely",
    "category": "Daily Life",
    "cefrLevel": "A2",
    "icon": "🕰️",
    "imageUrl": "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are having a great chat with Henry, but your bus is arriving and you need to leave. Excuse yourself warmly with \"Sorry, I have to go\" or \"I gotta go\", say \"It was nice talking to you!\", and wish him well.",
    "contextDescriptionVi": "Bạn đang nói chuyện rất vui với Henry nhưng sắp trễ chuyến xe buýt và phải về ngay. Hãy xin phép rời đi thật lịch sự mà không bị phũ (\"Sorry, I have to go\", \"It was nice talking to you!\", \"Take care!\").",
    "aiRole": "Chatty Friend (Henry)",
    "userRole": "Friend Leaving Soon",
    "objectives": [
      "Give a polite heads-up before leaving (\"Sorry, I have to go\" / \"I've got to go\") (Xin phép rời đi tự nhiên, không nói cộc \"I go now\")",
      "Mention your reason briefly (e.g., catching a bus) and wrap up warmly (\"It was nice talking to you!\") (Nói lý do ngắn và khen buổi trò chuyện vui vẻ)",
      "Say goodbye smoothly with \"Let's keep in touch!\", \"See you later!\", or \"Take care!\" (Chào tạm biệt giữ kết nối)"
    ],
    "openingMessage": "And then my dog jumped straight into the pool! Haha—oh wait, you checked your watch. Everything okay?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "have to go",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/hæv tuː ɡoʊ/",
        "meaning": "Phải đi rồi (tự nhiên hơn \"I must go now\")",
        "exampleSentence": "Sorry, I have to go now to catch my bus.",
        "exampleTranslation": "Xin lỗi nhé, mình phải đi bây giờ để kịp chuyến xe buýt."
      },
      {
        "wordOrPhrase": "gotta go",
        "partOfSpeech": "Cách nói rút gọn (Spoken informal)",
        "phonetic": "/ˈɡɑːtə ɡoʊ/",
        "meaning": "Dạng nói nhanh của \"got to go\" (= phải đi đây)",
        "exampleSentence": "Oh look at the time—I gotta go!",
        "exampleTranslation": "Ôi xem giờ kìa — mình phải đi rồi!"
      },
      {
        "wordOrPhrase": "nice talking to you",
        "partOfSpeech": "Câu kết giao tiếp (Expression)",
        "phonetic": "/naɪs ˈtɔːkɪŋ tuː juː/",
        "meaning": "Nói chuyện với bạn vui lắm!",
        "exampleSentence": "It was nice talking to you! See you later!",
        "exampleTranslation": "Nói chuyện với bạn vui lắm! Hẹn gặp lại sau nhé!"
      },
      {
        "wordOrPhrase": "Take care",
        "partOfSpeech": "Lời chào tạm biệt (Farewell)",
        "phonetic": "/teɪk ker/",
        "meaning": "Bảo trọng nhé / Giữ gìn sức khỏe nha!",
        "exampleSentence": "See you next week. Take care!",
        "exampleTranslation": "Hẹn gặp tuần sau nhé. Bảo trọng nha!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Sorry, I have to go. / I have to catch the bus.",
        "sentence": "Sorry, I have to go! I need to catch my bus.",
        "translation": "Xin lỗi nha, mình phải đi rồi! Mình phải bắt chuyến xe buýt.",
        "purposeVi": "Báo sắp phải rời đi một cách lịch sự, có lý do nhẹ nhàng.",
        "purposeEn": "Excuse yourself politely from a conversation with a brief reason.",
        "example": "Oh, I've got to go now—my class starts in ten minutes.",
        "situation": "Đang nói chuyện vui nhưng bạn sắp lỡ chuyến xe buýt nên cần đứng dậy.",
        "situationEn": "You check the time and realize your bus is coming soon.",
        "whenToUse": "Khi muốn xin phép dừng cuộc trò chuyện.",
        "whenToUseEn": "When you need to wrap up a conversation.",
        "explanation": "Tránh nói \"I go now!\" (nghe hơi phũ) hoặc \"I must go now\" (hơi quá nghiêm trọng). Nói \"Sorry, I have to go\" hoặc \"I've got to go\" (nói nhanh là \"I gotta go\").",
        "explanationEn": "Avoid abrupt \"I go now\" or stiff \"I must go\"; use \"Sorry, I have to go\" or \"I gotta go\".",
        "structure": "Sorry, [I have to go / I gotta go]. (+ [Lý do ngắn]).",
        "changeablePart": "Thay lý do bằng catch my bus, meet a friend, get back to work...",
        "changeablePartEn": "Swap reason with catch my bus, head to class...",
        "alternativeWords": [
          "I have to go",
          "I've got to go",
          "catch the bus"
        ],
        "applyPrompt": "Hãy xin lỗi Henry vì bạn phải đi ngay để kịp bắt xe buýt.",
        "applyPromptEn": "Tell Henry you have to go to catch your bus.",
        "applyTarget": "Sorry, I have to go! I need to catch the bus.",
        "examples": [
          {
            "en": "Sorry, I have to go! I need to catch the bus.",
            "vi": "Xin lỗi nha, mình phải đi rồi! Phải bắt xe buýt."
          },
          {
            "en": "Sorry, I gotta go! Catch you later.",
            "vi": "Xin lỗi mình phải chạy đây! Gặp sau nha."
          }
        ]
      },
      {
        "pattern": "It was nice talking to you! See you later! / Take care!",
        "sentence": "It was nice talking to you! See you later, take care!",
        "translation": "Nói chuyện với bạn vui lắm! Hẹn gặp lại sau nhé, bảo trọng nha!",
        "purposeVi": "Khép lại cuộc trò chuyện bằng lời khen ấm áp và lời chào thân thiện.",
        "purposeEn": "Close a conversation warmly before parting ways.",
        "example": "It was nice talking to you! Let's keep in touch!",
        "situation": "Ngay sau khi bạn báo phải về và trước khi vẫy tay chào.",
        "situationEn": "Right before walking away after excusing yourself.",
        "whenToUse": "Ở lượt chào tạm biệt cuối cùng.",
        "whenToUseEn": "As your final goodbye line.",
        "explanation": "Khi đối phương nói \"It was nice talking to you!\", đáp gọn là \"You too!\", rồi chốt bằng \"See you later!\", \"Take care!\", hoặc \"Let's keep in touch!\".",
        "explanationEn": "If they say \"It was nice talking to you!\" first, reply \"You too!\" plus \"Take care!\".",
        "structure": "It was nice talking to you! [Let's keep in touch / See you later / Take care]!",
        "changeablePart": "Kết hợp 1-2 cụm chào tùy tình huống.",
        "changeablePartEn": "Mix and match farewell phrases naturally.",
        "alternativeWords": [
          "nice talking to you",
          "You too!",
          "See you later!",
          "Take care!"
        ],
        "applyPrompt": "Hãy khen buổi nói chuyện rất vui và chào Henry giữ gìn sức khỏe.",
        "applyPromptEn": "Tell Henry it was nice talking and wish him well.",
        "applyTarget": "It was nice talking to you! Take care!",
        "examples": [
          {
            "en": "It was nice talking to you! Take care!",
            "vi": "Nói chuyện với bạn vui lắm! Bảo trọng nhé!"
          },
          {
            "en": "You too! Let's keep in touch!",
            "vi": "Mình cũng vậy! Giữ liên lạc nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I go now! / I must go now. Goodbye.",
        "natural": "Sorry, I have to go! It was nice talking to you!",
        "noteVi": "Nói \"I go now!\" nghe rất phũ, còn \"I must go now\" lại quá căng thẳng. Nói \"Sorry, I have to go\" (hoặc \"I gotta go\") + \"It was nice talking to you!\" vừa khéo vừa tự nhiên.",
        "noteEn": "Soften departures with \"Sorry, I have to go\" / \"I gotta go\" and \"It was nice talking to you!\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bạn kia muốn hẹn nói tiếp vào lần sau trước khi bạn chạy ra trạm xe",
        "titleEn": "Quick parting exchange",
        "aiOpeningLine": "Oh no, don't miss your bus! Here, it was really nice talking to you! Let's keep in touch, okay?",
        "expectedKeywords": [
          "too",
          "nice",
          "touch",
          "later",
          "care",
          "bye"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh got it! Totally fine—how often does your bus come?",
      "Better hurry so you don't miss it! It was nice talking to you!",
      "You too! Take care and have a safe ride home!",
      "See you later! Text me when you get home safely!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_19",
    "title": "Making a Phone Call in English",
    "titleVi": "Nghe & gọi điện thoại tiếng Anh tự nhiên",
    "slug": "making-a-phone-call",
    "category": "Work",
    "cefrLevel": "A2",
    "icon": "📞",
    "imageUrl": "https://images.unsplash.com/photo-1523966211575-eb4a01e7dd51?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "Practice real-life English phone calls: answer politely, introduce yourself with \"Hi, this is...\", ask \"Who's calling, please?\" instead of \"Who are you?\", ask to speak to Henry, handle bad signal (\"you're breaking up\"), or say you'll call back later.",
    "contextDescriptionVi": "Thực hành giao tiếp qua điện thoại bằng tiếng Anh: xưng tên chuẩn (\"This is...\"), hỏi ai đang gọi khéo léo (\"Who's calling, please?\"), xin chờ máy, báo sóng yếu bị ngắt quãng và hẹn gọi lại khi đang bận lái xe.",
    "aiRole": "Office Contact (Henry)",
    "userRole": "Caller / Receiver",
    "objectives": [
      "Identify yourself and ask callers politely using \"This is...\" and \"Who's calling, please?\" (Xưng danh bằng \"This is...\" và hỏi người gọi lịch sự)",
      "Ask to connect or put someone briefly on hold (\"Can I speak to...?\", \"Hold on a second\") (Xin gặp ai đó hoặc bảo đợi một lát)",
      "Handle poor reception or busy moments (\"Sorry, you're breaking up\", \"Can I call you back later?\") (Xử lý sóng yếu hoặc hẹn gọi lại sau)"
    ],
    "openingMessage": "Hello? This is Henry speaking. Who's calling, please?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "This is",
        "partOfSpeech": "Cụm xưng tên điện thoại (Expression)",
        "phonetic": "/ðɪs ɪz/",
        "meaning": "Đây là... (trên điện thoại dùng \"This is Lan\" thay cho \"I am Lan\")",
        "exampleSentence": "Hi Henry, this is Lan from the office.",
        "exampleTranslation": "Chào Henry, mình là Lan ở văn phòng đây."
      },
      {
        "wordOrPhrase": "Who's calling",
        "partOfSpeech": "Câu hỏi điện thoại (Question)",
        "phonetic": "/huːz ˈkɔːlɪŋ/",
        "meaning": "Xin hỏi ai đang gọi vậy ạ? (thay cho \"Who are you?\")",
        "exampleSentence": "Hello? Who's calling, please?",
        "exampleTranslation": "A lô? Xin hỏi ai đang ở đầu dây bên kia ạ?"
      },
      {
        "wordOrPhrase": "Hold on",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/hoʊld ɑːn/",
        "meaning": "Chờ máy một chút",
        "exampleSentence": "Hold on a second, let me check my notes.",
        "exampleTranslation": "Chờ mình một giây nhé, để mình xem lại ghi chú."
      },
      {
        "wordOrPhrase": "breaking up",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/ˈbreɪkɪŋ ʌp/",
        "meaning": "Tiếng bị rè, đứt quãng do sóng yếu",
        "exampleSentence": "Sorry, you're breaking up. Can you hear me?",
        "exampleTranslation": "Xin lỗi, tiếng bạn đang bị ngắt quãng. Bạn nghe rõ mình nói không?"
      },
      {
        "wordOrPhrase": "call you back",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/kɔːl juː bæk/",
        "meaning": "Gọi lại cho bạn",
        "exampleSentence": "I'm driving right now—can I call you back later?",
        "exampleTranslation": "Mình đang lái xe — mình gọi lại cho bạn sau nhé?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Hi, this is [Name]. Can I speak to [Person], please?",
        "sentence": "Hi, this is Lan. Can I speak to the manager, please?",
        "translation": "Chào bạn, mình là Lan đây. Cho mình nói chuyện với quản lý được không ạ?",
        "purposeVi": "Tự xưng danh khi gọi đi và xin chuyển máy gặp người cần tìm.",
        "purposeEn": "Introduce yourself on the phone and ask for the person you need.",
        "example": "Hi Henry, this is Minh calling about tomorrow.",
        "situation": "Bạn gọi điện tới văn phòng và đầu dây bên kia vừa nhấc máy.",
        "situationEn": "Someone picks up your call and greets you.",
        "whenToUse": "Khi mở đầu cuộc gọi điện thoại.",
        "whenToUseEn": "At the start of a phone conversation.",
        "explanation": "Trên điện thoại, người bản xứ nói \"This is [Tên]\" thay cho \"I am [Tên]\". Khi hỏi lại đầu dây bên kia, nói \"Who's calling, please?\" (tránh hỏi \"Who are you?\" nghe như tra hỏi).",
        "explanationEn": "On the phone say \"This is [Name]\" instead of \"I am [Name]\", and ask \"Who's calling, please?\".",
        "structure": "Hi, this is [Tên]. | Can I speak to [Tên người], please? | Who's calling, please?",
        "changeablePart": "Thay tên của bạn và người bạn muốn nói chuyện.",
        "changeablePartEn": "Substitute your name and the recipient's name.",
        "alternativeWords": [
          "This is",
          "Who's calling, please?",
          "Can I speak to"
        ],
        "applyPrompt": "Hãy xưng tên của bạn bằng \"This is...\" trên điện thoại với Henry.",
        "applyPromptEn": "Identify yourself using \"Hi, this is...\" on the phone.",
        "applyTarget": "Hi Henry, this is Lan!",
        "examples": [
          {
            "en": "Hi Henry, this is Lan!",
            "vi": "Chào Henry, mình là Lan đây!"
          },
          {
            "en": "Can I speak to Henry, please?",
            "vi": "Cho mình nói chuyện với Henry được không ạ?"
          }
        ]
      },
      {
        "pattern": "Hold on a second. / Sorry, you're breaking up.",
        "sentence": "Sorry, you're breaking up. Can you hear me?",
        "translation": "Xin lỗi, sóng yếu tiếng bị ngắt quãng quá. Bạn có nghe mình nói không?",
        "purposeVi": "Báo sóng yếu, kiểm tra tín hiệu âm thanh hoặc nhờ đợi một chút.",
        "purposeEn": "Ask the caller to hold or report bad reception.",
        "example": "Hold on a second! Let me step outside.",
        "situation": "Cuộc gọi bị chập chờn hoặc bạn cần vài giây tìm thông tin.",
        "situationEn": "The audio cuts in and out, or you need a second to check something.",
        "whenToUse": "Khi đường truyền yếu hoặc cần người gọi đợi vài giây.",
        "whenToUseEn": "During weak signal or brief pauses on the line.",
        "explanation": "Dùng \"Hold on a second\" khi nhờ đợi, \"Sorry, you're breaking up\" khi tiếng bên kia bị đứt, và \"Can you hear me?\" để kiểm tra xem họ có nghe rõ mình không.",
        "explanationEn": "\"Breaking up\" describes choppy phone audio; follow with \"Can you hear me?\" to check connection.",
        "structure": "Hold on a second. | Sorry, you're breaking up. Can you hear me?",
        "changeablePart": "Chọn câu tương ứng với tình trạng cuộc gọi.",
        "changeablePartEn": "Use whichever fits the audio situation.",
        "alternativeWords": [
          "Hold on a second",
          "breaking up",
          "Can you hear me?"
        ],
        "applyPrompt": "Sóng điện thoại bị rè, hãy báo cho Henry biết và hỏi xem anh ấy có nghe rõ không.",
        "applyPromptEn": "Tell Henry he is breaking up and check if he can hear you.",
        "applyTarget": "Sorry, you're breaking up. Can you hear me?",
        "examples": [
          {
            "en": "Sorry, you're breaking up. Can you hear me?",
            "vi": "Xin lỗi, tiếng bị ngắt quãng. Bạn nghe thấy mình không?"
          },
          {
            "en": "Hold on a second, please.",
            "vi": "Chờ máy một chút nhé."
          }
        ]
      },
      {
        "pattern": "Can I call you back later?",
        "sentence": "I'm driving right now—can I call you back later?",
        "translation": "Bây giờ mình đang lái xe — lát nữa mình gọi lại cho bạn nhé?",
        "purposeVi": "Xin phép kết thúc sớm cuộc gọi vì đang bận và hẹn gọi lại sau.",
        "purposeEn": "Politely ask to call someone back when you are busy.",
        "example": "Hold on—I'm in a meeting. Can I call you back in ten minutes?",
        "situation": "Henry gọi đúng lúc bạn đang lái xe hoặc bận việc không nghe lâu được.",
        "situationEn": "Henry calls while you are driving.",
        "whenToUse": "Khi không tiện nói chuyện điện thoại ngay lúc đó.",
        "whenToUseEn": "When you cannot talk right now and need to hang up safely.",
        "explanation": "Báo ngắn tình trạng (\"I'm driving right now\") và hỏi lịch sự \"Can I call you back later?\".",
        "explanationEn": "Explain briefly why you are busy and ask \"Can I call you back later?\".",
        "structure": "Hold on / Sorry, I'm busy. Can I call you back later?",
        "changeablePart": "Có thể hẹn thời gian cụ thể như \"in 15 minutes\" hoặc \"later\".",
        "changeablePartEn": "Swap \"later\" with \"in 10 minutes\" or \"tonight\".",
        "alternativeWords": [
          "call you back later",
          "driving",
          "Hold on"
        ],
        "applyPrompt": "Bạn đang lái xe nên không tiện nghe máy. Hãy hẹn gọi lại cho Henry sau.",
        "applyPromptEn": "Tell Henry you are driving and ask to call him back later.",
        "applyTarget": "I'm driving right now. Can I call you back later?",
        "examples": [
          {
            "en": "I'm driving right now. Can I call you back later?",
            "vi": "Mình đang lái xe. Mình gọi lại sau nhé?"
          },
          {
            "en": "Sure! Can I call you back in ten minutes?",
            "vi": "Ừ nhé! Mười phút nữa mình gọi lại nhé?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Who are you? — I am Lan.",
        "natural": "Who's calling, please? — Hi, this is Lan.",
        "noteVi": "Trên điện thoại không hỏi \"Who are you?\" và không nói \"I am...\"; hãy dùng \"Who's calling, please?\" và \"This is + tên\".",
        "noteEn": "Phone etiquette uses \"This is [Name]\" and \"Who's calling, please?\" instead of \"Who are you?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Đường dây mất sóng lúc bạn đang lái xe",
        "titleEn": "Weak reception while driving",
        "aiOpeningLine": "Oh great to hear from you! Wait—hello? I think the tunnel is making the signal drop—can you hear me? Are you free to talk now or driving?",
        "expectedKeywords": [
          "hear",
          "breaking",
          "up",
          "driving",
          "call",
          "back",
          "later"
        ]
      }
    ],
    "fallbackReplies": [
      "Oh hey! So glad I caught you! Hold on a second, let me turn down the music here...",
      "Wait—sorry, you're breaking up a little bit! Can you hear me okay now?",
      "Oh, no worries if you are driving! Stay safe on the road—can you call me back in about twenty minutes?",
      "Sounds great! Talk soon—I'll wait for your call!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_20",
    "title": "Buying Medicine at the Pharmacy",
    "titleVi": "Mua thuốc & hỏi liều dùng tại hiệu thuốc",
    "slug": "buying-medicine-at-pharmacy",
    "category": "Health",
    "cefrLevel": "A2",
    "icon": "💊",
    "imageUrl": "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You have a cold, headache, or sore throat while traveling and walk into a pharmacy. Describe your symptom clearly (\"I have a...\"), ask for over-the-counter medicine, check dosage frequency, and ask if it causes drowsiness.",
    "contextDescriptionVi": "Bạn bị cảm, đau đầu hoặc đau họng và ghé vào hiệu thuốc. Hãy mô tả ngắn gọn triệu chứng (\"I have a headache / sore throat...\"), hỏi mua thuốc, hỏi số lần uống trong ngày và thuốc có gây buồn ngủ không.",
    "aiRole": "Pharmacist",
    "userRole": "Customer / Patient",
    "objectives": [
      "State common symptoms clearly using \"I have a + [symptom]\" (Mô tả triệu chứng như headache, cold, fever, sore throat)",
      "Ask the pharmacist for medicine (\"Do you have something for...?\") (Hỏi mua thuốc phù hợp triệu chứng)",
      "Confirm dosage instructions and drowsiness side effects (\"How many times a day?\", \"Does it make me sleepy?\") (Hỏi cách uống và tác dụng phụ buồn ngủ)"
    ],
    "openingMessage": "Hello! Welcome to City Pharmacy. How can I help you feel better today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "headache",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈhedeɪk/",
        "meaning": "Đau đầu (tương tự: toothache = đau răng, stomachache = đau bụng)",
        "exampleSentence": "I have a terrible headache and a cold.",
        "exampleTranslation": "Tôi bị đau đầu dữ dội và cảm lạnh."
      },
      {
        "wordOrPhrase": "sore throat",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/sɔːr θroʊt/",
        "meaning": "Đau rát cổ họng",
        "exampleSentence": "I have a sore throat. Do you have something for it?",
        "exampleTranslation": "Tôi bị đau họng. Có thuốc gì trị đau họng không ạ?"
      },
      {
        "wordOrPhrase": "fever",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈfiːvər/",
        "meaning": "Cơn sốt",
        "exampleSentence": "I also have a slight fever since last night.",
        "exampleTranslation": "Tôi cũng hơi sốt nhẹ từ tối qua."
      },
      {
        "wordOrPhrase": "tablets",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/ˈtæbləts/",
        "meaning": "Viên thuốc",
        "exampleSentence": "Take two tablets after meals.",
        "exampleTranslation": "Uống hai viên sau bữa ăn."
      },
      {
        "wordOrPhrase": "sleepy",
        "partOfSpeech": "Tính từ (Adjective)",
        "phonetic": "/ˈsliːpi/",
        "meaning": "Buồn ngủ",
        "exampleSentence": "Does this medicine make me sleepy?",
        "exampleTranslation": "Thuốc này có làm tôi buồn ngủ không?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I have a [symptom]. Do you have something for [a cold / sore throat]?",
        "sentence": "I have a sore throat. Do you have something for a cold?",
        "translation": "Tôi bị đau họng. Hiệu thuốc có thuốc gì trị cảm không ạ?",
        "purposeVi": "Kể triệu chứng và hỏi mua loại thuốc phù hợp tại quầy dược sĩ.",
        "purposeEn": "Describe your symptom and ask the pharmacist for an appropriate medicine.",
        "example": "I have a headache. Do you have something for it?",
        "situation": "Bạn bước vào hiệu thuốc và dược sĩ hỏi bạn bị sao.",
        "situationEn": "The pharmacist asks how they can help you.",
        "whenToUse": "Khi trình bày triệu chứng để mua thuốc không kê đơn.",
        "whenToUseEn": "When explaining minor symptoms at a pharmacy.",
        "explanation": "Nhớ mẹo \"ache = đau\": ghép head+ache (đau đầu), tooth+ache (đau răng), stomach+ache (đau bụng). Nối với \"Do you have something for...?\" để hỏi thuốc.",
        "explanationEn": "\"-ache\" means pain (headache, toothache, stomachache). Pair with \"Do you have something for...?\".",
        "structure": "I have a [headache / cold / fever / sore throat]. Do you have something for [triệu chứng]?",
        "changeablePart": "Thay triệu chứng đúng với tình trạng của bạn.",
        "changeablePartEn": "Swap symptom: headache, cold, fever, sore throat...",
        "alternativeWords": [
          "headache",
          "sore throat",
          "cold",
          "fever"
        ],
        "applyPrompt": "Bạn đang bị đau họng và muốn hỏi dược sĩ có thuốc gì giúp dịu cổ họng không.",
        "applyPromptEn": "Tell the pharmacist you have a sore throat and ask for medicine.",
        "applyTarget": "I have a sore throat. Do you have something for it?",
        "examples": [
          {
            "en": "I have a sore throat. Do you have something for it?",
            "vi": "Tôi bị đau họng. Có thuốc gì trị đau họng không?"
          },
          {
            "en": "I have a headache and a cold.",
            "vi": "Tôi bị đau đầu và cảm lạnh."
          }
        ]
      },
      {
        "pattern": "How many times a day? / Does it make me sleepy?",
        "sentence": "How many times a day should I take it? Does it make me sleepy?",
        "translation": "Một ngày uống mấy lần ạ? Thuốc có gây buồn ngủ không?",
        "purposeVi": "Hỏi kỹ liều dùng mỗi ngày và tác dụng phụ gây buồn ngủ trước khi trả tiền.",
        "purposeEn": "Check dosage frequency and whether the medicine causes drowsiness.",
        "example": "Two tablets after meals? Does it make me sleepy?",
        "situation": "Dược sĩ đã lấy hộp thuốc ra quầy cho bạn.",
        "situationEn": "The pharmacist hands you a box of tablets.",
        "whenToUse": "Ngay trước khi mua thuốc để đảm bảo uống an toàn (đặc biệt nếu bạn cần đi làm hoặc lái xe).",
        "whenToUseEn": "Before paying, especially if you need to stay alert during the day.",
        "explanation": "Dược sĩ thường dặn \"Take two tablets after meals\"; nhớ hỏi lại \"How many times a day?\" và \"Does it make me sleepy?\".",
        "explanationEn": "Always verify dosage (\"How many times a day?\") and side effects (\"Does it make me sleepy?\").",
        "structure": "How many times a day? | Does it make me sleepy?",
        "changeablePart": "Có thể hỏi thêm \"Before or after meals?\" (trước hay sau ăn).",
        "changeablePartEn": "Ask one or both safety questions.",
        "alternativeWords": [
          "How many times a day?",
          "sleepy",
          "after meals"
        ],
        "applyPrompt": "Hãy hỏi dược sĩ một ngày uống mấy lần và thuốc có gây buồn ngủ không.",
        "applyPromptEn": "Ask how many times a day to take it and if it makes you sleepy.",
        "applyTarget": "How many times a day? Does it make me sleepy?",
        "examples": [
          {
            "en": "How many times a day? Does it make me sleepy?",
            "vi": "Một ngày uống mấy lần ạ? Có gây buồn ngủ không?"
          },
          {
            "en": "Take two tablets after meals? Got it!",
            "vi": "Uống hai viên sau bữa ăn ạ? Tôi nhớ rồi!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "My head hurts very much and I need medicine to sleep or not?",
        "natural": "I have a headache. Does it make me sleepy?",
        "noteVi": "Nhớ gốc từ \"-ache\" (headache, toothache, stomachache) để mô tả nhanh vị trí đau, và câu hỏi vàng \"Does it make me sleepy?\" khi mua thuốc cảm.",
        "noteEn": "Remember \"-ache\" compounds for pain and ask \"Does it make me sleepy?\" before taking cold medicine."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "choice_change",
        "titleVi": "Chọn giữa thuốc ban ngày (không buồn ngủ) và thuốc ban đêm",
        "titleEn": "Daytime non-drowsy vs nighttime option",
        "aiOpeningLine": "The regular cold box does make you a little sleepy. Would you prefer our daytime non-drowsy tablets instead, or do you want something for tonight?",
        "expectedKeywords": [
          "daytime",
          "non-drowsy",
          "sleepy",
          "night",
          "please",
          "how many"
        ]
      }
    ],
    "fallbackReplies": [
      "I understand! We have great relief tablets and throat lozenges for that.",
      "Please take two tablets after meals, twice a day, with a full glass of water.",
      "This daytime formula won't make you sleepy at all, so it is safe while working or sightseeing.",
      "Here you go! Rest well and drink plenty of warm water—hope you feel better soon!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_21",
    "title": "Taking a Taxi",
    "titleVi": "Đi taxi / Grab bằng tiếng Anh thực tế",
    "slug": "taking-a-taxi",
    "category": "Travel",
    "cefrLevel": "A1",
    "icon": "🚕",
    "imageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You just got into a taxi or Grab car heading to the airport or Ben Thanh Market. Answer \"Where to?\", ask how long it will take, say if you are in a hurry, ask to drop off, ask the fare, and tip naturally.",
    "contextDescriptionVi": "Bạn vừa lên xe taxi hoặc Grab ở nước ngoài. Hãy nói điểm đến (sân bay hoặc địa chỉ trên điện thoại), hỏi thời gian di chuyển, báo nếu đang vội, nhờ dừng xe đúng chỗ, hỏi giá tiền và boa tiền thừa.",
    "aiRole": "Taxi Driver",
    "userRole": "Passenger",
    "objectives": [
      "Tell the driver your destination (\"To the airport, please\" or show an address) (Nói điểm đến hoặc nhờ đưa tới địa chỉ)",
      "Ask how long the ride takes and mention if you are in a hurry (Hỏi thời gian đi và báo nếu đang vội)",
      "Ask the driver to drop you off and ask for the fare / say \"Keep the change\" (Yêu cầu dừng xe, hỏi giá và thanh toán)"
    ],
    "openingMessage": "Hey there! Hop in. Where to?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "taxi driver",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈtæksi ˌdraɪvər/",
        "meaning": "Tài xế taxi",
        "exampleSentence": "The taxi driver took the fastest route.",
        "exampleTranslation": "Tài xế taxi đã đi tuyến đường nhanh nhất."
      },
      {
        "wordOrPhrase": "airport",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈerˌpɔːrt/",
        "meaning": "Sân bay",
        "exampleSentence": "To the airport, please.",
        "exampleTranslation": "Cho tôi ra sân bay nhé."
      },
      {
        "wordOrPhrase": "address",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/əˈdres/",
        "meaning": "Địa chỉ",
        "exampleSentence": "Can you take me to this address?",
        "exampleTranslation": "Anh chở tôi tới địa chỉ này được không?"
      },
      {
        "wordOrPhrase": "in a hurry",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/ɪn ə ˈhɜːri/",
        "meaning": "Đang vội",
        "exampleSentence": "I'm in a hurry because my flight leaves soon.",
        "exampleTranslation": "Tôi đang hơi vội vì chuyến bay sắp cất cánh."
      },
      {
        "wordOrPhrase": "drop off",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/drɑːp ɒf/",
        "meaning": "Cho xuống xe",
        "exampleSentence": "Can you drop me off here, please?",
        "exampleTranslation": "Anh cho tôi xuống ở đây được không?"
      },
      {
        "wordOrPhrase": "keep the change",
        "partOfSpeech": "Cụm giao tiếp (Expression)",
        "phonetic": "/kiːp ðə tʃeɪndʒ/",
        "meaning": "Giữ tiền thừa nhé (boa cho tài xế)",
        "exampleSentence": "Here is twenty dollars. Keep the change!",
        "exampleTranslation": "Đây là hai mươi đô la. Anh cứ giữ tiền thừa nhé!"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "To the [place], please. / Can you take me to this address?",
        "sentence": "To the airport, please.",
        "translation": "Cho tôi đến sân bay nhé.",
        "purposeVi": "Đáp lại ngay câu hỏi ngắn \"Where to?\" của tài xế khi vừa lên xe.",
        "purposeEn": "Tell the driver where you want to go clearly.",
        "example": "Can you take me to this address, please?",
        "situation": "Tài xế quay lại hỏi ngắn gọn \"Where to?\".",
        "situationEn": "The driver asks \"Where to?\" as soon as you step in.",
        "whenToUse": "Khi nói điểm đến hoặc đưa điện thoại hiển thị địa chỉ.",
        "whenToUseEn": "At the start of a taxi or Grab ride.",
        "explanation": "\"Where to?\" là cách nói rút gọn của \"Where are you going?\". Bạn đáp gọn \"To the + [địa điểm], please.\" hoặc hỏi \"Can you take me to this address?\".",
        "explanationEn": "\"Where to?\" is short for \"Where are you going?\"; reply directly with \"To the [place], please\".",
        "structure": "To the [Địa điểm], please. | Can you take me to this address?",
        "changeablePart": "Thay [Địa điểm] bằng airport, Ben Thanh Market, hotel...",
        "changeablePartEn": "Swap [place] with airport, hotel, train station...",
        "alternativeWords": [
          "the airport",
          "Ben Thanh Market",
          "this address"
        ],
        "applyPrompt": "Bạn muốn đi đến chợ Bến Thành hoặc sân bay. Hãy nói với tài xế.",
        "applyPromptEn": "Tell the driver to take you to Ben Thanh Market or the airport.",
        "applyTarget": "To Ben Thanh Market, please.",
        "examples": [
          {
            "en": "To the airport, please.",
            "vi": "Cho tôi ra sân bay nhé."
          },
          {
            "en": "Can you take me to Ben Thanh Market?",
            "vi": "Anh chở tôi tới chợ Bến Thành được không?"
          }
        ]
      },
      {
        "pattern": "How long will it take? / I'm in a hurry.",
        "sentence": "How long will it take? I'm a bit in a hurry.",
        "translation": "Đi mất bao lâu vậy anh? Tôi đang hơi vội một chút.",
        "purposeVi": "Hỏi ước lượng thời gian di chuyển và nhắc nhẹ tài xế nếu bạn cần đi gấp.",
        "purposeEn": "Ask about trip duration and politely mention if you are rushing.",
        "example": "How long will it take to get there?",
        "situation": "Xe bắt đầu lăn bánh và bạn lo trễ giờ bay hoặc giờ hẹn.",
        "situationEn": "You want to know arrival time because you have a schedule.",
        "whenToUse": "Trong lúc di chuyển khi cần ước lượng thời gian đến nơi.",
        "whenToUseEn": "During the ride to check travel duration.",
        "explanation": "Dùng \"How long will it take?\" để hỏi mất bao lâu, và nói nhẹ nhàng \"I'm in a hurry\" khi đang vội.",
        "explanationEn": "Use \"How long will it take?\" and \"I'm in a hurry\" politely.",
        "structure": "How long will it take? | I'm in a hurry.",
        "changeablePart": "Có thể ghép thêm lý do ngắn nếu muốn.",
        "changeablePartEn": "Use one or both expressions naturally.",
        "alternativeWords": [
          "How long will it take?",
          "in a hurry"
        ],
        "applyPrompt": "Hãy hỏi tài xế đi mất bao lâu và báo là bạn đang vội.",
        "applyPromptEn": "Ask how long it will take and say you are in a hurry.",
        "applyTarget": "How long will it take? I'm in a hurry.",
        "examples": [
          {
            "en": "How long will it take?",
            "vi": "Đi mất bao lâu vậy anh?"
          },
          {
            "en": "I'm in a hurry, sorry!",
            "vi": "Xin lỗi anh, tôi đang hơi vội!"
          }
        ]
      },
      {
        "pattern": "Can you drop me off here? / How much is it? / Keep the change!",
        "sentence": "Can you drop me off here? How much is it?",
        "translation": "Anh cho tôi xuống đây nhé? Hết bao nhiêu tiền vậy anh?",
        "purposeVi": "Xin xuống xe đúng điểm muốn dừng, hỏi tiền cước và boa lịch sự.",
        "purposeEn": "Ask to stop, ask the fare, and tip naturally.",
        "example": "Thank you! Here you go—keep the change!",
        "situation": "Xe đã gần tới nơi bạn muốn xuống.",
        "situationEn": "You spot your destination and want to get out and pay.",
        "whenToUse": "Khi sắp xuống xe và thanh toán tiền cước.",
        "whenToUseEn": "At drop-off and payment.",
        "explanation": "Muốn xuống hẳn nói \"Can you drop me off here?\", muốn ghé dừng chút nói \"Can you stop here, please?\". Khi trả tiền nói \"Keep the change!\" để gửi tiền thừa cho tài xế.",
        "explanationEn": "Use \"drop me off\" for final drop-off, \"stop here\" for a quick pause, and \"Keep the change!\" to tip.",
        "structure": "Can you drop me off here? | How much is it? | Keep the change!",
        "changeablePart": "Có thể chỉ rõ vị trí như \"right in front of the gate\".",
        "changeablePartEn": "Optionally add exact spot like \"at the corner\".",
        "alternativeWords": [
          "drop me off here",
          "How much is it?",
          "Keep the change!"
        ],
        "applyPrompt": "Xe đã tới nơi — hãy nhờ tài xế cho xuống đây và hỏi hết bao nhiêu tiền.",
        "applyPromptEn": "Ask the driver to drop you off here and ask how much it is.",
        "applyTarget": "Can you drop me off here? How much is it?",
        "examples": [
          {
            "en": "Can you drop me off here?",
            "vi": "Anh cho tôi xuống đây được không?"
          },
          {
            "en": "How much is it? Please keep the change!",
            "vi": "Bao nhiêu vậy anh? Anh giữ tiền thừa nhé!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Where are you going? — Stop the car for me to get down!",
        "natural": "Where to? — Can you drop me off here?",
        "noteVi": "Tài xế chỉ hỏi gọn \"Where to?\". Khi muốn xuống xe nhớ dùng cụm động từ \"drop me off\" và khi muốn boa tiền thừa nói \"Keep the change!\" rất tự nhiên.",
        "noteEn": "\"Where to?\" asks destination, \"drop me off\" requests drop-off, and \"Keep the change!\" tips cleanly."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Đường chính đang tắc, tài xế hỏi đi đường vòng hay dừng gần đây",
        "titleEn": "Traffic jam ahead detour",
        "aiOpeningLine": "Whoa, traffic up ahead is completely stuck right before the entrance. Would you like me to drop you off here or go around the corner?",
        "expectedKeywords": [
          "drop",
          "off",
          "here",
          "corner",
          "how much",
          "hurry",
          "please"
        ]
      }
    ],
    "fallbackReplies": [
      "Sure thing! That should take about fifteen minutes depending on traffic. Are you in a hurry?",
      "Got it, I will take the shortcut! We are almost there—where should I pull over?",
      "No problem, let me pull over right here! The fare comes to eighteen dollars.",
      "Thank you so much! Have a safe and pleasant trip!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_22",
    "title": "Hotel Check-in & Room Request",
    "titleVi": "Nhận phòng khách sạn, hỏi Wi-Fi & xử lý sự cố phòng",
    "slug": "hotel-check-in",
    "category": "Travel",
    "cefrLevel": "A2",
    "icon": "🏨",
    "imageUrl": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You arrive at the hotel reception. Greet politely with \"Hi, I have a reservation under the name...\", hand over your passport (\"Here you are\"), ask about breakfast, check-out time, Wi-Fi password, and report if the AC does not work.",
    "contextDescriptionVi": "Bạn đến quầy lễ tân khách sạn nhận phòng đã đặt trước. Hãy báo tên đặt phòng với \"Under the name...\", xuất trình hộ chiếu, hỏi giờ trả phòng, bữa sáng, mật khẩu Wi-Fi và báo nếu máy lạnh chưa chạy.",
    "aiRole": "Front Desk Receptionist",
    "userRole": "Hotel Guest",
    "objectives": [
      "Check in politely using \"Hi, I have a reservation under the name...\" (Báo đặt phòng trước dưới tên của bạn)",
      "Ask essential hotel details: breakfast inclusion, check-out time, and Wi-Fi password (Hỏi bữa sáng, giờ check-out và mật khẩu Wi-Fi)",
      "Report a minor room issue politely (\"The air conditioner doesn't work\") (Báo sự cố phòng như máy lạnh không chạy)"
    ],
    "openingMessage": "Good afternoon, welcome to Sunrise Hotel! How may I help you today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "reservation",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˌrezərˈveɪʃn/",
        "meaning": "Sự đặt chỗ / phòng trước",
        "exampleSentence": "Hi, I have a reservation under the name Minh.",
        "exampleTranslation": "Chào bạn, tôi có đặt phòng trước dưới tên Minh."
      },
      {
        "wordOrPhrase": "under the name",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/ˈʌndər ðə neɪm/",
        "meaning": "Đặt dưới tên (ai đó) — dùng ở khách sạn, nhà hàng",
        "exampleSentence": "The booking is under the name Lan.",
        "exampleTranslation": "Phòng được đặt dưới tên Lan ạ."
      },
      {
        "wordOrPhrase": "check-out",
        "partOfSpeech": "Danh từ / Động từ (Noun/Verb)",
        "phonetic": "/ˈtʃekaʊt/",
        "meaning": "Trả phòng khách sạn",
        "exampleSentence": "What time is check-out tomorrow?",
        "exampleTranslation": "Ngày mai mấy giờ phải trả phòng vậy anh?"
      },
      {
        "wordOrPhrase": "keycard",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈkiːkɑːrd/",
        "meaning": "Thẻ từ mở phòng",
        "exampleSentence": "Here is your keycard for Room 504.",
        "exampleTranslation": "Đây là thẻ phòng 504 của bạn."
      },
      {
        "wordOrPhrase": "air conditioner",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/er kənˈdɪʃənər/",
        "meaning": "Máy điều hòa / máy lạnh",
        "exampleSentence": "Excuse me, the air conditioner doesn't work.",
        "exampleTranslation": "Xin lỗi, máy lạnh trong phòng không hoạt động."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Hi, I have a reservation under the name [Name].",
        "sentence": "Hi, I have a reservation under the name Minh.",
        "translation": "Chào bạn, tôi có đặt phòng trước dưới tên Minh.",
        "purposeVi": "Mở đầu thủ tục nhận phòng lịch sự thay cho cách nói cộc lốc \"I want a room!\".",
        "purposeEn": "Check in smoothly by stating your booking and reservation name.",
        "example": "Here you are—my passport is right here.",
        "situation": "Bạn vừa bước đến quầy lễ tân khách sạn.",
        "situationEn": "You walk up to the hotel front desk.",
        "whenToUse": "Khi làm thủ tục nhận phòng đã đặt trước.",
        "whenToUseEn": "When checking into a pre-booked hotel room.",
        "explanation": "Dùng cấu trúc \"under the name + [Tên]\" (áp dụng tốt cho cả đặt bàn nhà hàng). Khi đưa hộ chiếu hãy nói kèm \"Here you are.\".",
        "explanationEn": "\"Under the name [Name]\" works for hotels and restaurants; say \"Here you are\" when handing over your passport.",
        "structure": "Hi, I have a reservation under the name [Tên]. | Here you are.",
        "changeablePart": "Thay [Tên] bằng tên trên phiếu đặt phòng của bạn.",
        "changeablePartEn": "Replace [Name] with your booking name.",
        "alternativeWords": [
          "Minh",
          "Lan",
          "Here you are"
        ],
        "applyPrompt": "Phòng được đặt dưới tên Minh. Hãy nói với lễ tân để nhận phòng.",
        "applyPromptEn": "Tell the receptionist you have a reservation under the name Minh.",
        "applyTarget": "Hi, I have a reservation under the name Minh.",
        "examples": [
          {
            "en": "Hi, I have a reservation under the name Minh.",
            "vi": "Chào anh, tôi có đặt phòng dưới tên Minh."
          },
          {
            "en": "Here you are!",
            "vi": "Đây ạ! (khi đưa hộ chiếu)"
          }
        ]
      },
      {
        "pattern": "Is breakfast included? / What time is check-out? / What's the Wi-Fi password?",
        "sentence": "Is breakfast included? And what's the Wi-Fi password?",
        "translation": "Phòng có bao gồm bữa sáng không ạ? Và mật khẩu Wi-Fi là gì vậy?",
        "purposeVi": "Hỏi ngay 3 thông tin thiết yếu nhất khi nhận thẻ phòng.",
        "purposeEn": "Ask about breakfast, check-out time, and Wi-Fi password.",
        "example": "What time is check-out?",
        "situation": "Lễ tân đang làm thủ tục đưa thẻ phòng cho bạn.",
        "situationEn": "The receptionist is preparing your room keycard.",
        "whenToUse": "Ngay trước khi bạn rời quầy lễ tân lên phòng.",
        "whenToUseEn": "At the front desk right before going to your room.",
        "explanation": "Ba câu hỏi vàng ở khách sạn: \"Is breakfast included?\", \"What time is check-out?\", và \"What's the Wi-Fi password?\".",
        "explanationEn": "These three concise questions cover everything you need upon arrival.",
        "structure": "Is breakfast included? | What time is check-out? | What's the Wi-Fi password?",
        "changeablePart": "Hỏi lần lượt từng câu rõ ràng.",
        "changeablePartEn": "Ask each question clearly one at a time.",
        "alternativeWords": [
          "breakfast included",
          "check-out",
          "Wi-Fi password"
        ],
        "applyPrompt": "Hãy hỏi lễ tân xem có bao gồm bữa sáng không và mấy giờ trả phòng.",
        "applyPromptEn": "Ask if breakfast is included and what time check-out is.",
        "applyTarget": "Is breakfast included? What time is check-out?",
        "examples": [
          {
            "en": "Is breakfast included?",
            "vi": "Có bao gồm bữa sáng không ạ?"
          },
          {
            "en": "What's the Wi-Fi password?",
            "vi": "Mật khẩu Wi-Fi là gì vậy ạ?"
          }
        ]
      },
      {
        "pattern": "Excuse me, the [item] doesn't work.",
        "sentence": "Excuse me, the air conditioner doesn't work in my room.",
        "translation": "Xin lỗi, máy lạnh trong phòng tôi không hoạt động.",
        "purposeVi": "Báo sự cố thiết bị trong phòng một cách rõ ràng, lịch sự.",
        "purposeEn": "Report a room appliance issue clearly to hotel staff.",
        "example": "The air conditioner doesn't work. Could someone check it?",
        "situation": "Bạn lên phòng nhưng bật máy lạnh không thấy mát.",
        "situationEn": "You check the room and realize the AC is not working.",
        "whenToUse": "Khi thiết bị phòng (máy lạnh, TV, đèn) bị trục trặc.",
        "whenToUseEn": "When something in the room needs maintenance or a room switch.",
        "explanation": "Chỉ cần dùng mẫu gọn: \"The + [tên thiết bị] + doesn't work.\" là lễ tân hiểu ngay.",
        "explanationEn": "\"The [appliance] doesn't work\" is simple and immediately clear to hotel staff.",
        "structure": "Excuse me, the [air conditioner / Wi-Fi / TV] doesn't work.",
        "changeablePart": "Thay tên thiết bị gặp lỗi.",
        "changeablePartEn": "Swap the broken item.",
        "alternativeWords": [
          "air conditioner",
          "Wi-Fi",
          "TV"
        ],
        "applyPrompt": "Máy lạnh phòng không chạy — hãy báo cho lễ tân biết.",
        "applyPromptEn": "Tell the receptionist the air conditioner does not work.",
        "applyTarget": "The air conditioner doesn't work.",
        "examples": [
          {
            "en": "The air conditioner doesn't work.",
            "vi": "Máy lạnh không hoạt động ạ."
          },
          {
            "en": "Could I have a different room, please?",
            "vi": "Tôi có thể đổi sang phòng khác được không ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I want a room! My name is Minh.",
        "natural": "Hi, I have a reservation under the name Minh.",
        "noteVi": "Dùng \"under the name [Tên]\" khi nhắc tên người đặt phòng khách sạn hoặc đặt bàn nhà hàng sẽ lịch sự và chuẩn bản xứ hơn.",
        "noteEn": "Use \"I have a reservation under the name [Name]\" for hotels and restaurants."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Máy lạnh phòng cũ bị hỏng, cần xác nhận đổi sang phòng khác",
        "titleEn": "AC malfunction requiring room change",
        "aiOpeningLine": "Oh no, I apologize! Maintenance says the air conditioner in that room is being repaired. Would you like me to move you to a quiet room on the 5th floor instead?",
        "expectedKeywords": [
          "yes",
          "sure",
          "please",
          "quiet",
          "room",
          "thank",
          "wifi"
        ]
      }
    ],
    "fallbackReplies": [
      "Thank you! May I see your passport, please?",
      "Here is your keycard for Room 402! Breakfast is included from 6:30 to 10 AM, and check-out is at 12 noon.",
      "The Wi-Fi password is \"Sunrise2026\". Oh wait—I heard the air conditioner in 402 might be noisy; let me upgrade you to Room 505 just in case!",
      "Enjoy your stay! Let us know if you need anything else."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_23",
    "title": "Airport Check-in & Baggage Drop",
    "titleVi": "Làm thủ tục check-in sân bay & chọn chỗ ngồi",
    "slug": "airport-check-in",
    "category": "Travel",
    "cefrLevel": "A2",
    "icon": "✈️",
    "imageUrl": "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are at the airport check-in counter. Hand over your passport (\"Here you are\"), state whether you have checked bags (\"Yes, just one\" or \"No, just carry-on\"), choose window or aisle seat, and check boarding time and gate number.",
    "contextDescriptionVi": "Bạn đang làm thủ tục tại quầy check-in sân bay. Hãy đưa hộ chiếu với \"Here you are\", khai báo hành lý ký gửi hay xách tay, chọn ghế cạnh cửa sổ/lối đi và hỏi giờ lên máy bay cùng số cổng.",
    "aiRole": "Airline Check-in Agent",
    "userRole": "Passenger",
    "objectives": [
      "Present your passport and report baggage (\"Yes, just one\" or \"No, just carry-on\") (Đưa hộ chiếu và báo số hành lý ký gửi)",
      "Choose seat preference (\"Window, please\" or \"Aisle, please\") (Chọn ghế cạnh cửa sổ hoặc cạnh lối đi)",
      "Ask for boarding start time and gate number (\"What time does boarding start?\", \"Which gate?\") (Hỏi giờ lên máy bay và số cổng)"
    ],
    "openingMessage": "Good morning and welcome to SkyWings! Can I see your passport, please?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "carry-on",
        "partOfSpeech": "Danh từ / Tính từ (Noun)",
        "phonetic": "/ˈkæri ɑːn/",
        "meaning": "Hành lý xách tay (mang lên khoang máy bay)",
        "exampleSentence": "No checked bags, just carry-on.",
        "exampleTranslation": "Không có hành lý ký gửi, chỉ có hành lý xách tay thôi ạ."
      },
      {
        "wordOrPhrase": "window seat",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈwɪndoʊ siːt/",
        "meaning": "Ghế ngồi cạnh cửa sổ (ngắm mây)",
        "exampleSentence": "Window, please.",
        "exampleTranslation": "Cho tôi ghế cạnh cửa sổ nhé."
      },
      {
        "wordOrPhrase": "aisle seat",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/aɪl siːt/",
        "meaning": "Ghế ngồi cạnh lối đi (dễ đi lại)",
        "exampleSentence": "Aisle, please—I like getting up easily.",
        "exampleTranslation": "Cho tôi ghế cạnh lối đi nhé — tôi thích đi lại cho tiện."
      },
      {
        "wordOrPhrase": "boarding pass",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈbɔːrdɪŋ pæs/",
        "meaning": "Thẻ lên máy bay",
        "exampleSentence": "Here is your boarding pass for Gate 12.",
        "exampleTranslation": "Đây là thẻ lên máy bay của bạn tại Cổng 12."
      },
      {
        "wordOrPhrase": "boarding",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈbɔːrdɪŋ/",
        "meaning": "Giờ / quá trình lên máy bay",
        "exampleSentence": "What time does boarding start?",
        "exampleTranslation": "Mấy giờ bắt đầu lên máy bay vậy ạ?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Here you are. / Yes, just one. / No, just carry-on.",
        "sentence": "Here you are! Yes, just one suitcase to check in.",
        "translation": "Đây ạ! Có, tôi có một vali ký gửi thôi.",
        "purposeVi": "Xuất trình hộ chiếu và báo số lượng hành lý ký gửi thật ngắn gọn.",
        "purposeEn": "Hand over your passport and answer the baggage check question concisely.",
        "example": "No, just carry-on today.",
        "situation": "Nhân viên check-in xin hộ chiếu và hỏi \"Any bags to check in?\".",
        "situationEn": "The check-in agent asks for your passport and checked luggage.",
        "whenToUse": "Ở bước đầu làm thủ tục tại quầy hàng không.",
        "whenToUseEn": "At the start of airport check-in.",
        "explanation": "Khi đưa hộ chiếu nói \"Here you are.\" Nếu gửi 1 vali đáp \"Yes, just one.\", nếu chỉ xách tay nói \"No, just carry-on.\".",
        "explanationEn": "Reply \"Yes, just one\" for one checked suitcase or \"No, just carry-on\" for cabin bags only.",
        "structure": "Here you are. | [Yes, just one / No, just carry-on].",
        "changeablePart": "Thay số lượng hành lý (just one, two bags, just carry-on).",
        "changeablePartEn": "Adjust bag count as needed.",
        "alternativeWords": [
          "Here you are",
          "Yes, just one",
          "No, just carry-on"
        ],
        "applyPrompt": "Bạn có một vali ký gửi — hãy đưa hộ chiếu và báo với nhân viên.",
        "applyPromptEn": "Hand over your passport and say you have one bag to check in.",
        "applyTarget": "Here you are. Yes, just one.",
        "examples": [
          {
            "en": "Here you are. Yes, just one.",
            "vi": "Đây ạ. Có một kiện ký gửi thôi."
          },
          {
            "en": "No, just carry-on.",
            "vi": "Không, chỉ có hành lý xách tay thôi ạ."
          }
        ]
      },
      {
        "pattern": "Window, please. / Aisle, please.",
        "sentence": "Window, please!",
        "translation": "Cho tôi ghế cạnh cửa sổ nhé!",
        "purposeVi": "Chọn nhanh vị trí ghế ngồi khi nhân viên hỏi \"Aisle or window?\".",
        "purposeEn": "Pick a window or aisle seat concisely.",
        "example": "Aisle seat, please.",
        "situation": "Nhân viên hỏi \"Aisle or window?\" — câu hỏi cực ngắn gọn tại sân bay.",
        "situationEn": "The agent asks \"Aisle or window?\".",
        "whenToUse": "Khi được chọn vị trí ghế ngồi trên máy bay.",
        "whenToUseEn": "When selecting your seat preference.",
        "explanation": "Aisle = lối đi (chữ s câm, đọc là /aɪl/), Window = cửa sổ. Bạn thích ngắm mây nói \"Window, please\", thích đi lại dễ nói \"Aisle, please\".",
        "explanationEn": "\"Aisle\" (silent s) is next to the walkway; \"window\" looks outside.",
        "structure": "[Window / Aisle], please.",
        "changeablePart": "Chọn \"Window\" hoặc \"Aisle\".",
        "changeablePartEn": "Pick Window or Aisle.",
        "alternativeWords": [
          "Window, please",
          "Aisle, please"
        ],
        "applyPrompt": "Bạn muốn chọn ghế ngồi cạnh cửa sổ để ngắm mây.",
        "applyPromptEn": "Ask for a window seat.",
        "applyTarget": "Window, please.",
        "examples": [
          {
            "en": "Window, please.",
            "vi": "Ghế cạnh cửa sổ nhé ạ."
          },
          {
            "en": "Aisle, please.",
            "vi": "Ghế cạnh lối đi nhé ạ."
          }
        ]
      },
      {
        "pattern": "What time does boarding start? Which gate?",
        "sentence": "What time does boarding start, and which gate is it?",
        "translation": "Mấy giờ bắt đầu lên máy bay và cổng số mấy vậy ạ?",
        "purposeVi": "Kiểm tra giờ lên tàu bay và số cổng ngay khi nhận thẻ lên máy bay.",
        "purposeEn": "Confirm boarding time and departure gate on your boarding pass.",
        "example": "Gate twelve? Thank you!",
        "situation": "Nhân viên vừa in xong thẻ lên máy bay đưa cho bạn.",
        "situationEn": "The agent hands back your passport and boarding pass.",
        "whenToUse": "Khi nhận boarding pass để chắc chắn không trễ giờ và đi đúng cổng.",
        "whenToUseEn": "Right as you receive your boarding pass.",
        "explanation": "Hai câu ngắn giúp bạn nắm chắc giờ lên máy bay (\"What time does boarding start?\") và số cổng (\"Which gate?\").",
        "explanationEn": "Confirm both \"What time does boarding start?\" and \"Which gate?\" before heading to security.",
        "structure": "What time does boarding start? | Which gate?",
        "changeablePart": "Có thể hỏi 1 hoặc cả 2 ý ngắn gọn.",
        "changeablePartEn": "Ask either or both clearly.",
        "alternativeWords": [
          "What time does boarding start?",
          "Which gate?"
        ],
        "applyPrompt": "Nhận thẻ xong, hãy hỏi mấy giờ lên máy bay và cổng số mấy.",
        "applyPromptEn": "Ask what time boarding starts and which gate.",
        "applyTarget": "What time does boarding start? Which gate?",
        "examples": [
          {
            "en": "What time does boarding start?",
            "vi": "Mấy giờ bắt đầu lên máy bay ạ?"
          },
          {
            "en": "Which gate?",
            "vi": "Cổng số mấy vậy ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I want a seat near the glass window to look outside.",
        "natural": "Window, please.",
        "noteVi": "Khi nhân viên hỏi \"Aisle or window?\", chỉ cần đáp ngắn gọn \"Window, please.\" hoặc \"Aisle, please.\" (lưu ý từ \"aisle\" phát âm là /aɪl/, chữ s câm).",
        "noteEn": "Reply simply \"Window, please\" or \"Aisle, please\" (aisle has a silent s)."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Ghế cửa sổ hàng đầu đã hết, nhân viên gợi ý hàng sau hoặc lối đi",
        "titleEn": "Front window seat full",
        "aiOpeningLine": "Front window seats are full today. I do have a window seat near the back, or an aisle seat in row 10—which do you prefer?",
        "expectedKeywords": [
          "window",
          "aisle",
          "row",
          "back",
          "please",
          "gate",
          "boarding"
        ]
      }
    ],
    "fallbackReplies": [
      "Thank you! Any bags to check in today?",
      "Got it—please place your bag on the scale. Would you like an aisle or window seat?",
      "Here is your boarding pass! You are flying out of Gate 12, and boarding starts at 2:30 PM.",
      "You are all set! Have a wonderful flight!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_24",
    "title": "On the Airplane",
    "titleVi": "Giao tiếp trên máy bay: chọn suất ăn, xin chăn & ngả ghế",
    "slug": "on-the-airplane",
    "category": "Travel",
    "cefrLevel": "A2",
    "icon": "🛫",
    "imageUrl": "https://images.unsplash.com/photo-1540339832862-474599807836?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are on an international flight. Choose your meal (\"Chicken, please\") and drink (\"Water, please\"), politely call the flight attendant with \"Excuse me\", ask for a blanket or overhead bin help, and check before reclining your seat.",
    "contextDescriptionVi": "Bạn đang ngồi trên chuyến bay quốc tế. Hãy thực hành chọn món ăn khi tiếp viên đẩy xe tới, gọi tiếp viên lịch sự bằng \"Excuse me\", xin thêm chăn ấm khi bị lạnh, nhờ cất túi nặng và hỏi ý kiến người sau trước khi ngả ghế.",
    "aiRole": "Flight Attendant",
    "userRole": "Passenger",
    "objectives": [
      "Choose meal and drink options politely (\"Chicken, please\", \"Water, please\") (Chọn suất ăn và đồ uống với tiếp viên)",
      "Get attention politely using \"Excuse me\" and ask for a blanket or bag help (Gọi tiếp viên bằng \"Excuse me\", xin chăn hoặc nhờ giúp cất túi)",
      "Ask the passenger behind politely before reclining (\"Do you mind if I recline my seat?\") (Hỏi lịch sự trước khi ngả ghế)"
    ],
    "openingMessage": "Good evening! Dinner service is ready—would you like chicken or beef?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "blanket",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈblæŋkɪt/",
        "meaning": "Chiếc chăn đắp trên máy bay",
        "exampleSentence": "Excuse me, can I have a blanket, please?",
        "exampleTranslation": "Xin lỗi, cho tôi xin một chiếc chăn được không ạ?"
      },
      {
        "wordOrPhrase": "recline",
        "partOfSpeech": "Động từ (Verb)",
        "phonetic": "/rɪˈklaɪn/",
        "meaning": "Ngả lưng ghế ra sau",
        "exampleSentence": "Do you mind if I recline my seat?",
        "exampleTranslation": "Bạn có phiền nếu tôi ngả ghế ra sau một chút không?"
      },
      {
        "wordOrPhrase": "seatbelt",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈsiːtbelt/",
        "meaning": "Dây an toàn",
        "exampleSentence": "Please fasten your seatbelt during turbulence.",
        "exampleTranslation": "Vui lòng thắt dây an toàn khi máy bay rung lắc."
      },
      {
        "wordOrPhrase": "anything to drink",
        "partOfSpeech": "Câu hỏi phục vụ (Phrase)",
        "phonetic": "/ˈeniθɪŋ tuː drɪŋk/",
        "meaning": "Bạn có muốn uống gì không?",
        "exampleSentence": "Anything to drink? — Water, please.",
        "exampleTranslation": "Bạn dùng đồ uống gì không? — Cho tôi nước lọc nhé."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "[Chicken / Beef / Water], please.",
        "sentence": "Chicken, please. And water, please.",
        "translation": "Cho tôi món gà nhé. Và cho tôi nước lọc nữa ạ.",
        "purposeVi": "Chọn nhanh đồ ăn và thức uống khi tiếp viên hỏi \"Chicken or beef?\" / \"Anything to drink?\".",
        "purposeEn": "Select your in-flight meal and beverage politely.",
        "example": "Beef, please. Could I have orange juice too?",
        "situation": "Tiếp viên đẩy xe đồ ăn tới hàng ghế của bạn và hỏi \"Chicken or beef?\".",
        "situationEn": "The flight attendant stops by your row with the meal cart.",
        "whenToUse": "Khi tiếp viên phục vụ bữa ăn hoặc đồ uống trên chuyến bay.",
        "whenToUseEn": "During in-flight meal and beverage service.",
        "explanation": "Chỉ cần nói tên món kèm \"please\" (\"Chicken, please\", \"Water, please\") là gọn gàng và lịch sự.",
        "explanationEn": "Naming the option plus \"please\" is fast, natural, and polite on flights.",
        "structure": "[Chicken / Beef / Water / Juice], please.",
        "changeablePart": "Thay món theo thực đơn tiếp viên vừa đọc.",
        "changeablePartEn": "Swap meal or drink options.",
        "alternativeWords": [
          "Chicken, please",
          "Beef, please",
          "Water, please"
        ],
        "applyPrompt": "Hãy chọn món gà và xin một cốc nước lọc từ tiếp viên.",
        "applyPromptEn": "Order chicken and water politely.",
        "applyTarget": "Chicken, please. And water, please.",
        "examples": [
          {
            "en": "Chicken, please.",
            "vi": "Cho tôi suất gà nhé."
          },
          {
            "en": "Water, please.",
            "vi": "Cho tôi nước lọc nhé."
          }
        ]
      },
      {
        "pattern": "Excuse me, can I have a blanket, please?",
        "sentence": "Excuse me, can I have a blanket, please?",
        "translation": "Xin lỗi, cho tôi xin một chiếc chăn được không ạ?",
        "purposeVi": "Gọi tiếp viên lịch sự (không nói \"Hey!\") để xin chăn hoặc nhờ cất vali nặng.",
        "purposeEn": "Politely get a flight attendant's attention to ask for comfort items.",
        "example": "Excuse me, could you help me with my bag?",
        "situation": "Khoang máy bay bật điều hòa hơi lạnh và bạn cần thêm chăn.",
        "situationEn": "The cabin feels chilly and you want a blanket.",
        "whenToUse": "Khi cần gọi tiếp viên hỗ trợ trên máy bay.",
        "whenToUseEn": "Whenever requesting assistance from cabin crew.",
        "explanation": "Tuyệt đối đừng gọi tiếp viên bằng \"Hey!\" — luôn bắt đầu bằng \"Excuse me,\" rồi dùng \"Can I have..., please?\" hoặc \"Could you help me...?\".",
        "explanationEn": "Never say \"Hey!\" to crew; always start with \"Excuse me\".",
        "structure": "Excuse me, [can I have a blanket, please / could you help me with my bag]?",
        "changeablePart": "Đổi yêu cầu sang blanket (chăn), pillow (gối), hoặc help me with my bag.",
        "changeablePartEn": "Swap blanket with pillow, water, or bag assistance.",
        "alternativeWords": [
          "Excuse me",
          "a blanket",
          "help me with my bag"
        ],
        "applyPrompt": "Bạn đang bị lạnh trên máy bay và muốn gọi tiếp viên xin một chiếc chăn.",
        "applyPromptEn": "Call the flight attendant politely to ask for a blanket.",
        "applyTarget": "Excuse me, can I have a blanket, please?",
        "examples": [
          {
            "en": "Excuse me, can I have a blanket, please?",
            "vi": "Xin lỗi, cho tôi xin cái chăn được không ạ?"
          },
          {
            "en": "Excuse me, could you help me with my bag?",
            "vi": "Xin lỗi, bạn giúp tôi cất túi lên khoang với nhé?"
          }
        ]
      },
      {
        "pattern": "Do you mind if I recline my seat?",
        "sentence": "Excuse me, do you mind if I recline my seat?",
        "translation": "Xin lỗi, bạn có phiền nếu tôi ngả ghế ra sau một chút không?",
        "purposeVi": "Hỏi ý kiến người ngồi sau thật tinh tế trước khi ngả lưng ghế.",
        "purposeEn": "Politely check with the passenger behind you before reclining.",
        "example": "Do you mind if I recline my seat a little bit?",
        "situation": "Sau bữa ăn, bạn muốn ngả ghế nghỉ ngơi.",
        "situationEn": "After eating, you want to recline your seat to rest.",
        "whenToUse": "Ngay trước khi bấm nút ngả ghế trên máy bay hoặc tàu xe.",
        "whenToUseEn": "Before reclining your seat during a flight or train ride.",
        "explanation": "Câu \"Do you mind if I...?\" giúp tránh làm đổ đồ ăn của người phía sau và cực kỳ ghi điểm về phép lịch sự.",
        "explanationEn": "Checking first avoids bumping the person behind you.",
        "structure": "Do you mind if I recline my seat?",
        "changeablePart": "Có thể thêm \"a little\" ở cuối.",
        "changeablePartEn": "Optionally add \"a bit\" at the end.",
        "alternativeWords": [
          "recline my seat",
          "Do you mind",
          "Excuse me"
        ],
        "applyPrompt": "Hãy hỏi lịch sự xem có thể ngả ghế được không.",
        "applyPromptEn": "Ask politely if you can recline your seat.",
        "applyTarget": "Do you mind if I recline my seat?",
        "examples": [
          {
            "en": "Do you mind if I recline my seat?",
            "vi": "Có phiền nếu tôi ngả ghế không ạ?"
          },
          {
            "en": "Thank you so much!",
            "vi": "Cảm ơn nhiều ạ!"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Hey! Give me a blanket!",
        "natural": "Excuse me, can I have a blanket, please?",
        "noteVi": "Khi gọi tiếp viên trên máy bay không nên nói \"Hey!\"; hãy gọi nhẹ nhàng \"Excuse me\", và khi đèn báo bật lên nhớ hiệu lệnh \"Fasten your seatbelt\" (Thắt dây an toàn).",
        "noteEn": "Avoid \"Hey!\" with cabin crew; say \"Excuse me, can I have..., please?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "choice_change",
        "titleVi": "Suất gà vừa hết, chỉ còn thịt bò hoặc món chay",
        "titleEn": "Chicken meal ran out",
        "aiOpeningLine": "Oh, I'm sorry—we just served the last chicken meal. Would you like beef or pasta instead?",
        "expectedKeywords": [
          "beef",
          "pasta",
          "please",
          "water",
          "thank",
          "blanket"
        ]
      }
    ],
    "fallbackReplies": [
      "Sure thing! Anything to drink with that—water, juice, or coffee?",
      "Here you go! Let me know if the cabin gets chilly later.",
      "Of course! Here is a fresh warm blanket for you. Oh, and the passenger behind finished eating so feel free to recline!",
      "Wait—please remember to fasten your seatbelt while resting. Have a smooth flight!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_25",
    "title": "Going Through Immigration",
    "titleVi": "Trả lời hải quan & nhập cảnh sân bay ngắn gọn, tự tin",
    "slug": "going-through-immigration",
    "category": "Travel",
    "cefrLevel": "A2",
    "icon": "🛂",
    "imageUrl": "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are at passport control / immigration upon landing abroad. Answer clearly and concisely about your travel purpose (\"I'm here on vacation\" or \"on business\"), length of stay, hotel address, and customs declaration (\"No, nothing\").",
    "contextDescriptionVi": "Bạn vừa hạ cánh và đứng trước quầy nhập cảnh & hải quan. Hãy trả lời thật ngắn gọn, rõ ràng và mỉm cười về mục đích chuyến đi (du lịch/công tác), thời gian lưu trú, nơi ở và khai báo hải quan.",
    "aiRole": "Immigration & Customs Officer",
    "userRole": "Traveler",
    "objectives": [
      "State your trip purpose clearly (\"I'm here on vacation\" or \"I'm here on business\") (Nêu rõ mục đích đi du lịch hay công tác)",
      "Answer stay duration and accommodation address concisely (Trả lời thời gian ở lại và tên khách sạn)",
      "Respond clearly at customs (\"Anything to declare?\" -> \"No, nothing.\") (Trả lời quầy hải quan rõ ràng)"
    ],
    "openingMessage": "Next, please. Passport, please—and what's the purpose of your visit?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "on vacation",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/ɑːn veɪˈkeɪʃn/",
        "meaning": "Đi du lịch / nghỉ mát",
        "exampleSentence": "I'm here on vacation for five days.",
        "exampleTranslation": "Tôi đến đây du lịch trong năm ngày."
      },
      {
        "wordOrPhrase": "on business",
        "partOfSpeech": "Cụm giới từ (Prepositional phrase)",
        "phonetic": "/ɑːn ˈbɪznəs/",
        "meaning": "Đi công tác",
        "exampleSentence": "I'm here on business for one week.",
        "exampleTranslation": "Tôi sang đây công tác trong một tuần."
      },
      {
        "wordOrPhrase": "purpose of your visit",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈpɜːrpəs ʌv jʊər ˈvɪzɪt/",
        "meaning": "Mục đích chuyến đi của bạn",
        "exampleSentence": "What's the purpose of your visit today?",
        "exampleTranslation": "Mục đích chuyến đi hôm nay của bạn là gì?"
      },
      {
        "wordOrPhrase": "declare",
        "partOfSpeech": "Động từ (Verb)",
        "phonetic": "/dɪˈkler/",
        "meaning": "Khai báo (hải quan)",
        "exampleSentence": "Anything to declare? — No, nothing.",
        "exampleTranslation": "Có gì cần khai báo không? — Không, không có gì ạ."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'm here on [vacation / business].",
        "sentence": "Here you are. I'm here on vacation!",
        "translation": "Đây ạ. Tôi đến đây để đi du lịch!",
        "purposeVi": "Trả lời mục đích nhập cảnh ngắn gọn, tự tin cho nhân viên hải quan.",
        "purposeEn": "State the purpose of your visit clearly at border control.",
        "example": "I'm here on business for three days.",
        "situation": "Nhân viên nhập cảnh hỏi \"Passport, please. What's the purpose of your visit?\".",
        "situationEn": "The officer asks for your passport and reason for visiting.",
        "whenToUse": "Tại quầy kiểm tra hộ chiếu khi mới đáp xuống sân bay nước ngoài.",
        "whenToUseEn": "At the immigration counter upon arrival.",
        "explanation": "Trả lời ngắn, rõ, mỉm cười: \"Here you are.\" rồi \"I'm here on vacation.\" (du lịch) hoặc \"I'm here on business.\" (công tác).",
        "explanationEn": "Keep immigration answers short, clear, and polite: \"on vacation\" or \"on business\".",
        "structure": "I'm here on [vacation / business].",
        "changeablePart": "Chọn \"vacation\" hoặc \"business\".",
        "changeablePartEn": "Pick \"vacation\" or \"business\".",
        "alternativeWords": [
          "on vacation",
          "on business",
          "Here you are"
        ],
        "applyPrompt": "Bạn đi du lịch 5 ngày. Hãy trả lời mục đích chuyến đi của bạn.",
        "applyPromptEn": "Tell the officer you are here on vacation.",
        "applyTarget": "I'm here on vacation.",
        "examples": [
          {
            "en": "I'm here on vacation.",
            "vi": "Tôi đến đây để du lịch ạ."
          },
          {
            "en": "I'm here on business.",
            "vi": "Tôi đi công tác ạ."
          }
        ]
      },
      {
        "pattern": "For [duration]. / At the [hotel name]. / No, nothing.",
        "sentence": "Five days, and I am staying at the Sunrise Hotel.",
        "translation": "Năm ngày ạ, và tôi ở tại khách sạn Sunrise.",
        "purposeVi": "Trả lời nhanh 3 câu hỏi kế tiếp: ở bao lâu, ở đâu, có gì khai báo không.",
        "purposeEn": "Answer length of stay, hotel address, and customs checks concisely.",
        "example": "Anything to declare? — No, nothing.",
        "situation": "Nhân viên hỏi \"How long are you staying?\", \"Where are you staying?\" và hải quan hỏi \"Anything to declare?\".",
        "situationEn": "The officer asks your stay duration, hotel, and customs items.",
        "whenToUse": "Trong lúc hoàn tất thủ tục nhập cảnh và qua cổng hải quan.",
        "whenToUseEn": "During follow-up immigration and customs questions.",
        "explanation": "Không cần trả lời dài dòng dễ rối: chỉ cần \"Five days.\", \"At the Sunrise Hotel.\", và qua hải quan đáp \"No, nothing.\".",
        "explanationEn": "Concise factual answers (\"Five days\", \"At the Sunrise Hotel\", \"No, nothing\") are best at customs.",
        "structure": "[Số ngày/tuần]. | At the [Tên khách sạn]. | No, nothing.",
        "changeablePart": "Thay số ngày và tên khách sạn thực tế của bạn.",
        "changeablePartEn": "Adjust stay length and hotel name.",
        "alternativeWords": [
          "Five days",
          "One week",
          "At the Sunrise Hotel",
          "No, nothing"
        ],
        "applyPrompt": "Hãy nói bạn ở lại 5 ngày tại Sunrise Hotel.",
        "applyPromptEn": "Say you are staying for five days at the Sunrise Hotel.",
        "applyTarget": "Five days, at the Sunrise Hotel.",
        "examples": [
          {
            "en": "Five days, at the Sunrise Hotel.",
            "vi": "Năm ngày, tại khách sạn Sunrise ạ."
          },
          {
            "en": "No, nothing.",
            "vi": "Không có gì cần khai báo ạ."
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I come to your country because I want to travel for five days...",
        "natural": "I'm here on vacation. Five days.",
        "noteVi": "Khi qua cửa nhập cảnh chỉ cần trả lời ngắn gọn, rõ ràng và mỉm cười (\"on vacation\", \"one week\", \"At the Sunrise Hotel\", \"No, nothing\").",
        "noteEn": "At immigration, short, clear, polite answers work much better than long explanations."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Kiểm tra vé khứ hồi và khai báo hải quan",
        "titleEn": "Return ticket & customs check",
        "aiOpeningLine": "Got it. And do you have a return ticket booked, and anything to declare in your luggage today?",
        "expectedKeywords": [
          "yes",
          "return",
          "ticket",
          "no",
          "nothing",
          "five",
          "days"
        ]
      }
    ],
    "fallbackReplies": [
      "Thank you! How long are you staying?",
      "Got it. And where are you staying during your trip?",
      "Great, here is your passport—enjoy your stay! Wait, at customs over there: anything to declare in your bags?",
      "Alright, welcome and have a wonderful trip!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_26",
    "title": "Exchanging Money at the Airport",
    "titleVi": "Đổi tiền ngoại tệ, hỏi tỷ giá & xin tiền lẻ tại sân bay",
    "slug": "exchanging-money-at-airport",
    "category": "Shopping",
    "cefrLevel": "A2",
    "icon": "💱",
    "imageUrl": "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You just landed with local cash only and need to exchange money at the airport booth. Ask where the currency exchange is, exchange 100–200 dollars politely using \"I'd like to...\", check the exchange rate and fee, and ask for small bills.",
    "contextDescriptionVi": "Bạn vừa xuống sân bay và cần đổi tiền tại quầy ngoại tệ. Hãy hỏi chỗ đổi tiền, yêu cầu đổi 100 hoặc 200 đô thật lịch sự với \"I'd like to...\", hỏi tỷ giá, hỏi có mất phí không và xin thêm ít tiền lẻ để đi taxi.",
    "aiRole": "Currency Exchange Clerk",
    "userRole": "Traveler",
    "objectives": [
      "Ask where to exchange currency and state the amount (\"Where can I exchange money?\", \"I'd like to exchange 100 dollars\") (Hỏi chỗ đổi tiền và nêu số tiền muốn đổi)",
      "Check the exchange rate and possible service fee (\"What's the exchange rate?\", \"Is there a fee?\") (Hỏi tỷ giá và phí giao dịch)",
      "Ask for small bills politely for taxis and water (\"Can I have some small bills, please?\") (Xin thêm tiền lẻ để tiện trả taxi/mua nước)"
    ],
    "openingMessage": "Hello! Welcome to Airport Currency Exchange. How much would you like to exchange today?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "exchange money",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/ɪksˈtʃeɪndʒ ˈmʌni/",
        "meaning": "Đổi tiền",
        "exampleSentence": "Excuse me, where can I exchange money?",
        "exampleTranslation": "Xin phép cho hỏi tôi có thể đổi tiền ở đâu ạ?"
      },
      {
        "wordOrPhrase": "exchange rate",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ɪksˈtʃeɪndʒ reɪt/",
        "meaning": "Tỷ giá hối đoái",
        "exampleSentence": "What's the exchange rate today?",
        "exampleTranslation": "Tỷ giá hôm nay bao nhiêu vậy ạ?"
      },
      {
        "wordOrPhrase": "fee",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/fiː/",
        "meaning": "Phí dịch vụ / Phí giao dịch",
        "exampleSentence": "Is there a fee for exchanging cash?",
        "exampleTranslation": "Đổi tiền mặt có mất phí không ạ?"
      },
      {
        "wordOrPhrase": "small bills",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/smɔːl bɪlz/",
        "meaning": "Tiền lẻ / Tiền mệnh giá nhỏ (dễ đi taxi, mua nước)",
        "exampleSentence": "Can I have some small bills, please?",
        "exampleTranslation": "Cho tôi xin một ít tiền lẻ được không ạ?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'd like to exchange [amount] dollars, please.",
        "sentence": "I'd like to exchange 100 dollars, please.",
        "translation": "Tôi muốn đổi 100 đô la, làm ơn.",
        "purposeVi": "Nêu số tiền cần đổi một cách lịch sự với mẫu câu \"I'd like to...\".",
        "purposeEn": "State how much money you want to exchange politely.",
        "example": "I'd like to exchange 200 dollars into local currency.",
        "situation": "Bạn đứng trước quầy đổi tiền ở sân bay.",
        "situationEn": "You arrive at the airport currency exchange counter.",
        "whenToUse": "Khi mở đầu giao dịch đổi tiền hoặc đặt dịch vụ.",
        "whenToUseEn": "When requesting a currency exchange.",
        "explanation": "Dùng \"I'd like to...\" nghe lịch sự hơn nhiều ở sân bay, khách sạn và nhà hàng. Nếu chưa tìm thấy quầy, hỏi \"Where can I exchange money?\".",
        "explanationEn": "\"I'd like to...\" is polite and essential across airports, hotels, and restaurants.",
        "structure": "Where can I exchange money? | I'd like to exchange + [Số tiền], please.",
        "changeablePart": "Thay số tiền (100 dollars, 200 dollars...).",
        "changeablePartEn": "Swap the dollar amount you want to exchange.",
        "alternativeWords": [
          "100 dollars",
          "200 dollars",
          "exchange money"
        ],
        "applyPrompt": "Bạn muốn đổi 100 đô la. Hãy nói lịch sự với nhân viên quầy.",
        "applyPromptEn": "Tell the clerk you would like to exchange 100 dollars.",
        "applyTarget": "I'd like to exchange 100 dollars, please.",
        "examples": [
          {
            "en": "I'd like to exchange 100 dollars, please.",
            "vi": "Tôi muốn đổi 100 đô la nhé."
          },
          {
            "en": "Where can I exchange money?",
            "vi": "Tôi có thể đổi tiền ở đâu ạ?"
          }
        ]
      },
      {
        "pattern": "What's the exchange rate? / Is there a fee? / Can I have some small bills, please?",
        "sentence": "What's the exchange rate? Is there a fee? And can I have some small bills, please?",
        "translation": "Tỷ giá hôm nay bao nhiêu? Có mất phí không? Và cho tôi xin ít tiền lẻ nhé?",
        "purposeVi": "Kiểm tra tỷ giá, phí giao dịch và xin tiền mệnh giá nhỏ trước khi chốt đổi.",
        "purposeEn": "Check rates, ask about commission fees, and request small bills.",
        "example": "Can I have some small bills, please?",
        "situation": "Trước khi nhân viên đếm tiền đưa bạn.",
        "situationEn": "Before the clerk counts out the banknotes.",
        "whenToUse": "Khi muốn nắm rõ số tiền thực nhận và có tiền lẻ đi taxi/mua nước.",
        "whenToUseEn": "Whenever exchanging cash abroad.",
        "explanation": "Câu \"Can I have some small bills, please?\" cực kỳ hữu ích vì tiền mệnh giá nhỏ rất tiện trả taxi, mua nước hay tiền boa.",
        "explanationEn": "Asking for small bills saves trouble later when paying taxis or tips.",
        "structure": "What's the exchange rate? | Is there a fee? | Can I have some small bills, please?",
        "changeablePart": "Hỏi từng câu rõ ràng để kiểm tra trước khi nhận tiền.",
        "changeablePartEn": "Ask about rate, fee, and small denominations clearly.",
        "alternativeWords": [
          "exchange rate",
          "Is there a fee?",
          "small bills"
        ],
        "applyPrompt": "Hãy hỏi tỷ giá và xin thêm ít tiền lẻ để tiện đi taxi.",
        "applyPromptEn": "Ask for the exchange rate and some small bills.",
        "applyTarget": "What's the exchange rate? Can I have some small bills, please?",
        "examples": [
          {
            "en": "What's the exchange rate? Is there a fee?",
            "vi": "Tỷ giá hôm nay bao nhiêu? Có mất phí không ạ?"
          },
          {
            "en": "Can I have some small bills, please?",
            "vi": "Cho tôi xin một ít tiền lẻ nhé?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Give me small money to pay taxi driver.",
        "natural": "Can I have some small bills, please?",
        "noteVi": "Dùng \"I'd like to...\" để giao dịch lịch sự hơn và nhớ cụm \"small bills\" (= tiền lẻ, tiền mệnh giá nhỏ) thay vì dịch chữ \"small money\".",
        "noteEn": "Ask for \"small bills\" (never \"small money\") when requesting smaller banknotes."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Có phí giao dịch nhỏ hoặc thiếu tiền lẻ nếu không nhắc",
        "titleEn": "Service fee & large bill warning",
        "aiOpeningLine": "Our rate today is 25,000 per dollar with no commission fee, though we mostly have large notes left—do you still want to exchange 100 dollars or check if we have some small bills?",
        "expectedKeywords": [
          "yes",
          "small",
          "bills",
          "please",
          "exchange",
          "hundred",
          "thank"
        ]
      }
    ],
    "fallbackReplies": [
      "Today's rate is quite good and there is no extra fee for cash.",
      "Sure, 100 dollars! Would you like mostly large notes or some small bills as well?",
      "Of course! Let me mix in plenty of small bills for your taxi and snacks.",
      "Please go ahead and count it—all set! Thank you and enjoy your stay!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_27",
    "title": "Buying a Travel SIM Card",
    "titleVi": "Mua SIM du lịch, hỏi gói data & nhờ cài đặt giúp",
    "slug": "buying-a-travel-sim-card",
    "category": "Shopping",
    "cefrLevel": "A2",
    "icon": "📶",
    "imageUrl": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You need mobile data right away to book a Grab or message family. Visit an airport SIM booth, ask to buy a SIM card, check data plans and allowances, ask the price, and ask the staff to set it up on your phone.",
    "contextDescriptionVi": "Vừa hạ cánh bạn chưa có sóng hay mạng để đặt xe và nhắn tin. Hãy ra quầy SIM hỏi mua thẻ SIM du lịch, hỏi gói dữ liệu (data plan), dung lượng, giá tiền và nhờ nhân viên cài đặt giúp vào máy.",
    "aiRole": "Telecom Counter Staff",
    "userRole": "Traveler",
    "objectives": [
      "Request a SIM card and state your stay length (\"I'd like to buy a SIM card, please\") (Hỏi mua SIM và báo số ngày ở lại)",
      "Ask about data plans, allowance, and price (\"Do you have a data plan?\", \"How much data is included?\", \"How much is it?\") (Hỏi gói cước, dung lượng và giá)",
      "Ask the staff to help install and activate the SIM (\"Can you set it up for me?\") (Nhờ nhân viên lắp và cài đặt giúp)"
    ],
    "openingMessage": "Hi! Need mobile internet while you're here? How long are you staying?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "SIM card",
        "partOfSpeech": "Danh từ (Noun phrase)",
        "phonetic": "/sɪm kɑːrd/",
        "meaning": "Thẻ SIM điện thoại",
        "exampleSentence": "I'd like to buy a SIM card, please.",
        "exampleTranslation": "Tôi muốn mua một chiếc SIM điện thoại nhé."
      },
      {
        "wordOrPhrase": "data plan",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈdeɪtə plæn/",
        "meaning": "Gói dữ liệu mạng di động",
        "exampleSentence": "Do you have a data plan for one week?",
        "exampleTranslation": "Bên bạn có gói data cho 1 tuần không?"
      },
      {
        "wordOrPhrase": "unlimited data",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ʌnˈlɪmɪtɪd ˈdeɪtə/",
        "meaning": "Dùng mạng không giới hạn dung lượng",
        "exampleSentence": "We also have a plan with unlimited data.",
        "exampleTranslation": "Chúng tôi cũng có gói dùng mạng không giới hạn."
      },
      {
        "wordOrPhrase": "set it up",
        "partOfSpeech": "Cụm động từ (Phrasal verb)",
        "phonetic": "/set ɪt ʌp/",
        "meaning": "Cài đặt / thiết lập kích hoạt giúp",
        "exampleSentence": "Can you set it up for me?",
        "exampleTranslation": "Bạn cài đặt giúp tôi được không?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I'd like to buy a SIM card, please. Do you have a data plan?",
        "sentence": "I'd like to buy a SIM card, please. Do you have a data plan for one week?",
        "translation": "Tôi muốn mua một cái SIM. Bạn có gói data 1 tuần không?",
        "purposeVi": "Yêu cầu mua SIM và hỏi gói cước phù hợp với số ngày du lịch.",
        "purposeEn": "Ask to buy a travel SIM and check suitable data plans.",
        "example": "How much data is included, and how much is it?",
        "situation": "Bạn vừa tới quầy bán SIM tại sảnh sân bay.",
        "situationEn": "You stop by the telecom kiosk in the arrivals hall.",
        "whenToUse": "Khi mua SIM du lịch hoặc eSIM tại nước ngoài.",
        "whenToUseEn": "When buying a SIM card abroad.",
        "explanation": "Nói ngắn gọn \"I'd like to buy a SIM card, please.\", sau đó hỏi \"Do you have a data plan?\" và \"How much data is included?\".",
        "explanationEn": "Ask for a SIM card first, then verify the data allowance and total price.",
        "structure": "I'd like to buy a SIM card, please. | Do you have a data plan? | How much data is included?",
        "changeablePart": "Thay thời gian lưu trú như \"for one week\" hoặc \"for five days\".",
        "changeablePartEn": "Adjust stay duration like one week or ten days.",
        "alternativeWords": [
          "SIM card",
          "data plan",
          "How much data is included?"
        ],
        "applyPrompt": "Hãy hỏi mua SIM du lịch cho 1 tuần và hỏi xem có gói data không.",
        "applyPromptEn": "Ask to buy a SIM card and ask if they have a data plan.",
        "applyTarget": "I'd like to buy a SIM card, please. Do you have a data plan?",
        "examples": [
          {
            "en": "I'd like to buy a SIM card, please.",
            "vi": "Tôi muốn mua một thẻ SIM ạ."
          },
          {
            "en": "How much data is included?",
            "vi": "Gói này được bao nhiêu dung lượng vậy ạ?"
          }
        ]
      },
      {
        "pattern": "How much is it? Can you set it up for me?",
        "sentence": "How much is it? And can you set it up for me?",
        "translation": "Bao nhiêu tiền vậy ạ? Bạn cài đặt giúp tôi luôn được không?",
        "purposeVi": "Hỏi giá cuối cùng và nhờ nhân viên tháo lắp, kích hoạt SIM luôn tại quầy.",
        "purposeEn": "Check the price and ask staff to insert and activate the SIM.",
        "example": "That sounds great—can you set it up for me?",
        "situation": "Sau khi chọn được gói cước phù hợp và chuẩn bị thanh toán.",
        "situationEn": "After picking a SIM plan, you hand over your phone for activation.",
        "whenToUse": "Khi muốn đảm bảo máy có mạng ngay trước khi rời quầy.",
        "whenToUseEn": "When finalizing a SIM purchase.",
        "explanation": "\"Can you set it up for me?\" giúp nhân viên thay SIM và kiểm tra kết nối 4G/5G giúp bạn trước khi ra đón xe.",
        "explanationEn": "Asking staff to set it up ensures mobile data works before you walk away.",
        "structure": "How much is it? Can you set it up for me?",
        "changeablePart": "Đưa điện thoại kèm câu \"Here you go\" nếu họ đồng ý cài giúp.",
        "changeablePartEn": "Unlock your phone if needed while they activate it.",
        "alternativeWords": [
          "How much is it?",
          "set it up for me",
          "unlimited data"
        ],
        "applyPrompt": "Bạn chọn gói vừa đủ dùng — hãy hỏi giá và nhờ nhân viên cài đặt giúp.",
        "applyPromptEn": "Ask the price and ask staff to set up the SIM for you.",
        "applyTarget": "How much is it? Can you set it up for me?",
        "examples": [
          {
            "en": "How much is it? Can you set it up for me?",
            "vi": "Bao nhiêu tiền vậy ạ? Bạn cài đặt giúp tôi nhé?"
          },
          {
            "en": "Do you have unlimited data?",
            "vi": "Có gói mạng không giới hạn không ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Please install Internet chip inside my mobile phone.",
        "natural": "Can you set it up for me?",
        "noteVi": "Gọi dung lượng mạng di động là \"data\" (không giới hạn là \"unlimited data\"), và nhờ nhân viên lắp + kích hoạt gói gọn là \"Can you set it up for me?\".",
        "noteEn": "Use \"data plan\" / \"unlimited data\" and ask \"Can you set it up for me?\" for SIM installation."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "choice_change",
        "titleVi": "Chọn giữa gói 10GB tiết kiệm và gói không giới hạn",
        "titleEn": "10GB plan vs Unlimited data plan",
        "aiOpeningLine": "For one week, we have a 10GB plan for 12 dollars or an unlimited data plan for 18 dollars. Which one would you like?",
        "expectedKeywords": [
          "unlimited",
          "10gb",
          "ten",
          "plan",
          "set",
          "up",
          "please"
        ]
      }
    ],
    "fallbackReplies": [
      "Yes! We have a 7-day data plan with 15GB of high-speed data for 12 dollars.",
      "Or if you watch videos often, our unlimited data plan is 18 dollars. Which works best for you?",
      "Sure, I can set it up for you right now—could you unlock your phone for a moment?",
      "All done! Your 4G signal is active now—have a great trip!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_28",
    "title": "Buying Train & Subway Tickets",
    "titleVi": "Mua vé tàu điện vào trung tâm & hỏi sân ga số mấy",
    "slug": "buying-train-tickets",
    "category": "Travel",
    "cefrLevel": "A2",
    "icon": "🚆",
    "imageUrl": "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are taking the airport express train into the city center. Buy a one-way or round-trip ticket at the counter, ask which platform to board, double-check you are on the right train, and ask how many stops it takes.",
    "contextDescriptionVi": "Bạn chuẩn bị đi tàu từ sân bay vào trung tâm thành phố. Hãy mua vé một chiều hoặc khứ hồi ở quầy vé, hỏi sân ga số mấy, xác nhận tàu đi đúng hướng vào trung tâm và hỏi còn mấy trạm nữa tới.",
    "aiRole": "Ticket Agent / Commuter",
    "userRole": "Passenger",
    "objectives": [
      "Buy a ticket specifying one-way or round-trip (\"One ticket to the city center, please\") (Mua vé vào trung tâm, chọn một chiều hoặc khứ hồi)",
      "Ask for the platform number (\"Which platform is it?\") (Hỏi đường lên đúng sân ga)",
      "Confirm the train direction and stop count (\"Does this train go to the city center?\", \"How many stops?\") (Xác nhận đúng chuyến và số trạm)"
    ],
    "openingMessage": "Next in line! Where are you heading today? One-way or round-trip?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "one-way",
        "partOfSpeech": "Tính từ / Danh từ (Adj/Noun)",
        "phonetic": "/ˌwʌnˈweɪ/",
        "meaning": "Vé một chiều (chỉ đi thôi)",
        "exampleSentence": "One-way to the city center, please.",
        "exampleTranslation": "Cho tôi vé một chiều vào trung tâm nhé."
      },
      {
        "wordOrPhrase": "round-trip",
        "partOfSpeech": "Tính từ / Danh từ (Adj/Noun)",
        "phonetic": "/ˌraʊndˈtrɪp/",
        "meaning": "Vé khứ hồi (đi và về; ở Anh thường gọi là \"return ticket\")",
        "exampleSentence": "One round-trip ticket to the city center, please.",
        "exampleTranslation": "Cho tôi một vé khứ hồi vào trung tâm nhé."
      },
      {
        "wordOrPhrase": "platform",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈplætfɔːrm/",
        "meaning": "Sân ga / Ke ga lên tàu",
        "exampleSentence": "Which platform is it?",
        "exampleTranslation": "Lên tàu ở sân ga số mấy vậy ạ?"
      },
      {
        "wordOrPhrase": "stops",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/stɑːps/",
        "meaning": "Các trạm dừng tàu",
        "exampleSentence": "How many stops to the city center?",
        "exampleTranslation": "Còn mấy trạm nữa là tới trung tâm ạ?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "One ticket to the [destination], please. [One-way / Round-trip], please.",
        "sentence": "One round-trip ticket to the city center, please.",
        "translation": "Cho tôi một vé khứ hồi vào trung tâm thành phố nhé.",
        "purposeVi": "Mua vé tàu và chọn rõ vé một chiều hay khứ hồi tại quầy vé.",
        "purposeEn": "Buy a single or return train ticket concisely.",
        "example": "One-way, please.",
        "situation": "Bạn đứng trước quầy vé tàu điện ở sân bay và nhân viên hỏi \"One-way or round-trip?\".",
        "situationEn": "The ticket agent asks if you want a one-way or round-trip ticket.",
        "whenToUse": "Khi mua vé tàu hỏa hoặc tàu điện.",
        "whenToUseEn": "When buying train or metro tickets.",
        "explanation": "Ở Mỹ dùng \"round-trip\" cho vé khứ hồi, còn ở Anh thường dùng \"return ticket\". Chỉ đi thôi thì đáp \"One-way, please.\".",
        "explanationEn": "Say \"round-trip\" (US) or \"return ticket\" (UK) for two-way travel, and \"one-way\" for a single trip.",
        "structure": "One [round-trip / one-way] ticket to + [Điểm đến], please.",
        "changeablePart": "Thay [Điểm đến] bằng \"the city center\", \"Central Station\"...",
        "changeablePartEn": "Swap destination as needed.",
        "alternativeWords": [
          "one-way",
          "round-trip",
          "city center"
        ],
        "applyPrompt": "Hãy mua 1 vé khứ hồi đi vào trung tâm thành phố.",
        "applyPromptEn": "Buy one round-trip ticket to the city center.",
        "applyTarget": "One round-trip ticket to the city center, please.",
        "examples": [
          {
            "en": "One round-trip ticket to the city center, please.",
            "vi": "Cho tôi 1 vé khứ hồi vào trung tâm nhé."
          },
          {
            "en": "One ticket to the city center, please. One-way.",
            "vi": "Cho tôi 1 vé một chiều vào trung tâm."
          }
        ]
      },
      {
        "pattern": "Which platform is it? / Does this train go to [place]? / How many stops?",
        "sentence": "Which platform is it? And how many stops to the city center?",
        "translation": "Lên tàu ở sân ga số mấy vậy? Và còn mấy trạm tới trung tâm ạ?",
        "purposeVi": "Tìm đúng đường lên tàu và kiểm tra chắc chắn tránh đi nhầm chuyến.",
        "purposeEn": "Find the correct platform and double-check train route and stops.",
        "example": "Does this train go to the city center?",
        "situation": "Cầm vé xong, bạn cần biết sân ga nào và xuống sau bao nhiêu trạm.",
        "situationEn": "You have your ticket and need to board the right train.",
        "whenToUse": "Khi tìm đường ra ke ga hoặc hỏi lại người đứng cạnh trước khi lên tàu.",
        "whenToUseEn": "Before boarding the train.",
        "explanation": "Dùng \"Which platform is it?\" ở quầy vé và hỏi \"Does this train go to...?\" + \"How many stops?\" nếu muốn chắc chắn không lên nhầm tàu.",
        "explanationEn": "Verify the platform number and ask \"How many stops?\" so you know when to get off.",
        "structure": "Which platform is it? | Does this train go to + [Nơi]? | How many stops?",
        "changeablePart": "Thay [Nơi] bằng \"the city center\" hoặc tên trạm đến.",
        "changeablePartEn": "Substitute your stop name.",
        "alternativeWords": [
          "Which platform is it?",
          "Does this train go to",
          "How many stops?"
        ],
        "applyPrompt": "Hãy hỏi sân ga số mấy và mất mấy trạm để tới trung tâm.",
        "applyPromptEn": "Ask which platform it is and how many stops.",
        "applyTarget": "Which platform is it? How many stops?",
        "examples": [
          {
            "en": "Which platform is it?",
            "vi": "Sân ga số mấy vậy ạ?"
          },
          {
            "en": "Does this train go to the city center? How many stops?",
            "vi": "Tàu này có vào trung tâm không? Mấy trạm nữa ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Give me two-way ticket and tell me where to stand for train.",
        "natural": "One round-trip ticket, please. Which platform is it?",
        "noteVi": "Vé khứ hồi ở Mỹ gọi là \"round-trip\", ở Anh là \"return ticket\" — tránh dịch \"two-way ticket\". Và sân ga lên tàu là \"platform\".",
        "noteEn": "Use \"round-trip\" (US) or \"return ticket\" (UK), and ask \"Which platform is it?\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Chuyến tàu vừa đổi sân ga vào phút chót",
        "titleEn": "Last-minute platform change",
        "aiOpeningLine": "Hold on! The city center express actually switched to Platform 4 today instead of Platform 2—just check the screen, okay? Oh, and it is only 3 stops.",
        "expectedKeywords": [
          "platform",
          "four",
          "city",
          "center",
          "three",
          "stops",
          "thank"
        ]
      }
    ],
    "fallbackReplies": [
      "One round-trip ticket to the city center—here you go! That will be 8 dollars.",
      "Your train departs from Platform 3, right down the escalator on your left.",
      "Yes, this train goes straight to the city center—only 4 stops from here!",
      "Have a smooth ride into the city!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_29",
    "title": "Dining at a Casual Restaurant",
    "titleVi": "Dùng bữa tại nhà hàng, gọi món & xử lý yêu cầu khẩu vị",
    "slug": "restaurant-dining",
    "category": "Food & Dining",
    "cefrLevel": "B1",
    "icon": "🍽️",
    "imageUrl": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are having dinner at a cozy Italian bistro. Ask the server for recommendations, specify dietary preferences or allergies, order courses smoothly, and ask to split or settle the check.",
    "contextDescriptionVi": "Bạn đang ăn tối tại một nhà hàng phong cách Ý ấm cúng. Hãy hỏi nhân viên phục vụ gợi ý món ăn đặc biệt, lưu ý về khẩu vị/dị ứng, gọi các món và yêu cầu thanh toán hoặc chia hóa đơn.",
    "aiRole": "Restaurant Server / Waiter",
    "userRole": "Diner",
    "objectives": [
      "Ask for the chef's special and dish recommendations (Hỏi món đặc sản và gợi ý của bếp trưởng)",
      "Specify dietary preferences or food allergies clearly (Nêu yêu cầu món ăn hoặc lưu ý dị ứng thực phẩm)",
      "Request the bill and ask about splitting payment (Yêu cầu tính tiền hoặc chia đôi hóa đơn)"
    ],
    "openingMessage": "Good evening! Welcome to Bella Italia. Here are your menus. Would you like to start with some drinks or appetizers while you look over the mains?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "appetizer",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈæpɪtaɪzər/",
        "meaning": "Món khai vị",
        "exampleSentence": "We would love to start with the crispy calamari appetizer.",
        "exampleTranslation": "Chúng tôi muốn bắt đầu với món khai vị mực chiên giòn."
      },
      {
        "wordOrPhrase": "chef's special",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ʃefs ˈspeʃl/",
        "meaning": "Món đặc biệt trong ngày của bếp trưởng",
        "exampleSentence": "What is the chef's special recommended for tonight?",
        "exampleTranslation": "Món đặc biệt của bếp trưởng tối nay là gì ạ?"
      },
      {
        "wordOrPhrase": "allergic to",
        "partOfSpeech": "Cụm tính từ (Adjective phrase)",
        "phonetic": "/əˈlɜːrdʒɪk tuː/",
        "meaning": "Bị dị ứng với (thực phẩm)",
        "exampleSentence": "My friend is allergic to peanuts and seafood.",
        "exampleTranslation": "Bạn tôi bị dị ứng với đậu phộng và hải sản."
      },
      {
        "wordOrPhrase": "split the bill",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/splɪt ðə bɪl/",
        "meaning": "Chia đôi hóa đơn thanh toán",
        "exampleSentence": "Could we please split the bill between two cards?",
        "exampleTranslation": "Chúng tôi có thể chia hóa đơn ra hai thẻ được không?"
      },
      {
        "wordOrPhrase": "medium-rare",
        "partOfSpeech": "Tính từ (Adjective)",
        "phonetic": "/ˌmiːdiəm ˈrer/",
        "meaning": "Chín tái vừa (độ chín bít tết)",
        "exampleSentence": "I would like my steak cooked medium-rare, please.",
        "exampleTranslation": "Tôi muốn phần bít tết nấu chín tái vừa nhé."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "What do you recommend? / What is the chef special tonight?",
        "sentence": "Could you recommend a main dish, or what is the chef's special tonight?",
        "translation": "Bạn gợi ý giúp tôi món chính, hoặc tối nay có món đặc biệt nào không?",
        "purposeVi": "Nhờ nhân viên gợi ý món ngon nổi bật của nhà hàng.",
        "purposeEn": "Ask the server for recommendations or daily specials.",
        "example": "What is the chef's special recommended for tonight?",
        "situation": "Bạn đang xem thực đơn nhà hàng Ý và có nhiều món khó chọn.",
        "situationEn": "You look at the menu and want the server to suggest a signature dish.",
        "whenToUse": "Khi muốn chọn món ngon nhất hoặc món mới trong ngày.",
        "whenToUseEn": "When ordering at a sit-down restaurant.",
        "explanation": "Dùng \"What do you recommend?\" hoặc hỏi \"What is the chef's special?\" để mở đầu rất tự nhiên.",
        "explanationEn": "Asking for recommendations makes restaurant ordering feel natural and interactive.",
        "structure": "What do you recommend? | What is the chef's special?",
        "changeablePart": "Có thể hỏi riêng về khai vị (appetizer) hoặc món chính (main dish).",
        "changeablePartEn": "Ask about appetizers, mains, or desserts.",
        "alternativeWords": [
          "recommend",
          "chef's special",
          "appetizer"
        ],
        "applyPrompt": "Hãy hỏi phục vụ xem tối nay có món đặc biệt nào được gợi ý không.",
        "applyPromptEn": "Ask the waiter what they recommend tonight.",
        "applyTarget": "What do you recommend tonight?",
        "examples": [
          {
            "en": "What do you recommend tonight?",
            "vi": "Tối nay bạn gợi ý món nào ngon nhất ạ?"
          },
          {
            "en": "What is the chef's special?",
            "vi": "Món đặc biệt của bếp trưởng là gì ạ?"
          }
        ]
      },
      {
        "pattern": "I'm allergic to [food]. Could you leave out [ingredient]?",
        "sentence": "Just to check, I'm allergic to shellfish—does the pasta have any?",
        "translation": "Để chắc chắn, tôi bị dị ứng hải sản có vỏ — món mì này có nguyên liệu đó không?",
        "purposeVi": "Báo trước dị ứng thực phẩm hoặc yêu cầu điều chỉnh thành phần món ăn.",
        "purposeEn": "Communicate food allergies or dietary adjustments safely.",
        "example": "I'd like the steak medium-rare, without nuts please.",
        "situation": "Bạn cần lưu ý nhân viên về dị ứng hoặc độ chín món thịt.",
        "situationEn": "You have an allergy or preference to specify before ordering.",
        "whenToUse": "Ngay khi gọi món chính tại nhà hàng.",
        "whenToUseEn": "Right before the kitchen starts preparing your meal.",
        "explanation": "Dùng cụm \"I'm allergic to + [tên thực phẩm]\" để báo rõ cho bếp tránh gây nguy hiểm.",
        "explanationEn": "Always state allergies clearly with \"I'm allergic to...\".",
        "structure": "I'm allergic to + [Thực phẩm]. | I'd like my steak + [medium-rare].",
        "changeablePart": "Thay tên thực phẩm dị ứng (peanuts, seafood, dairy...).",
        "changeablePartEn": "Swap the ingredient you avoid.",
        "alternativeWords": [
          "allergic to",
          "peanuts",
          "medium-rare"
        ],
        "applyPrompt": "Hãy báo với phục vụ là bạn bị dị ứng hải sản hoặc đậu phộng.",
        "applyPromptEn": "Tell the server you are allergic to peanuts or seafood.",
        "applyTarget": "I'm allergic to peanuts.",
        "examples": [
          {
            "en": "I'm allergic to peanuts.",
            "vi": "Tôi bị dị ứng đậu phộng."
          },
          {
            "en": "I would like my steak medium-rare, please.",
            "vi": "Cho tôi bít tết chín tái vừa nhé."
          }
        ]
      },
      {
        "pattern": "Could we have the check / split the bill, please?",
        "sentence": "Everything was delicious! Could we split the bill between two cards?",
        "translation": "Món ăn ngon lắm! Chúng tôi chia đôi hóa đơn ra hai thẻ được không?",
        "purposeVi": "Yêu cầu thanh toán và hỏi tách hóa đơn khi ăn cùng bạn bè.",
        "purposeEn": "Ask for the bill and split payment between cards.",
        "example": "Check, please! Can we pay separately?",
        "situation": "Sau khi dùng bữa xong và bạn muốn thanh toán cùng bạn đi chung.",
        "situationEn": "You finished dinner and want to settle the check.",
        "whenToUse": "Cuối bữa ăn tại nhà hàng.",
        "whenToUseEn": "At the end of a meal.",
        "explanation": "Dùng \"split the bill\" khi muốn chia đều hóa đơn, và \"Could we have the check, please?\" để xin phiếu tính tiền.",
        "explanationEn": "Use \"check/bill, please\" and \"split the bill\" to divide payment cleanly.",
        "structure": "Could we have the check, please? | Could we split the bill?",
        "changeablePart": "Có thể chọn \"by card\" hoặc \"separately\".",
        "changeablePartEn": "Specify cards or separate checks.",
        "alternativeWords": [
          "split the bill",
          "the check",
          "credit card"
        ],
        "applyPrompt": "Bữa tối đã xong, hãy xin hóa đơn và hỏi chia đôi ra 2 thẻ.",
        "applyPromptEn": "Ask for the check and ask to split the bill.",
        "applyTarget": "Could we have the check and split the bill, please?",
        "examples": [
          {
            "en": "Could we split the bill, please?",
            "vi": "Chúng tôi chia hóa đơn được không ạ?"
          },
          {
            "en": "Could I have the check, please?",
            "vi": "Cho tôi xin hóa đơn tính tiền ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Give me the money paper to pay.",
        "natural": "Could we have the check, please? / Could we split the bill?",
        "noteVi": "Tại nhà hàng dùng \"the check\" (Mỹ) hoặc \"the bill\" (Anh), không dịch thành \"money paper\".",
        "noteEn": "Ask for \"the check\" (US) or \"the bill\" (UK) when finishing your meal."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Món đặc biệt có chứa thành phần cần đổi theo dị ứng",
        "titleEn": "Special contains an allergen ingredient",
        "aiOpeningLine": "Good catch! Our chef special pasta actually comes with pine nuts on top. Would you like me to ask the chef to prepare it nut-free, or switch to the grilled salmon?",
        "expectedKeywords": [
          "nut-free",
          "without",
          "salmon",
          "allergic",
          "please",
          "switch"
        ]
      }
    ],
    "fallbackReplies": [
      "Tonight's chef special is our creamy truffle pasta, and the garlic bread appetizer is very popular!",
      "Thanks for letting me know—no peanuts or seafood in that dish! How would you like your main cooked?",
      "Of course! I'll put that right into the kitchen. Anything else for drinks?",
      "Here is your check, and yes, we can gladly split the bill onto two cards! Thank you for dining with us."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_30",
    "title": "Visiting the Doctor at a Clinic",
    "titleVi": "Khám bệnh, mô tả triệu chứng & hỏi kỹ toa thuốc",
    "slug": "doctor-consultation",
    "category": "Health",
    "cefrLevel": "B1",
    "icon": "🩺",
    "imageUrl": "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You have had a fever, sore throat, and fatigue for three days and visit a general practitioner clinic. Describe symptoms accurately, answer allergy/medical history questions, and confirm dosage and side effects.",
    "contextDescriptionVi": "Bạn bị sốt, đau họng và mệt mỏi 3 ngày nay nên đến phòng khám. Hãy mô tả triệu chứng kèm thời gian mắc, trả lời tiền sử dị ứng thuốc và hỏi kỹ bác sĩ về liều lượng cùng tác dụng phụ.",
    "aiRole": "General Practitioner Doctor",
    "userRole": "Patient",
    "objectives": [
      "Describe symptoms accurately with duration and severity (Mô tả triệu chứng kèm thời gian mắc bệnh)",
      "Answer medical history and allergy questions clearly (Trả lời câu hỏi về tiền sử bệnh lý và dị ứng thuốc)",
      "Ask for clarification on dosage and side effects (Hỏi rõ liều uống và tác dụng phụ)"
    ],
    "openingMessage": "Good morning. Please come in and take a seat. What brings you to see me today, and what symptoms have you been having?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "symptoms",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/ˈsɪmptəmz/",
        "meaning": "Các triệu chứng bệnh lý",
        "exampleSentence": "My main symptoms are a fever and a sore throat.",
        "exampleTranslation": "Triệu chứng chính của tôi là sốt và đau họng."
      },
      {
        "wordOrPhrase": "prescription",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/prɪˈskrɪpʃn/",
        "meaning": "Đơn thuốc của bác sĩ",
        "exampleSentence": "Here is your prescription for the pharmacy.",
        "exampleTranslation": "Đây là đơn thuốc của bạn để ra quầy lấy thuốc."
      },
      {
        "wordOrPhrase": "dosage",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈdoʊsɪdʒ/",
        "meaning": "Liều lượng dùng thuốc",
        "exampleSentence": "What is the recommended dosage per day?",
        "exampleTranslation": "Liều lượng uống mỗi ngày là bao nhiêu vậy bác sĩ?"
      },
      {
        "wordOrPhrase": "sore throat",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/sɔːr θroʊt/",
        "meaning": "Đau rát cổ họng",
        "exampleSentence": "I have had a sore throat for three days.",
        "exampleTranslation": "Tôi bị đau rát cổ họng suốt ba ngày nay rồi."
      },
      {
        "wordOrPhrase": "side effects",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/saɪd ɪˈfekts/",
        "meaning": "Tác dụng phụ của thuốc",
        "exampleSentence": "Are there any side effects I should watch out for?",
        "exampleTranslation": "Thuốc có tác dụng phụ nào cần lưu ý không bác sĩ?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "I have been having [symptoms] for [duration].",
        "sentence": "I have been having a fever and a sore throat for three days.",
        "translation": "Tôi bị sốt và đau họng kéo dài ba ngày nay rồi ạ.",
        "purposeVi": "Mô tả các triệu chứng đang gặp kèm mốc thời gian rõ ràng cho bác sĩ.",
        "purposeEn": "Explain your symptoms and how long they have lasted.",
        "example": "It hurts when I swallow, and I feel fatigued.",
        "situation": "Bác sĩ mời bạn ngồi và hỏi bạn bị làm sao.",
        "situationEn": "The doctor asks what brought you to the clinic.",
        "whenToUse": "Khi mở đầu buổi khám bệnh tại phòng khám.",
        "whenToUseEn": "At the beginning of a medical consultation.",
        "explanation": "Thì hiện tại hoàn thành tiếp diễn (\"I have been having...\") giúp diễn tả chính xác triệu chứng kéo dài từ mấy ngày trước tới hiện tại.",
        "explanationEn": "Use \"I have been having [symptoms] for [days]\" to show ongoing illness.",
        "structure": "I have been having + [Triệu chứng] + for + [Thời gian].",
        "changeablePart": "Thay triệu chứng (a fever, a cough, a sore throat) và số ngày.",
        "changeablePartEn": "Swap symptoms and duration.",
        "alternativeWords": [
          "a fever",
          "a sore throat",
          "three days"
        ],
        "applyPrompt": "Hãy nói với bác sĩ bạn bị sốt và đau họng 3 ngày nay rồi.",
        "applyPromptEn": "Tell the doctor you have had a fever and sore throat for three days.",
        "applyTarget": "I have been having a fever and a sore throat for three days.",
        "examples": [
          {
            "en": "I have been having a fever for three days.",
            "vi": "Tôi bị sốt suốt ba ngày nay."
          },
          {
            "en": "My sore throat started three days ago.",
            "vi": "Cơn đau họng bắt đầu từ ba ngày trước."
          }
        ]
      },
      {
        "pattern": "What is the dosage, and are there any side effects?",
        "sentence": "What is the exact dosage, and does it have any side effects?",
        "translation": "Liều lượng cụ thể thế nào và thuốc có tác dụng phụ gì không bác sĩ?",
        "purposeVi": "Hỏi kỹ hướng dẫn dùng thuốc trong toa để uống đúng cách.",
        "purposeEn": "Confirm dosage schedule and possible medication side effects.",
        "example": "Should I take it before or after meals?",
        "situation": "Bác sĩ vừa kê đơn thuốc xong cho bạn.",
        "situationEn": "The doctor writes a prescription for you.",
        "whenToUse": "Cuối buổi khám trước khi ra quầy thuốc.",
        "whenToUseEn": "When receiving your prescription.",
        "explanation": "Luôn hỏi rõ \"dosage\" (uống mấy viên/ngày), \"before or after meals\", và \"side effects\" (như buồn ngủ).",
        "explanationEn": "Always check dosage, meal timing, and potential side effects.",
        "structure": "What is the dosage? | Are there any side effects?",
        "changeablePart": "Hỏi thêm nếu bạn cần lái xe hoặc làm việc ban ngày.",
        "changeablePartEn": "Mention if you need non-drowsy medicine.",
        "alternativeWords": [
          "dosage",
          "side effects",
          "after meals"
        ],
        "applyPrompt": "Hãy hỏi bác sĩ về liều lượng uống và các tác dụng phụ của thuốc.",
        "applyPromptEn": "Ask about medication dosage and side effects.",
        "applyTarget": "What is the dosage, and are there any side effects?",
        "examples": [
          {
            "en": "What is the dosage per day?",
            "vi": "Mỗi ngày uống liều lượng thế nào ạ?"
          },
          {
            "en": "Are there any side effects?",
            "vi": "Có tác dụng phụ nào không bác sĩ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Three days ago I hot body and throat pain.",
        "natural": "I have been having a fever and a sore throat for three days.",
        "noteVi": "Khi khám bệnh nhớ dùng cụm chuẩn \"have a fever\" (bị sốt), \"have a sore throat\" (đau họng) và nối bằng \"for + [số ngày]\".",
        "noteEn": "Combine natural medical terms (\"fever\", \"sore throat\") with \"for [duration]\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Bác sĩ kiểm tra tiền sử dị ứng thuốc trước khi kê toa",
        "titleEn": "Medication allergy check before prescribing",
        "aiOpeningLine": "Before I write your prescription, do you have any allergies to penicillin or any other medication, and do you drive to work during the day?",
        "expectedKeywords": [
          "no",
          "allergy",
          "allergic",
          "drive",
          "work",
          "dosage",
          "side effects"
        ]
      }
    ],
    "fallbackReplies": [
      "I see—how high was your fever, and have you taken any medicine already?",
      "Do you have any known drug allergies or chronic conditions I should keep in mind?",
      "It looks like a mild viral throat infection. Take one capsule twice daily after meals for five days.",
      "No major side effects besides mild drowsiness—drink lots of warm water and get plenty of rest!"
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_31",
    "title": "Job Interview: Background & Strengths",
    "titleVi": "Phỏng vấn xin việc: kinh nghiệm, thế mạnh & đặt câu hỏi ngược lại",
    "slug": "job-interview",
    "category": "Work",
    "cefrLevel": "B2",
    "icon": "💼",
    "imageUrl": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "You are interviewing for a professional position at an international company. Walk the hiring manager through your background, highlight core strengths with a concrete project example, and ask thoughtful questions about company culture.",
    "contextDescriptionVi": "Bạn tham gia phỏng vấn chuyên môn tại công ty quốc tế. Hãy tóm tắt kinh nghiệm nổi bật, chứng minh thế mạnh qua một dự án thực tế và đặt câu hỏi sắc sảo về văn hóa đội ngũ.",
    "aiRole": "Hiring Manager & Department Lead",
    "userRole": "Job Candidate",
    "objectives": [
      "Summarize your career background and achievements concisely (Tóm tắt nền tảng nghề nghiệp và thành tích nổi bật)",
      "Demonstrate a key strength using a concrete project and deadline outcome (Nêu thế mạnh kèm ví dụ dự án thực tế)",
      "Ask insightful questions about team dynamics and company culture (Đặt câu hỏi ngược lại về đội ngũ và văn hóa công ty)"
    ],
    "openingMessage": "Good morning! Thank you for joining us today. We reviewed your resume and are excited to speak with you. To begin, could you walk us through your background and a key career highlight?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "career highlight",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/kəˈrɪr ˈhaɪlaɪt/",
        "meaning": "Thành tựu nổi bật trong sự nghiệp",
        "exampleSentence": "A major career highlight was launching our new app ahead of schedule.",
        "exampleTranslation": "Điểm sáng trong sự nghiệp của tôi là ra mắt ứng dụng mới trước thời hạn."
      },
      {
        "wordOrPhrase": "problem-solving",
        "partOfSpeech": "Danh từ ghép (Compound noun)",
        "phonetic": "/ˈprɑːbləm sɑːlvɪŋ/",
        "meaning": "Kỹ năng giải quyết vấn đề",
        "exampleSentence": "My problem-solving skills helped resolve critical customer bugs.",
        "exampleTranslation": "Kỹ năng giải quyết vấn đề giúp tôi xử lý các lỗi nghiêm trọng cho khách hàng."
      },
      {
        "wordOrPhrase": "cross-functional team",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˌkrɔːs ˈfʌŋkʃənl tiːm/",
        "meaning": "Đội ngũ liên phòng ban",
        "exampleSentence": "I collaborated with a cross-functional team of designers and engineers.",
        "exampleTranslation": "Tôi phối hợp chặt chẽ cùng đội ngũ liên phòng ban gồm thiết kế và kỹ sư."
      },
      {
        "wordOrPhrase": "meet the deadline",
        "partOfSpeech": "Cụm động từ (Verb phrase)",
        "phonetic": "/miːt ðə ˈdedlaɪn/",
        "meaning": "Hoàn thành đúng thời hạn",
        "exampleSentence": "We prioritized critical tasks to meet the tight deadline.",
        "exampleTranslation": "Chúng tôi ưu tiên các đầu việc trọng tâm để kịp thời hạn gấp."
      },
      {
        "wordOrPhrase": "company culture",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/ˈkʌmpəni ˈkʌltʃər/",
        "meaning": "Văn hóa doanh nghiệp",
        "exampleSentence": "How would you describe the company culture and mentorship here?",
        "exampleTranslation": "Anh/chị có thể chia sẻ về văn hóa công ty và cơ hội học hỏi ở đây không?"
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "My key strength is [V-ing phrase], as shown when I [action & result].",
        "sentence": "My key strength is solving complex problems efficiently under tight deadlines.",
        "translation": "Thế mạnh cốt lõi của tôi là giải quyết các vấn đề phức tạp hiệu quả dưới áp lực thời gian.",
        "purposeVi": "Trình bày điểm mạnh cá nhân chuyên nghiệp và gắn ngay với kết quả công việc.",
        "purposeEn": "Present a professional strength backed by concrete action.",
        "example": "I worked closely with a cross-functional team to meet the deadline.",
        "situation": "Nhà tuyển dụng hỏi về thế mạnh và thành tích nổi bật của bạn.",
        "situationEn": "The hiring manager asks about your background and strengths.",
        "whenToUse": "Khi trả lời \"What are your strengths?\" hoặc giới thiệu kinh nghiệm.",
        "whenToUseEn": "During behavioral and background interview questions.",
        "explanation": "Nối \"My key strength is + [V-ing]\" với ví dụ ngắn có con số hoặc kết quả để tạo độ tin cậy.",
        "explanationEn": "Follow \"My key strength is [V-ing]\" with a real team or metric outcome.",
        "structure": "My key strength is + [Cụm V-ing]. | A career highlight was + [Cụm V-ing].",
        "changeablePart": "Thay thế mạnh bằng collaborating across teams, meeting tight deadlines...",
        "changeablePartEn": "Substitute with your actual core strengths.",
        "alternativeWords": [
          "problem-solving",
          "cross-functional team",
          "meet the deadline"
        ],
        "applyPrompt": "Hãy nêu thế mạnh của bạn là giải quyết vấn đề và phối hợp liên phòng ban kịp tiến độ.",
        "applyPromptEn": "Highlight your problem-solving strength and meeting tight deadlines.",
        "applyTarget": "My key strength is problem-solving and collaborating to meet tight deadlines.",
        "examples": [
          {
            "en": "My key strength is meeting tight deadlines.",
            "vi": "Thế mạnh của tôi là luôn hoàn thành công việc đúng hạn."
          },
          {
            "en": "I worked in a cross-functional team.",
            "vi": "Tôi từng làm việc trong đội ngũ liên phòng ban."
          }
        ]
      },
      {
        "pattern": "Could you share how [team / company culture] supports [topic]?",
        "sentence": "Could you share what a typical week looks like for this cross-functional team?",
        "translation": "Anh/chị có thể chia sẻ một tuần làm việc điển hình của đội ngũ liên phòng ban này như thế nào không ạ?",
        "purposeVi": "Đặt câu hỏi thông minh cuối buổi phỏng vấn để thể hiện sự chủ động.",
        "purposeEn": "Ask thoughtful questions to evaluate the team and company culture.",
        "example": "How does your company culture support continuous learning?",
        "situation": "Nhà tuyển dụng hỏi bạn có câu hỏi nào dành cho họ không.",
        "situationEn": "The interviewer asks \"Do you have any questions for us?\".",
        "whenToUse": "Ở phần cuối buổi phỏng vấn xin việc.",
        "whenToUseEn": "At the Q&A portion of an interview.",
        "explanation": "Đặt câu hỏi về văn hóa làm việc, định hướng nhóm cho thấy bạn thực sự quan tâm gắn bó lâu dài.",
        "explanationEn": "Asking about culture and collaboration shows genuine motivation.",
        "structure": "Could you share [more about / how your company culture supports] + [Chủ đề]?",
        "changeablePart": "Hỏi về team collaboration, onboarding, hoặc growth opportunities.",
        "changeablePartEn": "Ask about collaboration, mentorship, or growth.",
        "alternativeWords": [
          "company culture",
          "cross-functional team",
          "growth"
        ],
        "applyPrompt": "Hãy hỏi nhà tuyển dụng về văn hóa công ty và cách hỗ trợ nhân viên phát triển.",
        "applyPromptEn": "Ask the hiring manager about company culture and team collaboration.",
        "applyTarget": "Could you share how your company culture supports team growth?",
        "examples": [
          {
            "en": "How does your company culture support learning?",
            "vi": "Văn hóa công ty hỗ trợ việc học hỏi như thế nào ạ?"
          },
          {
            "en": "What does success look like in the first three months?",
            "vi": "Thành công trong ba tháng đầu tại vị trí này được đánh giá ra sao ạ?"
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "I am very hardworking and good at team.",
        "natural": "My key strength is collaborating with cross-functional teams to meet tight deadlines.",
        "noteVi": "Trong phỏng vấn B2, tránh tính từ chung chung (\"hardworking\") — hãy dùng cụm động từ chỉ hành động cụ thể kèm kết quả thực tế.",
        "noteEn": "Replace vague adjectives with concrete action phrases and measurable results."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "issue_handling",
        "titleVi": "Hỏi tình huống áp lực khi hai deadline bị trùng nhau",
        "titleEn": "Competing deadlines scenario question",
        "aiOpeningLine": "Imagine two high-priority projects unexpectedly share the same Friday deadline—how would you prioritize and communicate with your cross-functional team?",
        "expectedKeywords": [
          "prioritize",
          "communicate",
          "team",
          "deadline",
          "align",
          "stakeholders"
        ]
      }
    ],
    "fallbackReplies": [
      "That is an impressive track record! Can you walk me through a specific challenge in that project and how you solved it?",
      "Great approach—strong problem-solving under pressure is key here. How do you prefer working within a cross-functional team?",
      "Thank you for sharing! Now, what questions do you have for us about the role or company culture?",
      "Thank you so much for your thoughtful answers! Our HR team will be in touch with next steps soon."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  },
  {
    "_id": "default_scenario_32",
    "title": "Workplace Project Scope Discussion",
    "titleVi": "Họp cấp quản lý thương lượng phạm vi & tiến độ dự án",
    "slug": "workplace-project-discussion",
    "category": "Work",
    "cefrLevel": "C1",
    "icon": "📊",
    "imageUrl": "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80",
    "contextDescription": "As a Technical Lead, meet with your Senior Project Manager to resolve urgent enterprise client scope changes without jeopardizing the quarterly release. Discuss trade-offs, engineering bandwidth, and propose a phased rollout.",
    "contextDescriptionVi": "Với vai trò Trưởng nhóm kỹ thuật, bạn họp với Giám đốc dự án để xử lý yêu cầu phát sinh gấp từ khách hàng lớn mà không làm vỡ tiến độ quý. Hãy phân tích đánh đổi nguồn lực và đề xuất bàn giao theo từng giai đoạn.",
    "aiRole": "Senior Project Manager",
    "userRole": "Technical Lead",
    "objectives": [
      "Assess scope creep impact on engineering bandwidth and quality (Đánh giá tác động phình phạm vi lên nguồn lực và chất lượng)",
      "Propose pragmatic trade-offs and a phased rollout strategy (Đề xuất phương án đánh đổi và triển khai chia giai đoạn)",
      "Align stakeholders on committed core deliverables and milestones (Thống nhất hạng mục bàn giao cốt lõi với các bên liên quan)"
    ],
    "openingMessage": "Thanks for coming in on short notice. Our enterprise client just sent an urgent change request with three major features before the quarterly launch. How do you propose we address this without jeopardizing our release timeline?",
    "sampleVocabularies": [
      {
        "wordOrPhrase": "trade-off",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈtreɪd ɔːf/",
        "meaning": "Sự cân nhắc đánh đổi giữa thời gian, phạm vi và chất lượng",
        "exampleSentence": "We need to weigh the trade-offs between speed and stability.",
        "exampleTranslation": "Chúng ta cần cân nhắc sự đánh đổi giữa tốc độ bàn giao và độ ổn định."
      },
      {
        "wordOrPhrase": "deliverables",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/dɪˈlɪvərəblz/",
        "meaning": "Các sản phẩm / hạng mục bàn giao cam kết",
        "exampleSentence": "Let us lock in the core deliverables for next month.",
        "exampleTranslation": "Hãy chốt lại các hạng mục bàn giao cốt lõi cho tháng tới."
      },
      {
        "wordOrPhrase": "phased rollout",
        "partOfSpeech": "Cụm danh từ (Noun phrase)",
        "phonetic": "/feɪzd ˈroʊlaʊt/",
        "meaning": "Kế hoạch triển khai theo từng giai đoạn",
        "exampleSentence": "A phased rollout reduces risk while keeping stakeholders satisfied.",
        "exampleTranslation": "Triển khai theo từng giai đoạn giúp giảm rủi ro mà vẫn đáp ứng kỳ vọng đối tác."
      },
      {
        "wordOrPhrase": "bandwidth",
        "partOfSpeech": "Danh từ (Noun)",
        "phonetic": "/ˈbændwɪdθ/",
        "meaning": "Quỹ thời gian & năng lực tiếp nhận thêm việc của đội ngũ",
        "exampleSentence": "Our engineering team lacks the bandwidth for all three features now.",
        "exampleTranslation": "Đội ngũ kỹ thuật hiện không đủ nguồn lực để làm cả ba tính năng ngay lúc này."
      },
      {
        "wordOrPhrase": "stakeholders",
        "partOfSpeech": "Danh từ số nhiều (Plural noun)",
        "phonetic": "/ˈsteɪkhoʊldərz/",
        "meaning": "Các bên liên quan (khách hàng, ban điều hành)",
        "exampleSentence": "We should align key stakeholders on realistic milestones.",
        "exampleTranslation": "Chúng ta nên thống nhất lại các mốc thời gian khả thi với các bên liên quan."
      }
    ],
    "sentencePatterns": [
      {
        "pattern": "Given our current bandwidth, adding all three creates serious trade-offs.",
        "sentence": "Given our current engineering bandwidth, adding all three features creates quality trade-offs.",
        "translation": "Với năng lực hiện tại của đội kỹ thuật, thêm cả ba tính năng sẽ buộc phải đánh đổi về chất lượng.",
        "purposeVi": "Phân tích thẳng thắn nhưng mang tính xây dựng về giới hạn nguồn lực.",
        "purposeEn": "State resource constraints and technical risks objectively.",
        "example": "Our team currently lacks the bandwidth without compromising testing.",
        "situation": "Quản lý dự án hỏi có thể nhét thêm 3 tính năng mới vào bản phát hành quý này không.",
        "situationEn": "The PM asks how to absorb a sudden client change request.",
        "whenToUse": "Khi cần giải thích lý do kỹ thuật không thể ôm đồm toàn bộ phạm vi mới.",
        "whenToUseEn": "When pushing back diplomatically against scope creep.",
        "explanation": "Dùng \"Given our current bandwidth...\" mở câu khách quan, rồi chỉ ra \"trade-offs\" về chất lượng hoặc tiến độ.",
        "explanationEn": "Frame constraints objectively using \"bandwidth\" and \"trade-offs\".",
        "structure": "Given our current bandwidth, [Yêu cầu] poses trade-offs on [quality / timeline].",
        "changeablePart": "Thay phạm vi ảnh hưởng (QA testing, release stability, security).",
        "changeablePartEn": "Adjust affected dimensions (quality, stability, timeline).",
        "alternativeWords": [
          "bandwidth",
          "trade-offs",
          "deliverables"
        ],
        "applyPrompt": "Hãy phân tích rằng với nguồn lực hiện tại, ôm cả ba tính năng sẽ ảnh hưởng chất lượng.",
        "applyPromptEn": "Explain that current bandwidth cannot absorb all three items without quality trade-offs.",
        "applyTarget": "Given our current bandwidth, adding all three creates quality trade-offs.",
        "examples": [
          {
            "en": "Given our current bandwidth, we cannot fit all three safely.",
            "vi": "Với nguồn lực hiện tại, không thể nhét đủ cả ba một cách an toàn."
          },
          {
            "en": "We must evaluate the trade-offs between speed and quality.",
            "vi": "Cần cân nhắc đánh đổi giữa tốc độ và chất lượng."
          }
        ]
      },
      {
        "pattern": "I propose a phased rollout: prioritize [Phase 1] and align stakeholders on [Phase 2].",
        "sentence": "I propose a phased rollout where we ship core deliverables now and align stakeholders on Phase 2.",
        "translation": "Tôi đề xuất triển khai chia giai đoạn: giao phần cốt lõi đúng hạn và thống nhất với đối tác cho giai đoạn 2.",
        "purposeVi": "Đưa giải pháp thay thế khả thi để giữ cam kết với khách hàng.",
        "purposeEn": "Offer an actionable alternative instead of a plain rejection.",
        "example": "Let us prioritize the core deliverables first.",
        "situation": "Sau khi nêu khó khăn nguồn lực, bạn đưa ra phương án giải quyết.",
        "situationEn": "You shift from risk analysis to proposing a concrete plan.",
        "whenToUse": "Khi thương lượng lộ trình với sếp hoặc khách hàng.",
        "whenToUseEn": "When negotiating release milestones in leadership meetings.",
        "explanation": "Thay vì chỉ từ chối, luôn đi kèm \"I propose a phased rollout...\" để giữ thế chủ động chuyên nghiệp.",
        "explanationEn": "Pair constraints with a constructive \"I propose a phased rollout...\" plan.",
        "structure": "I propose a phased rollout to [Mục tiêu] while aligning stakeholders.",
        "changeablePart": "Nêu rõ tính năng ưu tiên số 1 cho giai đoạn đầu.",
        "changeablePartEn": "Specify what enters Phase 1 vs Phase 2.",
        "alternativeWords": [
          "phased rollout",
          "core deliverables",
          "align stakeholders"
        ],
        "applyPrompt": "Hãy đề xuất kế hoạch triển khai theo từng giai đoạn và ưu tiên hạng mục cốt lõi trước.",
        "applyPromptEn": "Propose a phased rollout prioritizing core deliverables first.",
        "applyTarget": "I propose a phased rollout prioritizing core deliverables first.",
        "examples": [
          {
            "en": "I propose a phased rollout prioritizing core deliverables first.",
            "vi": "Tôi đề xuất triển khai chia giai đoạn và ưu tiên phần cốt lõi trước."
          },
          {
            "en": "Let us align stakeholders before Friday.",
            "vi": "Hãy thống nhất với các bên liên quan trước thứ Sáu."
          }
        ]
      }
    ],
    "communicationTips": [
      {
        "textbook": "Impossible! We have no time and too busy.",
        "natural": "Given our current bandwidth, I propose a phased rollout to protect quality and timelines.",
        "noteVi": "Ở cấp độ C1 nơi công sở, thay vì nói \"không thể\", hãy dùng ngôn ngữ điều phối (\"bandwidth\", \"trade-offs\", \"phased rollout\") để vừa giữ ranh giới kỹ thuật vừa giúp đối tác có giải pháp.",
        "noteEn": "At C1 level, reframe pushback into constructive options using \"bandwidth\", \"trade-offs\", and \"phased rollout\"."
      }
    ],
    "surpriseChallenges": [
      {
        "type": "requirement_change",
        "titleVi": "Ban giám đốc yêu cầu ít nhất 1 trong 3 tính năng phải kịp ra mắt quý này",
        "titleEn": "Executive sponsor insists on delivering one priority feature",
        "aiOpeningLine": "I hear you on bandwidth, and the phased rollout makes sense. However, the client VP insists at least one of the three items ships this quarter—which deliverable can we absorb without slipping QA?",
        "expectedKeywords": [
          "prioritize",
          "deliverable",
          "phase",
          "bandwidth",
          "stakeholders",
          "qa"
        ]
      }
    ],
    "fallbackReplies": [
      "That makes total sense regarding team bandwidth. Which of the three features would fit best into Phase 1?",
      "Good point on testing trade-offs. How should we frame this phased rollout to key stakeholders on tomorrow’s call?",
      "Great, so we will lock the core deliverables for the quarterly launch and schedule Phase 2 two weeks after.",
      "Aligned! Thanks for thinking through the trade-offs pragmatically—let us send out the summary email."
    ],
    "isCustom": false,
    "isActive": true,
    "status": "not_started",
    "historyCount": 0
  }
];
