export const socialEverydayScenarios = [
  // 11. KEEP IN TOUCH (Docx #12 + #13 merged)
  {
    title: 'Keeping in Touch & Making Friends',
    titleVi: 'Xin số điện thoại, mạng xã hội & giữ liên lạc',
    slug: 'keep-in-touch',
    category: 'Social & Hobbies',
    cefrLevel: 'A2',
    icon: '📱',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You had a great conversation with Henry, a new international friend, before he has to leave. Suggest keeping in touch, ask for his Instagram or phone number, share yours smoothly, and promise to text.',
    contextDescriptionVi:
      'Bạn vừa trò chuyện rất vui với một người bạn nước ngoài tên Henry trước khi cả hai chia tay. Hãy rủ giữ liên lạc, hỏi số điện thoại hoặc Instagram/Facebook, đọc số tự nhiên và hẹn nhắn tin sau.',
    aiRole: 'New Friend (Henry)',
    userRole: 'New Friend',
    objectives: [
      'Suggest staying connected naturally ("Let\'s keep in touch!") (Chủ động rủ giữ liên lạc)',
      'Ask for a phone number or social media ("Can I get your number?", "Are you on Instagram?") (Xin số điện thoại hoặc tài khoản mạng xã hội)',
      'Promise to reach out later using "I\'ll text you!" or "I\'ll add you!" (Hẹn nhắn tin hoặc kết bạn sau)'
    ],
    openingMessage: "It was so fun chatting with you today! I have to head out soon, though—let's keep in touch!",
    sampleVocabularies: [
      {
        wordOrPhrase: 'keep in touch',
        partOfSpeech: 'Cụm động từ (Idiom)',
        phonetic: '/kiːp ɪn tʌtʃ/',
        meaning: 'Giữ liên lạc',
        exampleSentence: "Let's keep in touch! Are you on Instagram?",
        exampleTranslation: 'Mình giữ liên lạc nhé! Bạn có dùng Instagram không?'
      },
      {
        wordOrPhrase: 'phone number',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/foʊn ˈnʌmbər/',
        meaning: 'Số điện thoại',
        exampleSentence: 'Can I get your phone number?',
        exampleTranslation: 'Cho mình xin số điện thoại của bạn được không?'
      },
      {
        wordOrPhrase: 'Here you go',
        partOfSpeech: 'Cụm giao tiếp (Expression)',
        phonetic: '/hɪr juː ɡoʊ/',
        meaning: 'Của bạn đây (khi đưa điện thoại hoặc đồ vật cho ai)',
        exampleSentence: 'Here you go, my Instagram is already open.',
        exampleTranslation: 'Đây nhé, mình mở sẵn trang Instagram rồi.'
      },
      {
        wordOrPhrase: "I'll text you",
        partOfSpeech: 'Câu giao tiếp (Expression)',
        phonetic: '/aɪl tekst juː/',
        meaning: 'Mình sẽ nhắn tin cho bạn',
        exampleSentence: "Got it! I'll text you tonight.",
        exampleTranslation: 'Lưu rồi nhé! Tối nay mình sẽ nhắn tin cho bạn.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "Let's keep in touch! Can I get your number?",
        sentence: "Let's keep in touch! Can I get your number?",
        translation: 'Mình giữ liên lạc nhé! Cho mình xin số điện thoại được không?',
        purposeVi: 'Đề nghị giữ liên lạc và xin số điện thoại ngắn gọn, tự nhiên.',
        purposeEn: 'Ask to stay in touch and exchange phone numbers.',
        example: 'Sure! Can I get your number before you go?',
        situation: 'Cuộc trò chuyện kết thúc vui vẻ và bạn muốn giữ liên hệ với đối phương.',
        situationEn: 'Your new friend is about to leave and you want to swap contacts.',
        whenToUse: 'Trước khi chia tay một người bạn mới quen.',
        whenToUseEn: 'At the end of a friendly meetup.',
        explanation: 'Thay vì nói dài "Could you give me your phone number?", ngoài đời nói gọn "Can I get your number?". Khi đọc số điện thoại, số 0 đọc là "oh".',
        explanationEn: '"Can I get your number?" is short and natural; remember to read digit 0 as "oh" when dictating phone numbers.',
        structure: "Let's keep in touch! Can I get your number?",
        changeablePart: 'Có thể đổi "number" thành "Instagram" hoặc "email".',
        changeablePartEn: 'Swap "number" with "Instagram" or "WhatsApp".',
        alternativeWords: ['keep in touch', 'your number', 'Instagram'],
        applyPrompt: 'Hãy nói "Mình giữ liên lạc nhé" và xin số điện thoại của Henry.',
        applyPromptEn: 'Suggest keeping in touch and ask for Henry\'s number.',
        applyTarget: "Let's keep in touch! Can I get your number?",
        examples: [
          { en: "Let's keep in touch! Can I get your number?", vi: 'Giữ liên lạc nhé! Cho mình xin số của bạn nhé?' },
          { en: "It's oh nine one two...", vi: 'Số mình là không chín một hai...' }
        ]
      },
      {
        pattern: 'Are you on [Instagram / Facebook]? / Do you have [app]?',
        sentence: 'Are you on Instagram? Do you have Facebook?',
        translation: 'Bạn có dùng Instagram không? Bạn có Facebook không?',
        purposeVi: 'Hỏi tài khoản mạng xã hội để kết bạn nhanh.',
        purposeEn: 'Ask which social media platforms someone uses.',
        example: "What's your Instagram?",
        situation: 'Bạn muốn xin tài khoản Instagram của Henry để dễ nhắn tin và xem ảnh.',
        situationEn: 'You want to add Henry on Instagram.',
        whenToUse: 'Khi muốn kết nối qua mạng xã hội thay vì chỉ số điện thoại.',
        whenToUseEn: 'When exchanging social media handles.',
        explanation: 'Với mạng xã hội, dùng giới từ "on": "Are you on Instagram?" hoặc hỏi thẳng "What\'s your Instagram?".',
        explanationEn: 'Use "Are you on + [platform]?" or "Do you have + [platform]?".',
        structure: 'Are you on + [Mạng xã hội]? / Do you have + [Ứng dụng]?',
        changeablePart: 'Thay bằng Instagram, Facebook, Zalo, WhatsApp...',
        changeablePartEn: 'Swap with Instagram, Facebook, WhatsApp...',
        alternativeWords: ['Instagram', 'Facebook', 'WhatsApp'],
        applyPrompt: 'Hãy hỏi Henry xem anh ấy có dùng Instagram không.',
        applyPromptEn: 'Ask Henry if he is on Instagram.',
        applyTarget: 'Are you on Instagram?',
        examples: [
          { en: 'Are you on Instagram?', vi: 'Bạn có dùng Instagram không?' },
          { en: "What's your Instagram?", vi: 'Nick Instagram của bạn là gì thế?' }
        ]
      },
      {
        pattern: "Here you go. / I'll text you! / I'll add you!",
        sentence: "Here you go! I'll add you and text you later.",
        translation: 'Đây nhé! Mình sẽ kết bạn và nhắn tin cho bạn sau nha.',
        purposeVi: 'Đưa tài khoản/điện thoại và hẹn chủ động nhắn tin hoặc kết bạn.',
        purposeEn: 'Share your contact and promise to text or add them.',
        example: "Sure! I'll text you this weekend.",
        situation: 'Sau khi bạn và Henry trao đổi xong số hoặc Instagram.',
        situationEn: 'Right after exchanging contact handles.',
        whenToUse: 'Ngay khi kết thúc việc lưu số / kết bạn.',
        whenToUseEn: 'After saving someone\'s number or handle.',
        explanation: 'Khi mở sẵn tài khoản trên điện thoại đưa cho bạn xem, nói "Here you go.", rồi kết bằng "I\'ll text you!" hoặc "I\'ll add you!".',
        explanationEn: 'Say "Here you go" when showing your phone screen, and close with "I\'ll text you!" or "I\'ll add you!".',
        structure: "[Sure / Here you go]! [I'll text you / I'll add you]!",
        changeablePart: 'Dùng "text" cho nhắn tin và "add" cho kết bạn.',
        changeablePartEn: 'Use "text" for messaging and "add" for adding on social media.',
        alternativeWords: ['Here you go', "I'll text you!", "I'll add you!"],
        applyPrompt: 'Hãy nói bạn sẽ kết bạn và nhắn tin cho Henry sau nhé.',
        applyPromptEn: 'Tell Henry you will add and text him.',
        applyTarget: "Here you go! I'll text you!",
        examples: [
          { en: "I'll text you!", vi: 'Mình sẽ nhắn tin cho bạn!' },
          { en: "I'll add you on Instagram!", vi: 'Mình sẽ kết bạn Instagram với bạn nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Could you give me your phone number? Zero nine one two...',
        natural: 'Can I get your number? Oh nine one two...',
        noteVi: 'Khi đọc số điện thoại bằng tiếng Anh, hãy đọc từng số một và đọc số 0 là "oh".',
        noteEn: 'Say "Can I get your number?" and pronounce digit 0 as "oh" when reading phone numbers aloud.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Không tìm thấy tên tài khoản nên chuyển sang xin số',
        titleEn: 'Handle not found; switch to phone number',
        aiOpeningLine: "Hmm, my phone signal is weak so Instagram isn't loading! Can I get your phone number instead? You can read it digit by digit!",
        expectedKeywords: ['oh', 'nine', 'number', 'here', 'text']
      }
    ],
    fallbackReplies: [
      "Of course! I'm on Instagram—my handle is @henry.travels. What's yours?",
      'Oh nice, I found you! Here you go, want my phone number too just in case?',
      "Awesome, I've saved your contact! I'll text you when we plan the weekend meetup.",
      "I'll add you right away! Take care and see you soon!"
    ],
    isCustom: false,
    isActive: true
  },

  // 12. ASKING FOR HELP (Docx #14)
  {
    title: 'Asking for Help Politely',
    titleVi: 'Nhờ người xung quanh giúp đỡ bằng "Can / Could you..."',
    slug: 'asking-for-help',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '📸',
    imageUrl: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are sightseeing and want someone nearby to take a photo for you, open a heavy door, or help hold your bag for a moment. Use "Can you...?" and "Could you..., please?" naturally.',
    contextDescriptionVi:
      'Bạn đang đi du lịch và cần nhờ một người đứng cạnh chụp giúp tấm hình, mở giúp cửa hoặc cầm giúp chiếc túi một lát. Hãy thực hành cấu trúc "Can/Could you + [việc cần nhờ]?" thật lịch sự.',
    aiRole: 'Friendly Traveler (Henry)',
    userRole: 'Traveler',
    objectives: [
      'Ask for general or specific help naturally using "Can you + [verb]?" (Nhờ giúp một việc cụ thể bằng "Can you...?")',
      'Upgrade politeness with "Could you..., please?" (Tăng độ lịch sự với "Could you..., please?")',
      'Respond graciously when helping or thanking someone (Đáp lại bằng "Sure / No problem" và cảm ơn bằng "Thanks a lot!")'
    ],
    openingMessage: "Whoa, that suitcase looks pretty heavy! Hi there—you're heading up the stairs too?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'help me',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/help miː/',
        meaning: 'Giúp đỡ tôi',
        exampleSentence: 'Excuse me, can you help me for a second?',
        exampleTranslation: 'Xin lỗi, bạn có thể giúp mình một chút được không?'
      },
      {
        wordOrPhrase: 'take a photo',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/teɪk ə ˈfoʊtoʊ/',
        meaning: 'Chụp ảnh',
        exampleSentence: 'Can you take a photo for us?',
        exampleTranslation: 'Bạn chụp giúp tụi mình một tấm hình được không?'
      },
      {
        wordOrPhrase: 'hold my bag',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/hoʊld maɪ bæɡ/',
        meaning: 'Cầm giúp túi của tôi',
        exampleSentence: 'Could you hold my bag for a moment, please?',
        exampleTranslation: 'Bạn cầm giúp mình cái túi một lát được không?'
      },
      {
        wordOrPhrase: 'open the door',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/ˈoʊpən ðə dɔːr/',
        meaning: 'Mở cửa',
        exampleSentence: 'Could you open the door, please? My hands are full.',
        exampleTranslation: 'Bạn mở giúp mình cánh cửa với được không? Tay mình đang bận quá.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Can you help me? / Can you + [verb]?',
        sentence: 'Can you take a photo for us?',
        translation: 'Bạn chụp giúp tụi mình một tấm hình nhé?',
        purposeVi: 'Nhờ ai đó làm giúp một việc cụ thể thật ngắn gọn, dễ nhớ.',
        purposeEn: 'Ask someone for a specific favor concisely.',
        example: 'Can you open the door?',
        situation: 'Bạn đi du lịch đến một cảnh đẹp và muốn nhờ người bên cạnh chụp ảnh hoặc mở cửa.',
        situationEn: 'You want a passerby to take your photo or open a door.',
        whenToUse: 'Khi nhờ những việc nhỏ hằng ngày.',
        whenToUseEn: 'For quick everyday favors.',
        explanation: 'Thay vì câu sách vở rất dài "Excuse me, would you mind helping me?", chỉ cần nói "Can you + [việc muốn nhờ]?".',
        explanationEn: 'Use the simple formula "Can you + [action]?" instead of overly wordy textbook requests.',
        structure: 'Can you + [Động từ / Việc muốn nhờ]?',
        changeablePart: 'Thay [Việc muốn nhờ] bằng help me, take a photo for us, open the door...',
        changeablePartEn: 'Swap the action: help me, take a photo for us, hold this bag...',
        alternativeWords: ['help me', 'take a photo for us', 'open the door'],
        applyPrompt: 'Bạn muốn nhờ người bên cạnh chụp giúp một tấm ảnh kỷ niệm.',
        applyPromptEn: 'Ask someone nearby to take a photo for you.',
        applyTarget: 'Can you take a photo for us?',
        examples: [
          { en: 'Can you take a photo for us?', vi: 'Chụp giúp tụi mình một tấm hình nhé?' },
          { en: 'Can you help me?', vi: 'Bạn có thể giúp mình không?' }
        ]
      },
      {
        pattern: 'Could you + [verb], please?',
        sentence: 'Could you hold my bag, please?',
        translation: 'Bạn vui lòng cầm giúp mình cái túi được không?',
        purposeVi: 'Nhờ vả một cách lịch sự và mềm mỏng hơn bằng "Could you..., please?".',
        purposeEn: 'Make a polite request using "Could you..., please?".',
        example: 'Could you help me, please?',
        situation: 'Bạn cần buộc dây giày hoặc tìm vé nên muốn nhờ Henry cầm giúp chiếc túi.',
        situationEn: 'You need both hands free and ask Henry to hold your bag.',
        whenToUse: 'Khi nhờ người lạ hoặc đồng nghiệp một cách lịch sự.',
        whenToUseEn: 'When politely asking a stranger or acquaintance for help.',
        explanation: 'Mẹo nhỏ: đổi "Can" thành "Could" và thêm "please" ở cuối câu sẽ nghe lịch sự, trang nhã hơn ngay lập tức.',
        explanationEn: 'Upgrade "Can" to "Could" and add "please" at the end for instant politeness.',
        structure: 'Could you + [Động từ / Việc cần nhờ], please?',
        changeablePart: 'Thay [Việc cần nhờ] bằng hold my bag, help me, open the door...',
        changeablePartEn: 'Swap action with hold my bag, help me, pass the water...',
        alternativeWords: ['hold my bag', 'help me', 'take a picture'],
        applyPrompt: 'Hãy nhờ Henry cầm giúp chiếc túi một lát thật lịch sự.',
        applyPromptEn: 'Politely ask Henry to hold your bag.',
        applyTarget: 'Could you hold my bag, please?',
        examples: [
          { en: 'Could you hold my bag, please?', vi: 'Bạn cầm giúp mình cái túi được không ạ?' },
          { en: 'Could you help me, please?', vi: 'Bạn giúp mình một chút được không ạ?' }
        ]
      },
      {
        pattern: 'Sure! No problem! / Thanks a lot!',
        sentence: 'Thanks a lot! That really helped.',
        translation: 'Cảm ơn nhiều lắm! Giúp ích cho mình nhiều thật đó.',
        purposeVi: 'Đáp nhận sự sẵn lòng hoặc nói lời cảm ơn ngay sau khi được giúp đỡ.',
        purposeEn: 'Thank someone warmly right after they help you.',
        example: 'Sure, no problem! — Thanks a lot!',
        situation: 'Người bạn vừa giúp bạn chụp ảnh hoặc xách túi xong.',
        situationEn: 'Henry finishes helping you with your bag or photo.',
        whenToUse: 'Ngay sau khi nhận được sự giúp đỡ.',
        whenToUseEn: 'Right after someone finishes doing you a favor.',
        explanation: 'Luôn nhớ nói "Thanks a lot!" sau khi người ta nói "Sure!" / "No problem!" để giữ thiện cảm.',
        explanationEn: 'Always close a favor warmly with "Thanks a lot!".',
        structure: 'Sure! No problem! | Thanks a lot!',
        changeablePart: 'Có thể nói thêm "I appreciate it!" nếu muốn nhấn mạnh.',
        changeablePartEn: 'Optionally add "Thank you so much!".',
        alternativeWords: ['Thanks a lot!', 'Sure!', 'No problem!'],
        applyPrompt: 'Hãy cảm ơn Henry sau khi anh ấy giúp bạn xong.',
        applyPromptEn: 'Thank Henry warmly for helping you.',
        applyTarget: 'Thanks a lot!',
        examples: [
          { en: 'Thanks a lot!', vi: 'Cảm ơn bạn nhiều lắm!' },
          { en: 'Sure! No problem at all!', vi: 'Chắc chắn rồi! Không vấn đề gì!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Excuse me, would you mind helping me carry this bag?',
        natural: 'Could you hold my bag, please?',
        noteVi: 'Ngoài đời ưu tiên câu ngắn "Can you + việc cần nhờ?" hoặc lịch sự hơn thì dùng "Could you..., please?".',
        noteEn: 'Prefer concise "Can you..." or polite "Could you..., please?" over stiff textbook structures.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Chụp thêm 1 tấm ngang nữa nhé',
        titleEn: 'Asking for one more shot',
        aiOpeningLine: 'Sure, no problem! Wait—one person blinked in that shot. Would you like me to take one more photo from this angle?',
        expectedKeywords: ['yes', 'please', 'could', 'one more', 'thanks', 'lot']
      }
    ],
    fallbackReplies: [
      'Sure, no problem! Happy to hold your bag for a minute.',
      'Of course! Smile—one, two, three... Got it! Want to check if it looks good?',
      'Anytime! Is there anything else I can help you with?',
      'No problem at all! Have a great time sightseeing!'
    ],
    isCustom: false,
    isActive: true
  },

  // 13. POLITE REFUSAL (Docx #15)
  {
    title: 'Saying No Politely',
    titleVi: 'Từ chối lời mời, mời thêm món thật khéo léo',
    slug: 'polite-refusal',
    category: 'Daily Life',
    cefrLevel: 'A2',
    icon: '🙅',
    imageUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'Your friend Henry keeps offering more coffee, snacks, and an evening hangout, but you are full and busy tonight. Decline politely using "No, thanks", "I\'m good, thanks", and "I\'d love to, but I can\'t. Maybe next time!".',
    contextDescriptionVi:
      'Henry nhiệt tình mời bạn uống thêm cà phê, ăn bánh và rủ đi chơi tối nay, nhưng bạn đã đủ rồi và đang bận. Hãy từ chối khéo mà vẫn thân thiện, giữ thiện cảm bằng "I\'m good, thanks" hay "Maybe next time!".',
    aiRole: 'Generous Friend (Henry)',
    userRole: 'Guest',
    objectives: [
      'Decline extra food or drinks politely without sounding blunt ("No, thanks.", "I\'m good, thanks.") (Từ chối lịch sự khi được mời thêm)',
      'Refuse an invitation kindly using "I\'d love to, but I can\'t." (Từ chối khéo lời rủ đi chơi vì bận)',
      'Leave the door open warmly with "Maybe next time!" (Hẹn dịp khác để giữ thiện cảm)'
    ],
    openingMessage: "Here, sit down! Would you like more coffee or another piece of cake?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'No, thanks',
        partOfSpeech: 'Cụm từ chối (Expression)',
        phonetic: '/noʊ θæŋks/',
        meaning: 'Không, cảm ơn nhé (lịch sự hơn nói mỗi "No!")',
        exampleSentence: 'More coffee? — No, thanks.',
        exampleTranslation: 'Uống thêm cà phê nhé? — Không, cảm ơn bạn.'
      },
      {
        wordOrPhrase: "I'm good, thanks",
        partOfSpeech: 'Cụm từ chối (Expression)',
        phonetic: '/aɪm ɡʊd θæŋks/',
        meaning: 'Mình ổn rồi / Không cần thêm đâu, cảm ơn nhé',
        exampleSentence: "Want another slice? — I'm good, thanks!",
        exampleTranslation: 'Thêm một miếng nhé? — Mình đủ rồi, cảm ơn nha!'
      },
      {
        wordOrPhrase: "I'd love to, but I can't",
        partOfSpeech: 'Mẫu câu từ chối lời mời (Expression)',
        phonetic: '/aɪd lʌv tuː bʌt aɪ kænt/',
        meaning: 'Mình rất muốn đi, nhưng mình không đi được rồi',
        exampleSentence: "I'd love to, but I can't tonight. I have a deadline.",
        exampleTranslation: 'Mình rất muốn đi, nhưng tối nay không được rồi. Mình có hạn chót công việc.'
      },
      {
        wordOrPhrase: 'Maybe next time',
        partOfSpeech: 'Cụm hẹn lại (Expression)',
        phonetic: '/ˈmeɪbi nekst taɪm/',
        meaning: 'Để lần sau nhé!',
        exampleSentence: "I'm busy tonight—maybe next time!",
        exampleTranslation: 'Tối nay mình bận rồi — để lần sau nhé!'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'm good, thanks. / No, thanks.",
        sentence: "I'm good, thanks.",
        translation: 'Mình đủ rồi, cảm ơn nhé.',
        purposeVi: 'Từ chối thêm đồ ăn, đồ uống hoặc tờ rơi một cách tự nhiên, không bị cộc lốc.',
        purposeEn: 'Politely turn down extra drinks, food, or offers.',
        example: 'More coffee? — No, thanks. I had enough.',
        situation: 'Henry cầm bình cà phê mời bạn rót thêm một ly nữa.',
        situationEn: 'Henry offers to pour you another cup of coffee.',
        whenToUse: 'Khi muốn từ chối món được mời thêm hoặc nhân viên chào hàng.',
        whenToUseEn: 'When offered refills or extra items you do not want.',
        explanation: 'Chỉ nói "No!" sẽ bị cộc. Thêm 1 chữ thành "No, thanks." hoặc nói "I\'m good, thanks" (= mình ổn, không cần thêm) nghe cực kỳ tự nhiên.',
        explanationEn: 'Say "No, thanks." or "I\'m good, thanks." ("I have enough") instead of a blunt "No!".',
        structure: "[No, thanks / I'm good, thanks].",
        changeablePart: 'Chọn một trong hai cụm đều rất tự nhiên.',
        changeablePartEn: 'Use either expression smoothly.',
        alternativeWords: ['No, thanks', "I'm good, thanks"],
        applyPrompt: 'Henry mời thêm cà phê nhưng bạn uống đủ rồi. Hãy từ chối khéo.',
        applyPromptEn: 'Henry offers more coffee; decline politely.',
        applyTarget: "I'm good, thanks.",
        examples: [
          { en: "I'm good, thanks.", vi: 'Mình đủ rồi, cảm ơn nhé.' },
          { en: 'No, thanks. That was delicious though!', vi: 'Không, cảm ơn. Cơ mà ngon lắm!' }
        ]
      },
      {
        pattern: "I'd love to, but I can't. Maybe next time!",
        sentence: "I'd love to, but I can't tonight. Maybe next time!",
        translation: 'Mình rất muốn đi, nhưng tối nay không được rồi. Để lần sau nhé!',
        purposeVi: 'Từ chối lời rủ đi chơi mà vẫn cho thấy bạn trân trọng lời mời.',
        purposeEn: 'Decline a hangout invitation kindly while keeping future plans open.',
        example: "I'd love to, but I have to finish some work. Maybe next time!",
        situation: 'Henry rủ bạn tối nay đi xem phim hoặc ăn tối cùng nhóm bạn.',
        situationEn: 'Henry invites you out tonight, but you already have plans.',
        whenToUse: 'Khi bận và muốn từ chối lời rủ đi chơi một cách lịch sự.',
        whenToUseEn: 'When turning down an invitation because you are busy.',
        explanation: 'Mở đầu bằng "I\'d love to..." thể hiện sự hào hứng, rồi nối "...but I can\'t" và chốt bằng "Maybe next time!" để giữ cơ hội cho lần sau.',
        explanationEn: '"I\'d love to, but I can\'t" softens the refusal, and "Maybe next time!" keeps the friendship warm.',
        structure: "I'd love to, but I can't (+ lý do ngắn). Maybe next time!",
        changeablePart: 'Có thể thêm lý do ngắn như "I\'m busy tonight" hoặc giữ ngắn gọn.',
        changeablePartEn: 'Optionally add a short reason like "I have work".',
        alternativeWords: ["I'd love to, but I can't", 'Maybe next time!'],
        applyPrompt: 'Bạn bận tối nay nên không đi chơi được. Hãy từ chối khéo và hẹn lần sau.',
        applyPromptEn: 'Decline Henry\'s invitation politely and say "Maybe next time!".',
        applyTarget: "I'd love to, but I can't. Maybe next time!",
        examples: [
          { en: "I'd love to, but I can't. Maybe next time!", vi: 'Mình rất muốn, nhưng không đi được. Để lần sau nhé!' },
          { en: "Sorry, I'm busy tonight—maybe next time!", vi: 'Xin lỗi tối nay mình bận rồi — để lần sau nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'No, I do not want it.',
        natural: "No, thanks. / I'm good, thanks.",
        noteVi: 'Ngoài giao tiếp hàng ngày, "I\'m good" sau lời mời không phải là "tôi khỏe", mà có nghĩa là "tôi ổn rồi, không cần thêm đâu".',
        noteEn: 'When offered food or help, "I\'m good, thanks" means "I have enough, no thank you".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bạn nhiệt tình mời đi chơi cuối tuần ngay lúc đó',
        titleEn: 'Persistent friendly invitation',
        aiOpeningLine: "Got it, no problem! Wait—a few of us are going to the night market tonight at 8. Want to come with us?",
        expectedKeywords: ['love', 'but', "can't", 'next', 'time', 'busy', 'sorry']
      }
    ],
    fallbackReplies: [
      'Oh, alright! At least have a bottle of water for the road—no?',
      "Fair enough! By the way, we're grabbing dinner with some friends tonight. Wanna join us?",
      'Totally understand! Definitely maybe next time then!',
      'Have a relaxing evening and catch up soon!'
    ],
    isCustom: false,
    isActive: true
  },

  // 14. CHECKING ON SOMEONE (Docx #16)
  {
    title: 'Checking On a Friend',
    titleVi: 'Hỏi thăm & an ủi tinh tế khi bạn bè buồn, mệt',
    slug: 'checking-on-someone',
    category: 'Social & Hobbies',
    cefrLevel: 'A2',
    icon: '🫂',
    imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'Your friend Henry is sitting quietly looking upset. Check on him gently using "Are you okay?", "What happened?", or "What\'s wrong?", and comfort him with "Don\'t worry", "It\'s okay", and "I\'m here for you".',
    contextDescriptionVi:
      'Người bạn nước ngoài tên Henry đang ngồi im lặng với vẻ mặt buồn. Hãy mở lời hỏi thăm nhẹ nhàng và nói lời động viên ấm áp để an ủi anh ấy.',
    aiRole: 'Upset Friend (Henry)',
    userRole: 'Supportive Friend',
    objectives: [
      'Open gently with "Are you okay?", "What happened?", or "What\'s wrong?" (Mở lời hỏi thăm nhẹ nhàng)',
      'Avoid harsh phrasing like "What\'s wrong with you?" (Tránh cách hỏi nặng nề dễ gây hiểu nhầm)',
      'Offer warm reassurance with "Don\'t worry", "It\'s okay", and "I\'m here for you" (An ủi, động viên chân thành)'
    ],
    openingMessage: "(Sighs quietly and looks down...) Hey... Sorry, I just had a really bad day today.",
    sampleVocabularies: [
      {
        wordOrPhrase: 'Are you okay?',
        partOfSpeech: 'Câu hỏi thăm (Question)',
        phonetic: '/ɑːr juː oʊˈkeɪ/',
        meaning: 'Bạn ổn không?',
        exampleSentence: 'Hey Henry, are you okay? You look a bit tired.',
        exampleTranslation: 'Này Henry, bạn ổn không? Trông bạn hơi mệt đấy.'
      },
      {
        wordOrPhrase: 'What happened?',
        partOfSpeech: 'Câu hỏi (Question)',
        phonetic: '/wʌt ˈhæpənd/',
        meaning: 'Có chuyện gì xảy ra vậy?',
        exampleSentence: "I'm sorry to hear that. What happened?",
        exampleTranslation: 'Mình rất tiếc khi nghe vậy. Đã có chuyện gì thế?'
      },
      {
        wordOrPhrase: "What's wrong?",
        partOfSpeech: 'Câu hỏi (Question)',
        phonetic: '/wʌts rɒŋ/',
        meaning: 'Có chuyện gì vậy? (nhẹ nhàng hơn "What\'s wrong with you?")',
        exampleSentence: "You seem quiet today—what's wrong?",
        exampleTranslation: 'Hôm nay trông bạn trầm quá — có chuyện gì vậy?'
      },
      {
        wordOrPhrase: "I'm here for you",
        partOfSpeech: 'Câu động viên (Expression)',
        phonetic: '/aɪm hɪr fɔːr juː/',
        meaning: 'Có mình ở đây bên cạnh bạn mà',
        exampleSentence: "Don't worry, it's okay. I'm here for you.",
        exampleTranslation: 'Đừng lo nhé, không sao đâu. Có mình ở đây với bạn mà.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "Are you okay? / What happened? / What's wrong?",
        sentence: 'Are you okay? What happened?',
        translation: 'Bạn ổn không? Có chuyện gì xảy ra vậy?',
        purposeVi: 'Mở lời hỏi thăm khi thấy bạn bè buồn bã hoặc gặp rắc rối.',
        purposeEn: 'Check gently on someone who seems upset or stressed.',
        example: "You look down today. What's wrong?",
        situation: 'Henry vừa thở dài nói hôm nay anh ấy có một ngày rất tệ.',
        situationEn: 'Henry looks down and says he had a rough day.',
        whenToUse: 'Khi thấy người đối diện buồn, mệt hoặc gặp chuyện không vui.',
        whenToUseEn: 'When noticing a friend seems upset or exhausted.',
        explanation: 'Hỏi "What\'s wrong?" thay vì "What\'s wrong with you?" — bỏ hai chữ "with you" để câu nghe cảm thông chứ không bị giống trách móc.',
        explanationEn: 'Always drop "with you": say "What\'s wrong?" or "What happened?" to sound caring, not accusatory.',
        structure: "Are you okay? | [What happened / What's wrong]?",
        changeablePart: 'Kết hợp 1 câu hỏi tình trạng + 1 câu hỏi lý do.',
        changeablePartEn: 'Combine a gentle check-in with "What happened?".',
        alternativeWords: ['Are you okay?', 'What happened?', "What's wrong?"],
        applyPrompt: 'Henry nói "I had a bad day". Hãy hỏi thăm xem anh ấy có ổn không và chuyện gì đã xảy ra.',
        applyPromptEn: 'Ask Henry if he is okay and what happened.',
        applyTarget: 'Are you okay? What happened?',
        examples: [
          { en: 'Are you okay? What happened?', vi: 'Bạn ổn không? Đã có chuyện gì thế?' },
          { en: "Hey, what's wrong? Want to talk about it?", vi: 'Này, có chuyện gì thế? Muốn kể cho mình nghe không?' }
        ]
      },
      {
        pattern: "Don't worry. / It's okay. / I'm here for you.",
        sentence: "Don't worry, it's okay. I'm here for you.",
        translation: 'Đừng lo nhé, rồi mọi chuyện sẽ ổn thôi. Có mình ở đây bên bạn mà.',
        purposeVi: 'Trấn an và mang lại sự ấm áp khi bạn bè chia sẻ nỗi buồn.',
        purposeEn: 'Reassure and comfort a friend going through a tough moment.',
        example: "It's okay, everyone makes mistakes. I'm here for you.",
        situation: 'Sau khi Henry kể về rắc rối trong công việc hoặc thi trượt.',
        situationEn: 'After Henry explains why he is feeling down.',
        whenToUse: 'Khi muốn an ủi và lắng nghe người khác.',
        whenToUseEn: 'When offering emotional support to a friend.',
        explanation: 'Ba câu ngắn "Don\'t worry.", "It\'s okay.", "I\'m here for you." rất dễ nói nhưng truyền tải sự quan tâm chân thành.',
        explanationEn: 'Simple, warm lines like "I\'m here for you" mean a lot when comforting someone.',
        structure: "Don't worry. It's okay. I'm here for you.",
        changeablePart: 'Có thể ghép thêm "Tomorrow will be better" nếu muốn.',
        changeablePartEn: 'Keep it sincere and reassuring.',
        alternativeWords: ["Don't worry", "It's okay", "I'm here for you"],
        applyPrompt: 'Hãy nói lời an ủi "Đừng lo, không sao đâu, có mình ở đây mà" với Henry.',
        applyPromptEn: 'Comfort Henry using "Don\'t worry", "It\'s okay", and "I\'m here for you".',
        applyTarget: "Don't worry, it's okay. I'm here for you.",
        examples: [
          { en: "Don't worry, it's okay. I'm here for you.", vi: 'Đừng lo, không sao đâu. Có mình ở đây bên bạn mà.' },
          { en: "I'm sorry you had a bad day. Take it easy!", vi: 'Tiếc quá hôm nay bạn gặp chuyện buồn. Thư giãn chút nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'What is wrong with you?',
        natural: "Are you okay? What's wrong?",
        noteVi: 'Cẩn thận câu "What\'s wrong with you?" nghe khá gay gắt giống như "Bạn bị làm sao vậy hả?". Hãy bỏ "with you" chỉ nói "What\'s wrong?" hoặc "What happened?".',
        noteEn: 'Never say "What\'s wrong with you?" to comfort someone; drop "with you" and use "What\'s wrong?" or "What happened?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Bạn lo lắng mình làm hỏng dự án nhóm',
        titleEn: 'Friend worries about a mistake at work',
        aiOpeningLine: "Thanks for asking... I missed an important email at work today, and I feel awful about it. Do you think I messed everything up?",
        expectedKeywords: ['worry', 'okay', 'here', 'for', 'you', 'fine', 'better']
      }
    ],
    fallbackReplies: [
      'Thank you for asking... I just got stuck in traffic for two hours and missed an important meeting.',
      'Hearing that really helps, honestly. Thank you for listening to me.',
      "Yeah, you're right—I shouldn't be too hard on myself. I'll sort it out tomorrow morning.",
      "I'm really glad you're here for me. Let's grab something warm to drink!"
    ],
    isCustom: false,
    isActive: true
  },

  // 15. CONGRATULATIONS & GOOD LUCK (Docx #17)
  {
    title: 'Congratulations & Good Luck',
    titleVi: 'Chúc mừng tin vui & chúc may mắn đầy nhiệt huyết',
    slug: 'congratulations-and-good-luck',
    category: 'Social & Hobbies',
    cefrLevel: 'A1',
    icon: '🎉',
    imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'Your friend Henry just landed a new job, and another friend has an upcoming interview and birthday. Celebrate warmly with "Congratulations!", "You deserve it!", "Happy birthday!", "Good luck!", and "You can do it!".',
    contextDescriptionVi:
      'Henry vừa báo tin vui đậu việc mới, và sắp tới lại có buổi thử việc quan trọng. Hãy chúc mừng thật nhiệt tình thay vì chỉ nói "Good!", đồng thời thực hành chúc sinh nhật và chúc may mắn đúng chuẩn bản xứ.',
    aiRole: 'Excited Friend (Henry)',
    userRole: 'Friend',
    objectives: [
      'Celebrate good news warmly ("Congratulations!", "Congrats!", "You deserve it!") (Chúc mừng tin vui thật nhiệt tình, nhớ âm cuối -s)',
      'Give natural birthday wishes ("Happy birthday!") instead of stiff phrasing (Chúc mừng sinh nhật ngắn gọn, tự nhiên)',
      'Encourage someone before a test or interview ("Good luck!", "You can do it!") (Chúc may mắn và tiếp thêm động lực)'
    ],
    openingMessage: "Guess what?! I finally got a new job at that design studio!",
    sampleVocabularies: [
      {
        wordOrPhrase: 'Congratulations',
        partOfSpeech: 'Thán từ (Interjection)',
        phonetic: '/kənˌɡrætʃəˈleɪʃnz/',
        meaning: 'Chúc mừng nhé! (nhớ luôn có chữ "s" ở cuối)',
        exampleSentence: 'Congratulations on getting your new job!',
        exampleTranslation: 'Chúc mừng bạn đã nhận được công việc mới nhé!'
      },
      {
        wordOrPhrase: 'You deserve it',
        partOfSpeech: 'Câu khen tặng (Expression)',
        phonetic: '/juː dɪˈzɜːrv ɪt/',
        meaning: 'Bạn hoàn toàn xứng đáng với điều đó mà!',
        exampleSentence: "You worked so hard—you deserve it!",
        exampleTranslation: 'Bạn đã cố gắng nhiều lắm — hoàn toàn xứng đáng luôn!'
      },
      {
        wordOrPhrase: 'Good luck',
        partOfSpeech: 'Cụm chúc mừng (Expression)',
        phonetic: '/ɡʊd lʌk/',
        meaning: 'Chúc may mắn nhé!',
        exampleSentence: 'Good luck on your big day tomorrow!',
        exampleTranslation: 'Chúc bạn may mắn vào ngày quan trọng mai nhé!'
      },
      {
        wordOrPhrase: 'You can do it',
        partOfSpeech: 'Câu khích lệ (Expression)',
        phonetic: '/juː kæn duː ɪt/',
        meaning: 'Bạn chắc chắn làm được mà!',
        exampleSentence: "Don't be nervous—you can do it!",
        exampleTranslation: 'Đừng hồi hộp nha — bạn làm được mà!'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Congratulations! You deserve it!',
        sentence: 'Congratulations! You deserve it!',
        translation: 'Chúc mừng nhé! Bạn hoàn toàn xứng đáng mà!',
        purposeVi: 'Chia vui nồng nhiệt khi ai đó thi đậu, có việc mới hoặc thăng chức.',
        purposeEn: 'Celebrate someone\'s good news with enthusiasm.',
        example: 'Congrats! You worked so hard, you deserve it!',
        situation: 'Henry vừa khoe anh ấy mới được nhận vào công việc mơ ước.',
        situationEn: 'Henry just shared exciting news about getting a new job.',
        whenToUse: 'Khi bạn bè, đồng nghiệp có thành tích hoặc tin vui.',
        whenToUseEn: 'When hearing about a promotion, new job, or passing an exam.',
        explanation: 'Chỉ nói "Good!" sẽ hơi lạnh lùng. Dùng "Congratulations!" (nhớ chữ -s cuối) hoặc nói gọn "Congrats!", rồi thêm "You deserve it!".',
        explanationEn: '"Good!" feels cold; always use "Congratulations!" (with the final -s) or "Congrats!" plus "You deserve it!".',
        structure: '[Congratulations! / Congrats!] You deserve it!',
        changeablePart: 'Dùng "Congrats!" với bạn thân; "Congratulations!" cho mọi tình huống.',
        changeablePartEn: 'Use "Congrats!" with close friends or "Congratulations!" anytime.',
        alternativeWords: ['Congratulations!', 'Congrats!', 'You deserve it!'],
        applyPrompt: 'Henry khoe "I got a new job!". Hãy chúc mừng anh ấy thật nhiệt tình.',
        applyPromptEn: 'Congratulate Henry enthusiastically on his new job.',
        applyTarget: 'Congratulations! You deserve it!',
        examples: [
          { en: 'Congratulations! You deserve it!', vi: 'Chúc mừng nhé! Bạn xứng đáng mà!' },
          { en: "Congrats! I'm so happy for you!", vi: 'Chúc mừng nha! Mình mừng cho bạn quá!' }
        ]
      },
      {
        pattern: 'Good luck! You can do it!',
        sentence: 'Good luck! You can do it!',
        translation: 'Chúc may mắn nhé! Bạn làm được mà!',
        purposeVi: 'Động viên, tiếp thêm sự tự tin cho người sắp thi hoặc sắp đi làm ngày đầu.',
        purposeEn: 'Wish someone luck and boost their confidence before a challenge.',
        example: 'Happy birthday and good luck with your first week!',
        situation: 'Bạn của bạn sắp bước vào ngày đầu nhận việc hoặc buổi phỏng vấn quan trọng.',
        situationEn: 'Your friend is nervous about an upcoming interview or first day.',
        whenToUse: 'Trước các cột mốc thử thách như thi cử, phỏng vấn, ngày đầu đi làm.',
        whenToUseEn: 'Right before exams, interviews, or big presentations.',
        explanation: 'Kết hợp "Good luck!" với "You can do it!" giúp người nghe cảm thấy cực kỳ được tiếp sức. Chúc sinh nhật chỉ cần ngắn gọn "Happy birthday!".',
        explanationEn: 'Pair "Good luck!" with "You can do it!", and keep birthday wishes simple: "Happy birthday!".',
        structure: 'Good luck! You can do it! | Happy birthday!',
        changeablePart: 'Thêm "Happy birthday!" nếu hôm đó là sinh nhật bạn ấy.',
        changeablePartEn: 'Use "Happy birthday!" directly for birthday greetings.',
        alternativeWords: ['Good luck!', 'You can do it!', 'Happy birthday!'],
        applyPrompt: 'Hãy chúc Henry may mắn và động viên "Bạn làm được mà!".',
        applyPromptEn: 'Wish Henry good luck and encourage him.',
        applyTarget: 'Good luck! You can do it!',
        examples: [
          { en: 'Good luck! You can do it!', vi: 'Chúc may mắn! Bạn làm được mà!' },
          { en: 'Happy birthday, Henry!', vi: 'Chúc mừng sinh nhật Henry nha!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I wish you a happy birthday! / Very good!',
        natural: 'Happy birthday! / Congratulations! You deserve it!',
        noteVi: 'Nhớ có chữ "s" ở cuối từ "Congratulations!" (hoặc nói gọn "Congrats!"), và chúc sinh nhật chỉ cần nói ngắn gọn "Happy birthday!".',
        noteEn: 'Keep the final "-s" in "Congratulations!" and keep birthday wishes simple: "Happy birthday!".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Hôm nay vừa là sinh nhật, vừa sắp bước vào buổi phỏng vấn/ngày đầu tiên',
        titleEn: 'First day jitters + birthday mention',
        aiOpeningLine: 'Thanks so much! Actually, I start next Monday—right after my birthday tomorrow—and I am a little nervous about my first presentation!',
        expectedKeywords: ['happy', 'birthday', 'good', 'luck', 'can', 'do']
      }
    ],
    fallbackReplies: [
      'Thank you so much! That really means a lot—it took three rounds of interviews!',
      "Honestly, I'm a little nervous because my first big project starts next Monday, and tomorrow is also my birthday!",
      'Haha thanks! Hearing that really boosts my confidence!',
      "I'll definitely treat you to coffee once I get my first paycheck!"
    ],
    isCustom: false,
    isActive: true
  },

  // 16. TALKING ABOUT YOUR JOB (Docx #18)
  {
    title: 'Talking About Your Job',
    titleVi: 'Hỏi & chia sẻ về công việc, nơi làm việc',
    slug: 'talking-about-your-job',
    category: 'Work',
    cefrLevel: 'A2',
    icon: '🧑‍💻',
    imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'At a networking coffee chat, someone asks "What do you do?". Answer naturally with "I\'m a/an...", mention where you work ("I work at..."), and ask back "Do you like your job?".',
    contextDescriptionVi:
      'Trong buổi gặp gỡ làm quen, đối phương hỏi bạn "What do you do?". Hãy trả lời chuẩn chỉnh về nghề nghiệp (phân biệt a/an), nơi làm việc và hỏi thăm lại công việc của họ.',
    aiRole: 'Friendly Contact (Daniel)',
    userRole: 'Acquaintance',
    objectives: [
      'Ask naturally about someone\'s career using "What do you do?" (Hỏi nghề nghiệp bằng "What do you do?")',
      'State your job and workplace accurately ("I\'m a/an...", "I work at...") (Nói rõ nghề nghiệp và nơi làm việc)',
      'Continue the conversation naturally with "Do you like your job?" and "How about you?" (Hỏi tiếp xem đối phương có thích công việc không)'
    ],
    openingMessage: "Nice talking to you! So, what do you do?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'teacher',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈtiːtʃər/',
        meaning: 'Giáo viên',
        exampleSentence: "I'm a teacher at a high school.",
        exampleTranslation: 'Mình là giáo viên tại một trường cấp ba.'
      },
      {
        wordOrPhrase: 'engineer',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˌendʒɪˈnɪr/',
        meaning: 'Kỹ sư (dùng mạo từ "an" vì bắt đầu bằng nguyên âm)',
        exampleSentence: "I'm an engineer at a tech company.",
        exampleTranslation: 'Mình là kỹ sư tại một công ty công nghệ.'
      },
      {
        wordOrPhrase: 'accountant',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/əˈkaʊntənt/',
        meaning: 'Kế toán viên (dùng "an accountant")',
        exampleSentence: "I'm an accountant. I work at a bank.",
        exampleTranslation: 'Mình là kế toán viên, làm việc tại ngân hàng.'
      },
      {
        wordOrPhrase: 'work at',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/wɜːrk æt/',
        meaning: 'Làm việc tại (công ty, bệnh viện, trường học...)',
        exampleSentence: 'I work at a hospital downtown.',
        exampleTranslation: 'Mình làm việc tại một bệnh viện ở trung tâm.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'm a/an [job]. I work at [workplace].",
        sentence: "I'm an engineer. I work at a tech company.",
        translation: 'Mình là kỹ sư. Mình làm việc tại một công ty công nghệ.',
        purposeVi: 'Nói nghề nghiệp và nơi làm việc rõ ràng, chuẩn ngữ pháp.',
        purposeEn: 'State your occupation and workplace cleanly.',
        example: "I'm a doctor. I work at a hospital.",
        situation: 'Daniel vừa hỏi bạn "What do you do?".',
        situationEn: 'Daniel just asked what you do for a living.',
        whenToUse: 'Khi giới thiệu công việc của mình.',
        whenToUseEn: 'When telling someone about your profession.',
        explanation: 'Nghề bắt đầu bằng phụ âm dùng "a" (a teacher), còn bắt đầu bằng nguyên âm u, e, o, a, i dùng "an" (an engineer, an accountant). Nơi làm việc nói "I work at..." (không dùng "I\'m work at").',
        explanationEn: 'Use "a" before consonant sounds and "an" before vowels, and say "I work at..." (never "I\'m work at...").',
        structure: "I'm [a / an] + [Nghề nghiệp]. I work at + [Nơi làm việc].",
        changeablePart: 'Thay nghề và nơi làm việc đúng với bạn (hoặc nói "I\'m a student").',
        changeablePartEn: 'Swap job title and workplace with your own.',
        alternativeWords: ['a teacher', 'an engineer', 'an accountant', 'a hospital'],
        applyPrompt: 'Hãy giới thiệu bạn là kỹ sư hoặc giáo viên và làm việc tại bệnh viện hoặc trường học.',
        applyPromptEn: 'Say your job title and where you work.',
        applyTarget: "I'm an engineer. I work at a tech company.",
        examples: [
          { en: "I'm a teacher. I work at a school.", vi: 'Mình là giáo viên, làm ở trường học.' },
          { en: "I'm an accountant. I work at a hospital.", vi: 'Mình là kế toán, làm việc tại bệnh viện.' }
        ]
      },
      {
        pattern: 'How about you? Do you like your job?',
        sentence: 'How about you? What do you do? Do you like your job?',
        translation: 'Còn bạn thì sao? Bạn làm nghề gì và có thích công việc đó không?',
        purposeVi: 'Hỏi lại nghề nghiệp và mở rộng sang cảm nhận về công việc.',
        purposeEn: 'Ask back about someone\'s job and whether they enjoy it.',
        example: 'Do you like your job? — Yes, I love it!',
        situation: 'Sau khi chia sẻ nghề nghiệp của bạn, bạn muốn hỏi lại Daniel.',
        situationEn: 'After sharing your job, you pass the question back to Daniel.',
        whenToUse: 'Để duy trì câu chuyện công việc một cách tự nhiên.',
        whenToUseEn: 'To keep a work small talk conversation going.',
        explanation: 'Hỏi "What do you do?" thay vì "What is your job?" nghe tự nhiên hơn hẳn, và hỏi thêm "Do you like your job?" giúp cuộc nói chuyện có chiều sâu.',
        explanationEn: '"What do you do?" and "Do you like your job?" open up engaging small talk.',
        structure: 'What do you do? | Do you like your job?',
        changeablePart: 'Có thể hỏi một hoặc cả hai câu lần lượt.',
        changeablePartEn: 'Ask one question per turn naturally.',
        alternativeWords: ['What do you do?', 'Do you like your job?', 'How about you?'],
        applyPrompt: 'Hãy hỏi xem Daniel có thích công việc của anh ấy không.',
        applyPromptEn: 'Ask Daniel if he likes his job.',
        applyTarget: 'Do you like your job?',
        examples: [
          { en: 'Do you like your job?', vi: 'Bạn có thích công việc của mình không?' },
          { en: 'How about you? What do you do?', vi: 'Còn bạn thì sao? Bạn làm nghề gì?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'What is your job? — I am work at a hospital.',
        natural: 'What do you do? — I work at a hospital.',
        noteVi: 'Hai lỗi phổ biến cần tránh: hỏi bằng "What do you do?" (nghe như trò chuyện thay vì điền tờ khai) và bỏ "am" trước "work" ("I work at...", không phải "I\'m work at...").',
        noteEn: 'Ask "What do you do?" instead of "What is your job?", and say "I work at..." (without "am").'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Đối phương hỏi thêm điều bạn thích nhất ở công việc',
        titleEn: 'Follow-up about what you enjoy in your role',
        aiOpeningLine: "Oh, that sounds really interesting! Do you like your job, and what is the best part about it?",
        expectedKeywords: ['yes', 'like', 'love', 'team', 'people', 'learning', 'fun']
      }
    ],
    fallbackReplies: [
      "Oh, nice! How long have you been working there?",
      "As for me, I'm an architect and I work at a small studio downtown.",
      'I really do like my job! My teammates are awesome. How about you—do you enjoy what you do?',
      "It was great learning about your work! Let's stay connected."
    ],
    isCustom: false,
    isActive: true
  },

  // 17. BROTHERS & SISTERS / FAMILY (Docx #19)
  {
    title: 'Talking About Family & Siblings',
    titleVi: 'Trò chuyện về gia đình & anh chị em ruột',
    slug: 'talking-about-family',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '👨‍👩‍👧‍👦',
    imageUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are chatting warmly about families with a friend. Answer "Do you have any brothers or sisters?", distinguish "older" vs "younger" or say "I\'m an only child", and ask back naturally.',
    contextDescriptionVi:
      'Bạn đang trò chuyện thân mật về gia đình với một người bạn. Hãy trả lời câu hỏi về anh chị em bằng cấu trúc tự nhiên ("older brother", "younger sister", hoặc "I\'m an only child") và hỏi lại bạn mình.',
    aiRole: 'Friendly Friend (Rachel)',
    userRole: 'Friend',
    objectives: [
      'Ask naturally using "Do you have any brothers or sisters?" instead of textbook census questions (Hỏi thăm về anh chị em tự nhiên)',
      'Specify older vs younger siblings or state "I\'m an only child" (Phân biệt anh/chị lớn hơn và em nhỏ hơn, hoặc con một)',
      'Keep the exchange going by asking "How about you?" (Hỏi thăm lại gia đình của bạn mình)'
    ],
    openingMessage: 'Wait, look at this family photo! Do you have any brothers or sisters?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'siblings',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/ˈsɪblɪŋz/',
        meaning: 'Anh chị em ruột nói chung',
        exampleSentence: 'Do you have any siblings?',
        exampleTranslation: 'Bạn có anh chị em ruột nào không?'
      },
      {
        wordOrPhrase: 'older brother',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈoʊldər ˈbrʌðər/',
        meaning: 'Anh trai (lớn tuổi hơn mình)',
        exampleSentence: 'I have one older brother.',
        exampleTranslation: 'Mình có một người anh trai.'
      },
      {
        wordOrPhrase: 'younger sister',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈjʌŋɡər ˈsɪstər/',
        meaning: 'Em gái (nhỏ tuổi hơn mình)',
        exampleSentence: 'I have two younger sisters.',
        exampleTranslation: 'Mình có hai cô em gái.'
      },
      {
        wordOrPhrase: 'only child',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈoʊnli tʃaɪld/',
        meaning: 'Con một',
        exampleSentence: "I'm an only child.",
        exampleTranslation: 'Mình là con một trong nhà.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'I have + [number] + [older/younger] [brother/sister].',
        sentence: 'I have an older brother and a younger sister.',
        translation: 'Mình có một anh trai và một em gái.',
        purposeVi: 'Giới thiệu số lượng anh chị em và phân biệt rõ vai vế lớn/nhỏ.',
        purposeEn: 'Talk about your siblings and whether they are older or younger.',
        example: 'I have one older brother.',
        situation: 'Rachel vừa hỏi bạn có anh chị em ruột không.',
        situationEn: 'Rachel asks if you have any brothers or sisters.',
        whenToUse: 'Khi kể về các thành viên anh chị em trong gia đình.',
        whenToUseEn: 'When talking about family members.',
        explanation: 'Tiếng Anh không có từ riêng cho "anh" hay "em", nên cần ghép thêm "older" (lớn hơn) hoặc "younger" (nhỏ hơn) trước brother/sister.',
        explanationEn: 'Add "older" or "younger" before brother/sister to show birth order.',
        structure: 'I have [one / an / two] [older / younger] [brother / sister(s)].',
        changeablePart: 'Thay số lượng và "older/younger" theo gia đình thật của bạn.',
        changeablePartEn: 'Adjust numbers and older/younger to match your family.',
        alternativeWords: ['older brother', 'younger sister', 'two sisters'],
        applyPrompt: 'Hãy kể về anh/chị/em của bạn (dùng older hoặc younger).',
        applyPromptEn: 'Tell Rachel about your brothers or sisters using older/younger.',
        applyTarget: 'I have an older brother.',
        examples: [
          { en: 'I have an older brother.', vi: 'Mình có một anh trai.' },
          { en: 'I have two younger sisters.', vi: 'Mình có hai em gái.' }
        ]
      },
      {
        pattern: "I'm an only child. How about you?",
        sentence: "I'm an only child. Do you have any brothers or sisters?",
        translation: 'Mình là con một. Còn bạn có anh chị em nào không?',
        purposeVi: 'Nói mình là con một hoặc hỏi thăm lại anh chị em của bạn mình.',
        purposeEn: 'Say you have no siblings and ask the other person.',
        example: "I'm an only child. How about you?",
        situation: 'Nếu bạn là con một, hoặc sau khi kể xong bạn muốn hỏi thăm gia đình Rachel.',
        situationEn: 'You have no siblings or want to ask Rachel about her family.',
        whenToUse: 'Khi không có anh chị em hoặc khi chuyển lượt hỏi lại.',
        whenToUseEn: 'When saying you are an only child or asking back.',
        explanation: 'Người bản xứ ít hỏi "How many people are there in your family?" mà thường hỏi "Do you have any brothers or sisters?". Nếu không có ai thì đáp "I\'m an only child".',
        explanationEn: '"Do you have any brothers or sisters?" sounds much warmer than "How many people are in your family?".',
        structure: "I'm an only child. | Do you have any brothers or sisters?",
        changeablePart: 'Kết câu bằng "How about you?" để tiếp tục trò chuyện.',
        changeablePartEn: 'Finish with "How about you?".',
        alternativeWords: ['only child', 'brothers or sisters', 'How about you?'],
        applyPrompt: 'Hãy nói bạn là con một và hỏi lại Rachel có anh chị em không.',
        applyPromptEn: 'Say you are an only child and ask Rachel back.',
        applyTarget: "I'm an only child. How about you?",
        examples: [
          { en: "I'm an only child. How about you?", vi: 'Mình là con một. Còn bạn thì sao?' },
          { en: 'Do you have any brothers or sisters?', vi: 'Bạn có anh chị em nào không?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'How many people are there in your family? There are four people...',
        natural: 'Do you have any brothers or sisters? — I have one older brother.',
        noteVi: 'Ngoài đời người bản xứ thường hỏi thẳng "Do you have any brothers or sisters?" (hoặc "...any siblings?") thay vì hỏi số nhân khẩu như điều tra dân số.',
        noteEn: 'Ask "Do you have any brothers or sisters?" rather than "How many people are in your family?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Hỏi thêm xem anh/chị/em đang làm gì hoặc ở đâu',
        titleEn: 'Follow-up about family life',
        aiOpeningLine: 'Oh sweet! Are you guys close, and do your family members live nearby or in another city?',
        expectedKeywords: ['close', 'live', 'city', 'yes', 'we', 'student', 'work']
      }
    ],
    fallbackReplies: [
      'Oh nice! I have one younger brother—he is still in university right now.',
      'Haha, growing up together is always full of fun memories! Are you close with your family?',
      'That sounds lovely! My brother and I love cooking together whenever we visit home.',
      'Thanks for sharing! You have a wonderful family.'
    ],
    isCustom: false,
    isActive: true
  },

  // 18. ENDING CONVERSATION POLITELY (Docx #20)
  {
    title: 'Ending a Conversation Politely',
    titleVi: 'Xin phép rời đi & kết thúc trò chuyện thật khéo léo',
    slug: 'ending-conversation-politely',
    category: 'Daily Life',
    cefrLevel: 'A2',
    icon: '🕰️',
    imageUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are having a great chat with Henry, but your bus is arriving and you need to leave. Excuse yourself warmly with "Sorry, I have to go" or "I gotta go", say "It was nice talking to you!", and wish him well.',
    contextDescriptionVi:
      'Bạn đang nói chuyện rất vui với Henry nhưng sắp trễ chuyến xe buýt và phải về ngay. Hãy xin phép rời đi thật lịch sự mà không bị phũ ("Sorry, I have to go", "It was nice talking to you!", "Take care!").',
    aiRole: 'Chatty Friend (Henry)',
    userRole: 'Friend Leaving Soon',
    objectives: [
      'Give a polite heads-up before leaving ("Sorry, I have to go" / "I\'ve got to go") (Xin phép rời đi tự nhiên, không nói cộc "I go now")',
      'Mention your reason briefly (e.g., catching a bus) and wrap up warmly ("It was nice talking to you!") (Nói lý do ngắn và khen buổi trò chuyện vui vẻ)',
      'Say goodbye smoothly with "Let\'s keep in touch!", "See you later!", or "Take care!" (Chào tạm biệt giữ kết nối)'
    ],
    openingMessage: "And then my dog jumped straight into the pool! Haha—oh wait, you checked your watch. Everything okay?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'have to go',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/hæv tuː ɡoʊ/',
        meaning: 'Phải đi rồi (tự nhiên hơn "I must go now")',
        exampleSentence: 'Sorry, I have to go now to catch my bus.',
        exampleTranslation: 'Xin lỗi nhé, mình phải đi bây giờ để kịp chuyến xe buýt.'
      },
      {
        wordOrPhrase: 'gotta go',
        partOfSpeech: 'Cách nói rút gọn (Spoken informal)',
        phonetic: '/ˈɡɑːtə ɡoʊ/',
        meaning: 'Dạng nói nhanh của "got to go" (= phải đi đây)',
        exampleSentence: "Oh look at the time—I gotta go!",
        exampleTranslation: 'Ôi xem giờ kìa — mình phải đi rồi!'
      },
      {
        wordOrPhrase: 'nice talking to you',
        partOfSpeech: 'Câu kết giao tiếp (Expression)',
        phonetic: '/naɪs ˈtɔːkɪŋ tuː juː/',
        meaning: 'Nói chuyện với bạn vui lắm!',
        exampleSentence: 'It was nice talking to you! See you later!',
        exampleTranslation: 'Nói chuyện với bạn vui lắm! Hẹn gặp lại sau nhé!'
      },
      {
        wordOrPhrase: 'Take care',
        partOfSpeech: 'Lời chào tạm biệt (Farewell)',
        phonetic: '/teɪk ker/',
        meaning: 'Bảo trọng nhé / Giữ gìn sức khỏe nha!',
        exampleSentence: 'See you next week. Take care!',
        exampleTranslation: 'Hẹn gặp tuần sau nhé. Bảo trọng nha!'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Sorry, I have to go. / I have to catch the bus.',
        sentence: 'Sorry, I have to go! I need to catch my bus.',
        translation: 'Xin lỗi nha, mình phải đi rồi! Mình phải bắt chuyến xe buýt.',
        purposeVi: 'Báo sắp phải rời đi một cách lịch sự, có lý do nhẹ nhàng.',
        purposeEn: 'Excuse yourself politely from a conversation with a brief reason.',
        example: "Oh, I've got to go now—my class starts in ten minutes.",
        situation: 'Đang nói chuyện vui nhưng bạn sắp lỡ chuyến xe buýt nên cần đứng dậy.',
        situationEn: 'You check the time and realize your bus is coming soon.',
        whenToUse: 'Khi muốn xin phép dừng cuộc trò chuyện.',
        whenToUseEn: 'When you need to wrap up a conversation.',
        explanation: 'Tránh nói "I go now!" (nghe hơi phũ) hoặc "I must go now" (hơi quá nghiêm trọng). Nói "Sorry, I have to go" hoặc "I\'ve got to go" (nói nhanh là "I gotta go").',
        explanationEn: 'Avoid abrupt "I go now" or stiff "I must go"; use "Sorry, I have to go" or "I gotta go".',
        structure: 'Sorry, [I have to go / I gotta go]. (+ [Lý do ngắn]).',
        changeablePart: 'Thay lý do bằng catch my bus, meet a friend, get back to work...',
        changeablePartEn: 'Swap reason with catch my bus, head to class...',
        alternativeWords: ['I have to go', "I've got to go", 'catch the bus'],
        applyPrompt: 'Hãy xin lỗi Henry vì bạn phải đi ngay để kịp bắt xe buýt.',
        applyPromptEn: 'Tell Henry you have to go to catch your bus.',
        applyTarget: 'Sorry, I have to go! I need to catch the bus.',
        examples: [
          { en: 'Sorry, I have to go! I need to catch the bus.', vi: 'Xin lỗi nha, mình phải đi rồi! Phải bắt xe buýt.' },
          { en: "Sorry, I gotta go! Catch you later.", vi: 'Xin lỗi mình phải chạy đây! Gặp sau nha.' }
        ]
      },
      {
        pattern: 'It was nice talking to you! See you later! / Take care!',
        sentence: 'It was nice talking to you! See you later, take care!',
        translation: 'Nói chuyện với bạn vui lắm! Hẹn gặp lại sau nhé, bảo trọng nha!',
        purposeVi: 'Khép lại cuộc trò chuyện bằng lời khen ấm áp và lời chào thân thiện.',
        purposeEn: 'Close a conversation warmly before parting ways.',
        example: "It was nice talking to you! Let's keep in touch!",
        situation: 'Ngay sau khi bạn báo phải về và trước khi vẫy tay chào.',
        situationEn: 'Right before walking away after excusing yourself.',
        whenToUse: 'Ở lượt chào tạm biệt cuối cùng.',
        whenToUseEn: 'As your final goodbye line.',
        explanation: 'Khi đối phương nói "It was nice talking to you!", đáp gọn là "You too!", rồi chốt bằng "See you later!", "Take care!", hoặc "Let\'s keep in touch!".',
        explanationEn: 'If they say "It was nice talking to you!" first, reply "You too!" plus "Take care!".',
        structure: 'It was nice talking to you! [Let\'s keep in touch / See you later / Take care]!',
        changeablePart: 'Kết hợp 1-2 cụm chào tùy tình huống.',
        changeablePartEn: 'Mix and match farewell phrases naturally.',
        alternativeWords: ['nice talking to you', 'You too!', 'See you later!', 'Take care!'],
        applyPrompt: 'Hãy khen buổi nói chuyện rất vui và chào Henry giữ gìn sức khỏe.',
        applyPromptEn: 'Tell Henry it was nice talking and wish him well.',
        applyTarget: 'It was nice talking to you! Take care!',
        examples: [
          { en: 'It was nice talking to you! Take care!', vi: 'Nói chuyện với bạn vui lắm! Bảo trọng nhé!' },
          { en: "You too! Let's keep in touch!", vi: 'Mình cũng vậy! Giữ liên lạc nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I go now! / I must go now. Goodbye.',
        natural: 'Sorry, I have to go! It was nice talking to you!',
        noteVi: 'Nói "I go now!" nghe rất phũ, còn "I must go now" lại quá căng thẳng. Nói "Sorry, I have to go" (hoặc "I gotta go") + "It was nice talking to you!" vừa khéo vừa tự nhiên.',
        noteEn: 'Soften departures with "Sorry, I have to go" / "I gotta go" and "It was nice talking to you!".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bạn kia muốn hẹn nói tiếp vào lần sau trước khi bạn chạy ra trạm xe',
        titleEn: 'Quick parting exchange',
        aiOpeningLine: "Oh no, don't miss your bus! Here, it was really nice talking to you! Let's keep in touch, okay?",
        expectedKeywords: ['too', 'nice', 'touch', 'later', 'care', 'bye']
      }
    ],
    fallbackReplies: [
      'Oh got it! Totally fine—how often does your bus come?',
      "Better hurry so you don't miss it! It was nice talking to you!",
      'You too! Take care and have a safe ride home!',
      'See you later! Text me when you get home safely!'
    ],
    isCustom: false,
    isActive: true
  },

  // 19. MAKING A PHONE CALL (Docx #21)
  {
    title: 'Making a Phone Call in English',
    titleVi: 'Nghe & gọi điện thoại tiếng Anh tự nhiên',
    slug: 'making-a-phone-call',
    category: 'Work',
    cefrLevel: 'A2',
    icon: '📞',
    imageUrl: 'https://images.unsplash.com/photo-1523966211575-eb4a01e7dd51?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'Practice real-life English phone calls: answer politely, introduce yourself with "Hi, this is...", ask "Who\'s calling, please?" instead of "Who are you?", ask to speak to Henry, handle bad signal ("you\'re breaking up"), or say you\'ll call back later.',
    contextDescriptionVi:
      'Thực hành giao tiếp qua điện thoại bằng tiếng Anh: xưng tên chuẩn ("This is..."), hỏi ai đang gọi khéo léo ("Who\'s calling, please?"), xin chờ máy, báo sóng yếu bị ngắt quãng và hẹn gọi lại khi đang bận lái xe.',
    aiRole: 'Office Contact (Henry)',
    userRole: 'Caller / Receiver',
    objectives: [
      'Identify yourself and ask callers politely using "This is..." and "Who\'s calling, please?" (Xưng danh bằng "This is..." và hỏi người gọi lịch sự)',
      'Ask to connect or put someone briefly on hold ("Can I speak to...?", "Hold on a second") (Xin gặp ai đó hoặc bảo đợi một lát)',
      'Handle poor reception or busy moments ("Sorry, you\'re breaking up", "Can I call you back later?") (Xử lý sóng yếu hoặc hẹn gọi lại sau)'
    ],
    openingMessage: "Hello? This is Henry speaking. Who's calling, please?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'This is',
        partOfSpeech: 'Cụm xưng tên điện thoại (Expression)',
        phonetic: '/ðɪs ɪz/',
        meaning: 'Đây là... (trên điện thoại dùng "This is Lan" thay cho "I am Lan")',
        exampleSentence: 'Hi Henry, this is Lan from the office.',
        exampleTranslation: 'Chào Henry, mình là Lan ở văn phòng đây.'
      },
      {
        wordOrPhrase: "Who's calling",
        partOfSpeech: 'Câu hỏi điện thoại (Question)',
        phonetic: '/huːz ˈkɔːlɪŋ/',
        meaning: 'Xin hỏi ai đang gọi vậy ạ? (thay cho "Who are you?")',
        exampleSentence: "Hello? Who's calling, please?",
        exampleTranslation: 'A lô? Xin hỏi ai đang ở đầu dây bên kia ạ?'
      },
      {
        wordOrPhrase: 'Hold on',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/hoʊld ɑːn/',
        meaning: 'Chờ máy một chút',
        exampleSentence: 'Hold on a second, let me check my notes.',
        exampleTranslation: 'Chờ mình một giây nhé, để mình xem lại ghi chú.'
      },
      {
        wordOrPhrase: 'breaking up',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/ˈbreɪkɪŋ ʌp/',
        meaning: 'Tiếng bị rè, đứt quãng do sóng yếu',
        exampleSentence: "Sorry, you're breaking up. Can you hear me?",
        exampleTranslation: 'Xin lỗi, tiếng bạn đang bị ngắt quãng. Bạn nghe rõ mình nói không?'
      },
      {
        wordOrPhrase: 'call you back',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/kɔːl juː bæk/',
        meaning: 'Gọi lại cho bạn',
        exampleSentence: "I'm driving right now—can I call you back later?",
        exampleTranslation: 'Mình đang lái xe — mình gọi lại cho bạn sau nhé?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Hi, this is [Name]. Can I speak to [Person], please?',
        sentence: 'Hi, this is Lan. Can I speak to the manager, please?',
        translation: 'Chào bạn, mình là Lan đây. Cho mình nói chuyện với quản lý được không ạ?',
        purposeVi: 'Tự xưng danh khi gọi đi và xin chuyển máy gặp người cần tìm.',
        purposeEn: 'Introduce yourself on the phone and ask for the person you need.',
        example: 'Hi Henry, this is Minh calling about tomorrow.',
        situation: 'Bạn gọi điện tới văn phòng và đầu dây bên kia vừa nhấc máy.',
        situationEn: 'Someone picks up your call and greets you.',
        whenToUse: 'Khi mở đầu cuộc gọi điện thoại.',
        whenToUseEn: 'At the start of a phone conversation.',
        explanation: 'Trên điện thoại, người bản xứ nói "This is [Tên]" thay cho "I am [Tên]". Khi hỏi lại đầu dây bên kia, nói "Who\'s calling, please?" (tránh hỏi "Who are you?" nghe như tra hỏi).',
        explanationEn: 'On the phone say "This is [Name]" instead of "I am [Name]", and ask "Who\'s calling, please?".',
        structure: "Hi, this is [Tên]. | Can I speak to [Tên người], please? | Who's calling, please?",
        changeablePart: 'Thay tên của bạn và người bạn muốn nói chuyện.',
        changeablePartEn: 'Substitute your name and the recipient\'s name.',
        alternativeWords: ['This is', "Who's calling, please?", 'Can I speak to'],
        applyPrompt: 'Hãy xưng tên của bạn bằng "This is..." trên điện thoại với Henry.',
        applyPromptEn: 'Identify yourself using "Hi, this is..." on the phone.',
        applyTarget: 'Hi Henry, this is Lan!',
        examples: [
          { en: 'Hi Henry, this is Lan!', vi: 'Chào Henry, mình là Lan đây!' },
          { en: 'Can I speak to Henry, please?', vi: 'Cho mình nói chuyện với Henry được không ạ?' }
        ]
      },
      {
        pattern: "Hold on a second. / Sorry, you're breaking up.",
        sentence: "Sorry, you're breaking up. Can you hear me?",
        translation: 'Xin lỗi, sóng yếu tiếng bị ngắt quãng quá. Bạn có nghe mình nói không?',
        purposeVi: 'Báo sóng yếu, kiểm tra tín hiệu âm thanh hoặc nhờ đợi một chút.',
        purposeEn: 'Ask the caller to hold or report bad reception.',
        example: 'Hold on a second! Let me step outside.',
        situation: 'Cuộc gọi bị chập chờn hoặc bạn cần vài giây tìm thông tin.',
        situationEn: 'The audio cuts in and out, or you need a second to check something.',
        whenToUse: 'Khi đường truyền yếu hoặc cần người gọi đợi vài giây.',
        whenToUseEn: 'During weak signal or brief pauses on the line.',
        explanation: 'Dùng "Hold on a second" khi nhờ đợi, "Sorry, you\'re breaking up" khi tiếng bên kia bị đứt, và "Can you hear me?" để kiểm tra xem họ có nghe rõ mình không.',
        explanationEn: '"Breaking up" describes choppy phone audio; follow with "Can you hear me?" to check connection.',
        structure: "Hold on a second. | Sorry, you're breaking up. Can you hear me?",
        changeablePart: 'Chọn câu tương ứng với tình trạng cuộc gọi.',
        changeablePartEn: 'Use whichever fits the audio situation.',
        alternativeWords: ['Hold on a second', 'breaking up', 'Can you hear me?'],
        applyPrompt: 'Sóng điện thoại bị rè, hãy báo cho Henry biết và hỏi xem anh ấy có nghe rõ không.',
        applyPromptEn: 'Tell Henry he is breaking up and check if he can hear you.',
        applyTarget: "Sorry, you're breaking up. Can you hear me?",
        examples: [
          { en: "Sorry, you're breaking up. Can you hear me?", vi: 'Xin lỗi, tiếng bị ngắt quãng. Bạn nghe thấy mình không?' },
          { en: 'Hold on a second, please.', vi: 'Chờ máy một chút nhé.' }
        ]
      },
      {
        pattern: 'Can I call you back later?',
        sentence: "I'm driving right now—can I call you back later?",
        translation: 'Bây giờ mình đang lái xe — lát nữa mình gọi lại cho bạn nhé?',
        purposeVi: 'Xin phép kết thúc sớm cuộc gọi vì đang bận và hẹn gọi lại sau.',
        purposeEn: 'Politely ask to call someone back when you are busy.',
        example: "Hold on—I'm in a meeting. Can I call you back in ten minutes?",
        situation: 'Henry gọi đúng lúc bạn đang lái xe hoặc bận việc không nghe lâu được.',
        situationEn: 'Henry calls while you are driving.',
        whenToUse: 'Khi không tiện nói chuyện điện thoại ngay lúc đó.',
        whenToUseEn: 'When you cannot talk right now and need to hang up safely.',
        explanation: 'Báo ngắn tình trạng ("I\'m driving right now") và hỏi lịch sự "Can I call you back later?".',
        explanationEn: 'Explain briefly why you are busy and ask "Can I call you back later?".',
        structure: "Hold on / Sorry, I'm busy. Can I call you back later?",
        changeablePart: 'Có thể hẹn thời gian cụ thể như "in 15 minutes" hoặc "later".',
        changeablePartEn: 'Swap "later" with "in 10 minutes" or "tonight".',
        alternativeWords: ['call you back later', 'driving', 'Hold on'],
        applyPrompt: 'Bạn đang lái xe nên không tiện nghe máy. Hãy hẹn gọi lại cho Henry sau.',
        applyPromptEn: 'Tell Henry you are driving and ask to call him back later.',
        applyTarget: "I'm driving right now. Can I call you back later?",
        examples: [
          { en: "I'm driving right now. Can I call you back later?", vi: 'Mình đang lái xe. Mình gọi lại sau nhé?' },
          { en: 'Sure! Can I call you back in ten minutes?', vi: 'Ừ nhé! Mười phút nữa mình gọi lại nhé?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Who are you? — I am Lan.',
        natural: "Who's calling, please? — Hi, this is Lan.",
        noteVi: 'Trên điện thoại không hỏi "Who are you?" và không nói "I am..."; hãy dùng "Who\'s calling, please?" và "This is + tên".',
        noteEn: 'Phone etiquette uses "This is [Name]" and "Who\'s calling, please?" instead of "Who are you?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Đường dây mất sóng lúc bạn đang lái xe',
        titleEn: 'Weak reception while driving',
        aiOpeningLine: 'Oh great to hear from you! Wait—hello? I think the tunnel is making the signal drop—can you hear me? Are you free to talk now or driving?',
        expectedKeywords: ['hear', 'breaking', 'up', 'driving', 'call', 'back', 'later']
      }
    ],
    fallbackReplies: [
      "Oh hey! So glad I caught you! Hold on a second, let me turn down the music here...",
      "Wait—sorry, you're breaking up a little bit! Can you hear me okay now?",
      'Oh, no worries if you are driving! Stay safe on the road—can you call me back in about twenty minutes?',
      "Sounds great! Talk soon—I'll wait for your call!"
    ],
    isCustom: false,
    isActive: true
  },

  // 20. BUYING MEDICINE AT THE PHARMACY (Docx #30)
  {
    title: 'Buying Medicine at the Pharmacy',
    titleVi: 'Mua thuốc & hỏi liều dùng tại hiệu thuốc',
    slug: 'buying-medicine-at-pharmacy',
    category: 'Health',
    cefrLevel: 'A2',
    icon: '💊',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You have a cold, headache, or sore throat while traveling and walk into a pharmacy. Describe your symptom clearly ("I have a..."), ask for over-the-counter medicine, check dosage frequency, and ask if it causes drowsiness.',
    contextDescriptionVi:
      'Bạn bị cảm, đau đầu hoặc đau họng và ghé vào hiệu thuốc. Hãy mô tả ngắn gọn triệu chứng ("I have a headache / sore throat..."), hỏi mua thuốc, hỏi số lần uống trong ngày và thuốc có gây buồn ngủ không.',
    aiRole: 'Pharmacist',
    userRole: 'Customer / Patient',
    objectives: [
      'State common symptoms clearly using "I have a + [symptom]" (Mô tả triệu chứng như headache, cold, fever, sore throat)',
      'Ask the pharmacist for medicine ("Do you have something for...?") (Hỏi mua thuốc phù hợp triệu chứng)',
      'Confirm dosage instructions and drowsiness side effects ("How many times a day?", "Does it make me sleepy?") (Hỏi cách uống và tác dụng phụ buồn ngủ)'
    ],
    openingMessage: 'Hello! Welcome to City Pharmacy. How can I help you feel better today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'headache',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈhedeɪk/',
        meaning: 'Đau đầu (tương tự: toothache = đau răng, stomachache = đau bụng)',
        exampleSentence: 'I have a terrible headache and a cold.',
        exampleTranslation: 'Tôi bị đau đầu dữ dội và cảm lạnh.'
      },
      {
        wordOrPhrase: 'sore throat',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/sɔːr θroʊt/',
        meaning: 'Đau rát cổ họng',
        exampleSentence: 'I have a sore throat. Do you have something for it?',
        exampleTranslation: 'Tôi bị đau họng. Có thuốc gì trị đau họng không ạ?'
      },
      {
        wordOrPhrase: 'fever',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈfiːvər/',
        meaning: 'Cơn sốt',
        exampleSentence: 'I also have a slight fever since last night.',
        exampleTranslation: 'Tôi cũng hơi sốt nhẹ từ tối qua.'
      },
      {
        wordOrPhrase: 'tablets',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/ˈtæbləts/',
        meaning: 'Viên thuốc',
        exampleSentence: 'Take two tablets after meals.',
        exampleTranslation: 'Uống hai viên sau bữa ăn.'
      },
      {
        wordOrPhrase: 'sleepy',
        partOfSpeech: 'Tính từ (Adjective)',
        phonetic: '/ˈsliːpi/',
        meaning: 'Buồn ngủ',
        exampleSentence: 'Does this medicine make me sleepy?',
        exampleTranslation: 'Thuốc này có làm tôi buồn ngủ không?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'I have a [symptom]. Do you have something for [a cold / sore throat]?',
        sentence: 'I have a sore throat. Do you have something for a cold?',
        translation: 'Tôi bị đau họng. Hiệu thuốc có thuốc gì trị cảm không ạ?',
        purposeVi: 'Kể triệu chứng và hỏi mua loại thuốc phù hợp tại quầy dược sĩ.',
        purposeEn: 'Describe your symptom and ask the pharmacist for an appropriate medicine.',
        example: 'I have a headache. Do you have something for it?',
        situation: 'Bạn bước vào hiệu thuốc và dược sĩ hỏi bạn bị sao.',
        situationEn: 'The pharmacist asks how they can help you.',
        whenToUse: 'Khi trình bày triệu chứng để mua thuốc không kê đơn.',
        whenToUseEn: 'When explaining minor symptoms at a pharmacy.',
        explanation: 'Nhớ mẹo "ache = đau": ghép head+ache (đau đầu), tooth+ache (đau răng), stomach+ache (đau bụng). Nối với "Do you have something for...?" để hỏi thuốc.',
        explanationEn: '"-ache" means pain (headache, toothache, stomachache). Pair with "Do you have something for...?".',
        structure: 'I have a [headache / cold / fever / sore throat]. Do you have something for [triệu chứng]?',
        changeablePart: 'Thay triệu chứng đúng với tình trạng của bạn.',
        changeablePartEn: 'Swap symptom: headache, cold, fever, sore throat...',
        alternativeWords: ['headache', 'sore throat', 'cold', 'fever'],
        applyPrompt: 'Bạn đang bị đau họng và muốn hỏi dược sĩ có thuốc gì giúp dịu cổ họng không.',
        applyPromptEn: 'Tell the pharmacist you have a sore throat and ask for medicine.',
        applyTarget: 'I have a sore throat. Do you have something for it?',
        examples: [
          { en: 'I have a sore throat. Do you have something for it?', vi: 'Tôi bị đau họng. Có thuốc gì trị đau họng không?' },
          { en: 'I have a headache and a cold.', vi: 'Tôi bị đau đầu và cảm lạnh.' }
        ]
      },
      {
        pattern: 'How many times a day? / Does it make me sleepy?',
        sentence: 'How many times a day should I take it? Does it make me sleepy?',
        translation: 'Một ngày uống mấy lần ạ? Thuốc có gây buồn ngủ không?',
        purposeVi: 'Hỏi kỹ liều dùng mỗi ngày và tác dụng phụ gây buồn ngủ trước khi trả tiền.',
        purposeEn: 'Check dosage frequency and whether the medicine causes drowsiness.',
        example: 'Two tablets after meals? Does it make me sleepy?',
        situation: 'Dược sĩ đã lấy hộp thuốc ra quầy cho bạn.',
        situationEn: 'The pharmacist hands you a box of tablets.',
        whenToUse: 'Ngay trước khi mua thuốc để đảm bảo uống an toàn (đặc biệt nếu bạn cần đi làm hoặc lái xe).',
        whenToUseEn: 'Before paying, especially if you need to stay alert during the day.',
        explanation: 'Dược sĩ thường dặn "Take two tablets after meals"; nhớ hỏi lại "How many times a day?" và "Does it make me sleepy?".',
        explanationEn: 'Always verify dosage ("How many times a day?") and side effects ("Does it make me sleepy?").',
        structure: 'How many times a day? | Does it make me sleepy?',
        changeablePart: 'Có thể hỏi thêm "Before or after meals?" (trước hay sau ăn).',
        changeablePartEn: 'Ask one or both safety questions.',
        alternativeWords: ['How many times a day?', 'sleepy', 'after meals'],
        applyPrompt: 'Hãy hỏi dược sĩ một ngày uống mấy lần và thuốc có gây buồn ngủ không.',
        applyPromptEn: 'Ask how many times a day to take it and if it makes you sleepy.',
        applyTarget: 'How many times a day? Does it make me sleepy?',
        examples: [
          { en: 'How many times a day? Does it make me sleepy?', vi: 'Một ngày uống mấy lần ạ? Có gây buồn ngủ không?' },
          { en: 'Take two tablets after meals? Got it!', vi: 'Uống hai viên sau bữa ăn ạ? Tôi nhớ rồi!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'My head hurts very much and I need medicine to sleep or not?',
        natural: 'I have a headache. Does it make me sleepy?',
        noteVi: 'Nhớ gốc từ "-ache" (headache, toothache, stomachache) để mô tả nhanh vị trí đau, và câu hỏi vàng "Does it make me sleepy?" khi mua thuốc cảm.',
        noteEn: 'Remember "-ache" compounds for pain and ask "Does it make me sleepy?" before taking cold medicine.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'choice_change',
        titleVi: 'Chọn giữa thuốc ban ngày (không buồn ngủ) và thuốc ban đêm',
        titleEn: 'Daytime non-drowsy vs nighttime option',
        aiOpeningLine: 'The regular cold box does make you a little sleepy. Would you prefer our daytime non-drowsy tablets instead, or do you want something for tonight?',
        expectedKeywords: ['daytime', 'non-drowsy', 'sleepy', 'night', 'please', 'how many']
      }
    ],
    fallbackReplies: [
      'I understand! We have great relief tablets and throat lozenges for that.',
      'Please take two tablets after meals, twice a day, with a full glass of water.',
      "This daytime formula won't make you sleepy at all, so it is safe while working or sightseeing.",
      'Here you go! Rest well and drink plenty of warm water—hope you feel better soon!'
    ],
    isCustom: false,
    isActive: true
  }
];
