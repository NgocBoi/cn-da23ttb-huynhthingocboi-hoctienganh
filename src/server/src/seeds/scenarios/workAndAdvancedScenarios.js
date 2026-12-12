export const workAndAdvancedScenarios = [
  // 29. DINING AT A CASUAL RESTAURANT (B1 - Daily Life)
  {
    title: 'Dining at a Casual Restaurant',
    titleVi: 'Dùng bữa tại nhà hàng, gọi món & xử lý yêu cầu khẩu vị',
    slug: 'restaurant-dining',
    category: 'Food & Dining',
    cefrLevel: 'B1',
    icon: '🍽️',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are having dinner at a cozy Italian bistro. Ask the server for recommendations, specify dietary preferences or allergies, order courses smoothly, and ask to split or settle the check.',
    contextDescriptionVi:
      'Bạn đang ăn tối tại một nhà hàng phong cách Ý ấm cúng. Hãy hỏi nhân viên phục vụ gợi ý món ăn đặc biệt, lưu ý về khẩu vị/dị ứng, gọi các món và yêu cầu thanh toán hoặc chia hóa đơn.',
    aiRole: 'Restaurant Server / Waiter',
    userRole: 'Diner',
    objectives: [
      "Ask for the chef's special and dish recommendations (Hỏi món đặc sản và gợi ý của bếp trưởng)",
      'Specify dietary preferences or food allergies clearly (Nêu yêu cầu món ăn hoặc lưu ý dị ứng thực phẩm)',
      'Request the bill and ask about splitting payment (Yêu cầu tính tiền hoặc chia đôi hóa đơn)'
    ],
    openingMessage:
      'Good evening! Welcome to Bella Italia. Here are your menus. Would you like to start with some drinks or appetizers while you look over the mains?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'appetizer',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈæpɪtaɪzər/',
        meaning: 'Món khai vị',
        exampleSentence: 'We would love to start with the crispy calamari appetizer.',
        exampleTranslation: 'Chúng tôi muốn bắt đầu với món khai vị mực chiên giòn.'
      },
      {
        wordOrPhrase: "chef's special",
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ʃefs ˈspeʃl/',
        meaning: 'Món đặc biệt trong ngày của bếp trưởng',
        exampleSentence: "What is the chef's special recommended for tonight?",
        exampleTranslation: 'Món đặc biệt của bếp trưởng tối nay là gì ạ?'
      },
      {
        wordOrPhrase: 'allergic to',
        partOfSpeech: 'Cụm tính từ (Adjective phrase)',
        phonetic: '/əˈlɜːrdʒɪk tuː/',
        meaning: 'Bị dị ứng với (thực phẩm)',
        exampleSentence: 'My friend is allergic to peanuts and seafood.',
        exampleTranslation: 'Bạn tôi bị dị ứng với đậu phộng và hải sản.'
      },
      {
        wordOrPhrase: 'split the bill',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/splɪt ðə bɪl/',
        meaning: 'Chia đôi hóa đơn thanh toán',
        exampleSentence: 'Could we please split the bill between two cards?',
        exampleTranslation: 'Chúng tôi có thể chia hóa đơn ra hai thẻ được không?'
      },
      {
        wordOrPhrase: 'medium-rare',
        partOfSpeech: 'Tính từ (Adjective)',
        phonetic: '/ˌmiːdiəm ˈrer/',
        meaning: 'Chín tái vừa (độ chín bít tết)',
        exampleSentence: 'I would like my steak cooked medium-rare, please.',
        exampleTranslation: 'Tôi muốn phần bít tết nấu chín tái vừa nhé.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'What do you recommend? / What is the chef special tonight?',
        sentence: "Could you recommend a main dish, or what is the chef's special tonight?",
        translation: 'Bạn gợi ý giúp tôi món chính, hoặc tối nay có món đặc biệt nào không?',
        purposeVi: 'Nhờ nhân viên gợi ý món ngon nổi bật của nhà hàng.',
        purposeEn: 'Ask the server for recommendations or daily specials.',
        example: "What is the chef's special recommended for tonight?",
        situation: 'Bạn đang xem thực đơn nhà hàng Ý và có nhiều món khó chọn.',
        situationEn: 'You look at the menu and want the server to suggest a signature dish.',
        whenToUse: 'Khi muốn chọn món ngon nhất hoặc món mới trong ngày.',
        whenToUseEn: 'When ordering at a sit-down restaurant.',
        explanation: 'Dùng "What do you recommend?" hoặc hỏi "What is the chef\'s special?" để mở đầu rất tự nhiên.',
        explanationEn: 'Asking for recommendations makes restaurant ordering feel natural and interactive.',
        structure: "What do you recommend? | What is the chef's special?",
        changeablePart: 'Có thể hỏi riêng về khai vị (appetizer) hoặc món chính (main dish).',
        changeablePartEn: 'Ask about appetizers, mains, or desserts.',
        alternativeWords: ['recommend', "chef's special", 'appetizer'],
        applyPrompt: 'Hãy hỏi phục vụ xem tối nay có món đặc biệt nào được gợi ý không.',
        applyPromptEn: 'Ask the waiter what they recommend tonight.',
        applyTarget: 'What do you recommend tonight?',
        examples: [
          { en: 'What do you recommend tonight?', vi: 'Tối nay bạn gợi ý món nào ngon nhất ạ?' },
          { en: "What is the chef's special?", vi: 'Món đặc biệt của bếp trưởng là gì ạ?' }
        ]
      },
      {
        pattern: "I'm allergic to [food]. Could you leave out [ingredient]?",
        sentence: "Just to check, I'm allergic to shellfish—does the pasta have any?",
        translation: 'Để chắc chắn, tôi bị dị ứng hải sản có vỏ — món mì này có nguyên liệu đó không?',
        purposeVi: 'Báo trước dị ứng thực phẩm hoặc yêu cầu điều chỉnh thành phần món ăn.',
        purposeEn: 'Communicate food allergies or dietary adjustments safely.',
        example: "I'd like the steak medium-rare, without nuts please.",
        situation: 'Bạn cần lưu ý nhân viên về dị ứng hoặc độ chín món thịt.',
        situationEn: 'You have an allergy or preference to specify before ordering.',
        whenToUse: 'Ngay khi gọi món chính tại nhà hàng.',
        whenToUseEn: 'Right before the kitchen starts preparing your meal.',
        explanation: 'Dùng cụm "I\'m allergic to + [tên thực phẩm]" để báo rõ cho bếp tránh gây nguy hiểm.',
        explanationEn: 'Always state allergies clearly with "I\'m allergic to...".',
        structure: "I'm allergic to + [Thực phẩm]. | I'd like my steak + [medium-rare].",
        changeablePart: 'Thay tên thực phẩm dị ứng (peanuts, seafood, dairy...).',
        changeablePartEn: 'Swap the ingredient you avoid.',
        alternativeWords: ['allergic to', 'peanuts', 'medium-rare'],
        applyPrompt: 'Hãy báo với phục vụ là bạn bị dị ứng hải sản hoặc đậu phộng.',
        applyPromptEn: 'Tell the server you are allergic to peanuts or seafood.',
        applyTarget: "I'm allergic to peanuts.",
        examples: [
          { en: "I'm allergic to peanuts.", vi: 'Tôi bị dị ứng đậu phộng.' },
          { en: 'I would like my steak medium-rare, please.', vi: 'Cho tôi bít tết chín tái vừa nhé.' }
        ]
      },
      {
        pattern: 'Could we have the check / split the bill, please?',
        sentence: 'Everything was delicious! Could we split the bill between two cards?',
        translation: 'Món ăn ngon lắm! Chúng tôi chia đôi hóa đơn ra hai thẻ được không?',
        purposeVi: 'Yêu cầu thanh toán và hỏi tách hóa đơn khi ăn cùng bạn bè.',
        purposeEn: 'Ask for the bill and split payment between cards.',
        example: 'Check, please! Can we pay separately?',
        situation: 'Sau khi dùng bữa xong và bạn muốn thanh toán cùng bạn đi chung.',
        situationEn: 'You finished dinner and want to settle the check.',
        whenToUse: 'Cuối bữa ăn tại nhà hàng.',
        whenToUseEn: 'At the end of a meal.',
        explanation: 'Dùng "split the bill" khi muốn chia đều hóa đơn, và "Could we have the check, please?" để xin phiếu tính tiền.',
        explanationEn: 'Use "check/bill, please" and "split the bill" to divide payment cleanly.',
        structure: 'Could we have the check, please? | Could we split the bill?',
        changeablePart: 'Có thể chọn "by card" hoặc "separately".',
        changeablePartEn: 'Specify cards or separate checks.',
        alternativeWords: ['split the bill', 'the check', 'credit card'],
        applyPrompt: 'Bữa tối đã xong, hãy xin hóa đơn và hỏi chia đôi ra 2 thẻ.',
        applyPromptEn: 'Ask for the check and ask to split the bill.',
        applyTarget: 'Could we have the check and split the bill, please?',
        examples: [
          { en: 'Could we split the bill, please?', vi: 'Chúng tôi chia hóa đơn được không ạ?' },
          { en: 'Could I have the check, please?', vi: 'Cho tôi xin hóa đơn tính tiền ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Give me the money paper to pay.',
        natural: 'Could we have the check, please? / Could we split the bill?',
        noteVi: 'Tại nhà hàng dùng "the check" (Mỹ) hoặc "the bill" (Anh), không dịch thành "money paper".',
        noteEn: 'Ask for "the check" (US) or "the bill" (UK) when finishing your meal.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Món đặc biệt có chứa thành phần cần đổi theo dị ứng',
        titleEn: 'Special contains an allergen ingredient',
        aiOpeningLine:
          'Good catch! Our chef special pasta actually comes with pine nuts on top. Would you like me to ask the chef to prepare it nut-free, or switch to the grilled salmon?',
        expectedKeywords: ['nut-free', 'without', 'salmon', 'allergic', 'please', 'switch']
      }
    ],
    fallbackReplies: [
      "Tonight's chef special is our creamy truffle pasta, and the garlic bread appetizer is very popular!",
      'Thanks for letting me know—no peanuts or seafood in that dish! How would you like your main cooked?',
      "Of course! I'll put that right into the kitchen. Anything else for drinks?",
      "Here is your check, and yes, we can gladly split the bill onto two cards! Thank you for dining with us."
    ],
    isCustom: false,
    isActive: true
  },

  // 30. VISITING THE DOCTOR AT A CLINIC (B1 - Daily Life)
  {
    title: 'Visiting the Doctor at a Clinic',
    titleVi: 'Khám bệnh, mô tả triệu chứng & hỏi kỹ toa thuốc',
    slug: 'doctor-consultation',
    category: 'Health',
    cefrLevel: 'B1',
    icon: '🩺',
    imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You have had a fever, sore throat, and fatigue for three days and visit a general practitioner clinic. Describe symptoms accurately, answer allergy/medical history questions, and confirm dosage and side effects.',
    contextDescriptionVi:
      'Bạn bị sốt, đau họng và mệt mỏi 3 ngày nay nên đến phòng khám. Hãy mô tả triệu chứng kèm thời gian mắc, trả lời tiền sử dị ứng thuốc và hỏi kỹ bác sĩ về liều lượng cùng tác dụng phụ.',
    aiRole: 'General Practitioner Doctor',
    userRole: 'Patient',
    objectives: [
      'Describe symptoms accurately with duration and severity (Mô tả triệu chứng kèm thời gian mắc bệnh)',
      'Answer medical history and allergy questions clearly (Trả lời câu hỏi về tiền sử bệnh lý và dị ứng thuốc)',
      'Ask for clarification on dosage and side effects (Hỏi rõ liều uống và tác dụng phụ)'
    ],
    openingMessage:
      'Good morning. Please come in and take a seat. What brings you to see me today, and what symptoms have you been having?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'symptoms',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/ˈsɪmptəmz/',
        meaning: 'Các triệu chứng bệnh lý',
        exampleSentence: 'My main symptoms are a fever and a sore throat.',
        exampleTranslation: 'Triệu chứng chính của tôi là sốt và đau họng.'
      },
      {
        wordOrPhrase: 'prescription',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/prɪˈskrɪpʃn/',
        meaning: 'Đơn thuốc của bác sĩ',
        exampleSentence: 'Here is your prescription for the pharmacy.',
        exampleTranslation: 'Đây là đơn thuốc của bạn để ra quầy lấy thuốc.'
      },
      {
        wordOrPhrase: 'dosage',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈdoʊsɪdʒ/',
        meaning: 'Liều lượng dùng thuốc',
        exampleSentence: 'What is the recommended dosage per day?',
        exampleTranslation: 'Liều lượng uống mỗi ngày là bao nhiêu vậy bác sĩ?'
      },
      {
        wordOrPhrase: 'sore throat',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/sɔːr θroʊt/',
        meaning: 'Đau rát cổ họng',
        exampleSentence: 'I have had a sore throat for three days.',
        exampleTranslation: 'Tôi bị đau rát cổ họng suốt ba ngày nay rồi.'
      },
      {
        wordOrPhrase: 'side effects',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/saɪd ɪˈfekts/',
        meaning: 'Tác dụng phụ của thuốc',
        exampleSentence: 'Are there any side effects I should watch out for?',
        exampleTranslation: 'Thuốc có tác dụng phụ nào cần lưu ý không bác sĩ?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'I have been having [symptoms] for [duration].',
        sentence: 'I have been having a fever and a sore throat for three days.',
        translation: 'Tôi bị sốt và đau họng kéo dài ba ngày nay rồi ạ.',
        purposeVi: 'Mô tả các triệu chứng đang gặp kèm mốc thời gian rõ ràng cho bác sĩ.',
        purposeEn: 'Explain your symptoms and how long they have lasted.',
        example: 'It hurts when I swallow, and I feel fatigued.',
        situation: 'Bác sĩ mời bạn ngồi và hỏi bạn bị làm sao.',
        situationEn: 'The doctor asks what brought you to the clinic.',
        whenToUse: 'Khi mở đầu buổi khám bệnh tại phòng khám.',
        whenToUseEn: 'At the beginning of a medical consultation.',
        explanation: 'Thì hiện tại hoàn thành tiếp diễn ("I have been having...") giúp diễn tả chính xác triệu chứng kéo dài từ mấy ngày trước tới hiện tại.',
        explanationEn: 'Use "I have been having [symptoms] for [days]" to show ongoing illness.',
        structure: 'I have been having + [Triệu chứng] + for + [Thời gian].',
        changeablePart: 'Thay triệu chứng (a fever, a cough, a sore throat) và số ngày.',
        changeablePartEn: 'Swap symptoms and duration.',
        alternativeWords: ['a fever', 'a sore throat', 'three days'],
        applyPrompt: 'Hãy nói với bác sĩ bạn bị sốt và đau họng 3 ngày nay rồi.',
        applyPromptEn: 'Tell the doctor you have had a fever and sore throat for three days.',
        applyTarget: 'I have been having a fever and a sore throat for three days.',
        examples: [
          { en: 'I have been having a fever for three days.', vi: 'Tôi bị sốt suốt ba ngày nay.' },
          { en: 'My sore throat started three days ago.', vi: 'Cơn đau họng bắt đầu từ ba ngày trước.' }
        ]
      },
      {
        pattern: 'What is the dosage, and are there any side effects?',
        sentence: 'What is the exact dosage, and does it have any side effects?',
        translation: 'Liều lượng cụ thể thế nào và thuốc có tác dụng phụ gì không bác sĩ?',
        purposeVi: 'Hỏi kỹ hướng dẫn dùng thuốc trong toa để uống đúng cách.',
        purposeEn: 'Confirm dosage schedule and possible medication side effects.',
        example: 'Should I take it before or after meals?',
        situation: 'Bác sĩ vừa kê đơn thuốc xong cho bạn.',
        situationEn: 'The doctor writes a prescription for you.',
        whenToUse: 'Cuối buổi khám trước khi ra quầy thuốc.',
        whenToUseEn: 'When receiving your prescription.',
        explanation: 'Luôn hỏi rõ "dosage" (uống mấy viên/ngày), "before or after meals", và "side effects" (như buồn ngủ).',
        explanationEn: 'Always check dosage, meal timing, and potential side effects.',
        structure: 'What is the dosage? | Are there any side effects?',
        changeablePart: 'Hỏi thêm nếu bạn cần lái xe hoặc làm việc ban ngày.',
        changeablePartEn: 'Mention if you need non-drowsy medicine.',
        alternativeWords: ['dosage', 'side effects', 'after meals'],
        applyPrompt: 'Hãy hỏi bác sĩ về liều lượng uống và các tác dụng phụ của thuốc.',
        applyPromptEn: 'Ask about medication dosage and side effects.',
        applyTarget: 'What is the dosage, and are there any side effects?',
        examples: [
          { en: 'What is the dosage per day?', vi: 'Mỗi ngày uống liều lượng thế nào ạ?' },
          { en: 'Are there any side effects?', vi: 'Có tác dụng phụ nào không bác sĩ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Three days ago I hot body and throat pain.',
        natural: 'I have been having a fever and a sore throat for three days.',
        noteVi: 'Khi khám bệnh nhớ dùng cụm chuẩn "have a fever" (bị sốt), "have a sore throat" (đau họng) và nối bằng "for + [số ngày]".',
        noteEn: 'Combine natural medical terms ("fever", "sore throat") with "for [duration]".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Bác sĩ kiểm tra tiền sử dị ứng thuốc trước khi kê toa',
        titleEn: 'Medication allergy check before prescribing',
        aiOpeningLine:
          'Before I write your prescription, do you have any allergies to penicillin or any other medication, and do you drive to work during the day?',
        expectedKeywords: ['no', 'allergy', 'allergic', 'drive', 'work', 'dosage', 'side effects']
      }
    ],
    fallbackReplies: [
      'I see—how high was your fever, and have you taken any medicine already?',
      'Do you have any known drug allergies or chronic conditions I should keep in mind?',
      'It looks like a mild viral throat infection. Take one capsule twice daily after meals for five days.',
      'No major side effects besides mild drowsiness—drink lots of warm water and get plenty of rest!'
    ],
    isCustom: false,
    isActive: true
  },

  // 31. JOB INTERVIEW (B2 - Work)
  {
    title: 'Job Interview: Background & Strengths',
    titleVi: 'Phỏng vấn xin việc: kinh nghiệm, thế mạnh & đặt câu hỏi ngược lại',
    slug: 'job-interview',
    category: 'Work',
    cefrLevel: 'B2',
    icon: '💼',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are interviewing for a professional position at an international company. Walk the hiring manager through your background, highlight core strengths with a concrete project example, and ask thoughtful questions about company culture.',
    contextDescriptionVi:
      'Bạn tham gia phỏng vấn chuyên môn tại công ty quốc tế. Hãy tóm tắt kinh nghiệm nổi bật, chứng minh thế mạnh qua một dự án thực tế và đặt câu hỏi sắc sảo về văn hóa đội ngũ.',
    aiRole: 'Hiring Manager & Department Lead',
    userRole: 'Job Candidate',
    objectives: [
      'Summarize your career background and achievements concisely (Tóm tắt nền tảng nghề nghiệp và thành tích nổi bật)',
      'Demonstrate a key strength using a concrete project and deadline outcome (Nêu thế mạnh kèm ví dụ dự án thực tế)',
      'Ask insightful questions about team dynamics and company culture (Đặt câu hỏi ngược lại về đội ngũ và văn hóa công ty)'
    ],
    openingMessage:
      'Good morning! Thank you for joining us today. We reviewed your resume and are excited to speak with you. To begin, could you walk us through your background and a key career highlight?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'career highlight',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/kəˈrɪr ˈhaɪlaɪt/',
        meaning: 'Thành tựu nổi bật trong sự nghiệp',
        exampleSentence: 'A major career highlight was launching our new app ahead of schedule.',
        exampleTranslation: 'Điểm sáng trong sự nghiệp của tôi là ra mắt ứng dụng mới trước thời hạn.'
      },
      {
        wordOrPhrase: 'problem-solving',
        partOfSpeech: 'Danh từ ghép (Compound noun)',
        phonetic: '/ˈprɑːbləm sɑːlvɪŋ/',
        meaning: 'Kỹ năng giải quyết vấn đề',
        exampleSentence: 'My problem-solving skills helped resolve critical customer bugs.',
        exampleTranslation: 'Kỹ năng giải quyết vấn đề giúp tôi xử lý các lỗi nghiêm trọng cho khách hàng.'
      },
      {
        wordOrPhrase: 'cross-functional team',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˌkrɔːs ˈfʌŋkʃənl tiːm/',
        meaning: 'Đội ngũ liên phòng ban',
        exampleSentence: 'I collaborated with a cross-functional team of designers and engineers.',
        exampleTranslation: 'Tôi phối hợp chặt chẽ cùng đội ngũ liên phòng ban gồm thiết kế và kỹ sư.'
      },
      {
        wordOrPhrase: 'meet the deadline',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/miːt ðə ˈdedlaɪn/',
        meaning: 'Hoàn thành đúng thời hạn',
        exampleSentence: 'We prioritized critical tasks to meet the tight deadline.',
        exampleTranslation: 'Chúng tôi ưu tiên các đầu việc trọng tâm để kịp thời hạn gấp.'
      },
      {
        wordOrPhrase: 'company culture',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈkʌmpəni ˈkʌltʃər/',
        meaning: 'Văn hóa doanh nghiệp',
        exampleSentence: 'How would you describe the company culture and mentorship here?',
        exampleTranslation: 'Anh/chị có thể chia sẻ về văn hóa công ty và cơ hội học hỏi ở đây không?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'My key strength is [V-ing phrase], as shown when I [action & result].',
        sentence: 'My key strength is solving complex problems efficiently under tight deadlines.',
        translation: 'Thế mạnh cốt lõi của tôi là giải quyết các vấn đề phức tạp hiệu quả dưới áp lực thời gian.',
        purposeVi: 'Trình bày điểm mạnh cá nhân chuyên nghiệp và gắn ngay với kết quả công việc.',
        purposeEn: 'Present a professional strength backed by concrete action.',
        example: 'I worked closely with a cross-functional team to meet the deadline.',
        situation: 'Nhà tuyển dụng hỏi về thế mạnh và thành tích nổi bật của bạn.',
        situationEn: 'The hiring manager asks about your background and strengths.',
        whenToUse: 'Khi trả lời "What are your strengths?" hoặc giới thiệu kinh nghiệm.',
        whenToUseEn: 'During behavioral and background interview questions.',
        explanation: 'Nối "My key strength is + [V-ing]" với ví dụ ngắn có con số hoặc kết quả để tạo độ tin cậy.',
        explanationEn: 'Follow "My key strength is [V-ing]" with a real team or metric outcome.',
        structure: 'My key strength is + [Cụm V-ing]. | A career highlight was + [Cụm V-ing].',
        changeablePart: 'Thay thế mạnh bằng collaborating across teams, meeting tight deadlines...',
        changeablePartEn: 'Substitute with your actual core strengths.',
        alternativeWords: ['problem-solving', 'cross-functional team', 'meet the deadline'],
        applyPrompt: 'Hãy nêu thế mạnh của bạn là giải quyết vấn đề và phối hợp liên phòng ban kịp tiến độ.',
        applyPromptEn: 'Highlight your problem-solving strength and meeting tight deadlines.',
        applyTarget: 'My key strength is problem-solving and collaborating to meet tight deadlines.',
        examples: [
          { en: 'My key strength is meeting tight deadlines.', vi: 'Thế mạnh của tôi là luôn hoàn thành công việc đúng hạn.' },
          { en: 'I worked in a cross-functional team.', vi: 'Tôi từng làm việc trong đội ngũ liên phòng ban.' }
        ]
      },
      {
        pattern: 'Could you share how [team / company culture] supports [topic]?',
        sentence: 'Could you share what a typical week looks like for this cross-functional team?',
        translation: 'Anh/chị có thể chia sẻ một tuần làm việc điển hình của đội ngũ liên phòng ban này như thế nào không ạ?',
        purposeVi: 'Đặt câu hỏi thông minh cuối buổi phỏng vấn để thể hiện sự chủ động.',
        purposeEn: 'Ask thoughtful questions to evaluate the team and company culture.',
        example: 'How does your company culture support continuous learning?',
        situation: 'Nhà tuyển dụng hỏi bạn có câu hỏi nào dành cho họ không.',
        situationEn: 'The interviewer asks "Do you have any questions for us?".',
        whenToUse: 'Ở phần cuối buổi phỏng vấn xin việc.',
        whenToUseEn: 'At the Q&A portion of an interview.',
        explanation: 'Đặt câu hỏi về văn hóa làm việc, định hướng nhóm cho thấy bạn thực sự quan tâm gắn bó lâu dài.',
        explanationEn: 'Asking about culture and collaboration shows genuine motivation.',
        structure: 'Could you share [more about / how your company culture supports] + [Chủ đề]?',
        changeablePart: 'Hỏi về team collaboration, onboarding, hoặc growth opportunities.',
        changeablePartEn: 'Ask about collaboration, mentorship, or growth.',
        alternativeWords: ['company culture', 'cross-functional team', 'growth'],
        applyPrompt: 'Hãy hỏi nhà tuyển dụng về văn hóa công ty và cách hỗ trợ nhân viên phát triển.',
        applyPromptEn: 'Ask the hiring manager about company culture and team collaboration.',
        applyTarget: 'Could you share how your company culture supports team growth?',
        examples: [
          { en: 'How does your company culture support learning?', vi: 'Văn hóa công ty hỗ trợ việc học hỏi như thế nào ạ?' },
          { en: 'What does success look like in the first three months?', vi: 'Thành công trong ba tháng đầu tại vị trí này được đánh giá ra sao ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I am very hardworking and good at team.',
        natural: 'My key strength is collaborating with cross-functional teams to meet tight deadlines.',
        noteVi: 'Trong phỏng vấn B2, tránh tính từ chung chung ("hardworking") — hãy dùng cụm động từ chỉ hành động cụ thể kèm kết quả thực tế.',
        noteEn: 'Replace vague adjectives with concrete action phrases and measurable results.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Hỏi tình huống áp lực khi hai deadline bị trùng nhau',
        titleEn: 'Competing deadlines scenario question',
        aiOpeningLine:
          'Imagine two high-priority projects unexpectedly share the same Friday deadline—how would you prioritize and communicate with your cross-functional team?',
        expectedKeywords: ['prioritize', 'communicate', 'team', 'deadline', 'align', 'stakeholders']
      }
    ],
    fallbackReplies: [
      'That is an impressive track record! Can you walk me through a specific challenge in that project and how you solved it?',
      'Great approach—strong problem-solving under pressure is key here. How do you prefer working within a cross-functional team?',
      'Thank you for sharing! Now, what questions do you have for us about the role or company culture?',
      'Thank you so much for your thoughtful answers! Our HR team will be in touch with next steps soon.'
    ],
    isCustom: false,
    isActive: true
  },

  // 32. WORKPLACE PROJECT SCOPE DISCUSSION (C1 - Work)
  {
    title: 'Workplace Project Scope Discussion',
    titleVi: 'Họp cấp quản lý thương lượng phạm vi & tiến độ dự án',
    slug: 'workplace-project-discussion',
    category: 'Work',
    cefrLevel: 'C1',
    icon: '📊',
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'As a Technical Lead, meet with your Senior Project Manager to resolve urgent enterprise client scope changes without jeopardizing the quarterly release. Discuss trade-offs, engineering bandwidth, and propose a phased rollout.',
    contextDescriptionVi:
      'Với vai trò Trưởng nhóm kỹ thuật, bạn họp với Giám đốc dự án để xử lý yêu cầu phát sinh gấp từ khách hàng lớn mà không làm vỡ tiến độ quý. Hãy phân tích đánh đổi nguồn lực và đề xuất bàn giao theo từng giai đoạn.',
    aiRole: 'Senior Project Manager',
    userRole: 'Technical Lead',
    objectives: [
      'Assess scope creep impact on engineering bandwidth and quality (Đánh giá tác động phình phạm vi lên nguồn lực và chất lượng)',
      'Propose pragmatic trade-offs and a phased rollout strategy (Đề xuất phương án đánh đổi và triển khai chia giai đoạn)',
      'Align stakeholders on committed core deliverables and milestones (Thống nhất hạng mục bàn giao cốt lõi với các bên liên quan)'
    ],
    openingMessage:
      'Thanks for coming in on short notice. Our enterprise client just sent an urgent change request with three major features before the quarterly launch. How do you propose we address this without jeopardizing our release timeline?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'trade-off',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈtreɪd ɔːf/',
        meaning: 'Sự cân nhắc đánh đổi giữa thời gian, phạm vi và chất lượng',
        exampleSentence: 'We need to weigh the trade-offs between speed and stability.',
        exampleTranslation: 'Chúng ta cần cân nhắc sự đánh đổi giữa tốc độ bàn giao và độ ổn định.'
      },
      {
        wordOrPhrase: 'deliverables',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/dɪˈlɪvərəblz/',
        meaning: 'Các sản phẩm / hạng mục bàn giao cam kết',
        exampleSentence: 'Let us lock in the core deliverables for next month.',
        exampleTranslation: 'Hãy chốt lại các hạng mục bàn giao cốt lõi cho tháng tới.'
      },
      {
        wordOrPhrase: 'phased rollout',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/feɪzd ˈroʊlaʊt/',
        meaning: 'Kế hoạch triển khai theo từng giai đoạn',
        exampleSentence: 'A phased rollout reduces risk while keeping stakeholders satisfied.',
        exampleTranslation: 'Triển khai theo từng giai đoạn giúp giảm rủi ro mà vẫn đáp ứng kỳ vọng đối tác.'
      },
      {
        wordOrPhrase: 'bandwidth',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈbændwɪdθ/',
        meaning: 'Quỹ thời gian & năng lực tiếp nhận thêm việc của đội ngũ',
        exampleSentence: 'Our engineering team lacks the bandwidth for all three features now.',
        exampleTranslation: 'Đội ngũ kỹ thuật hiện không đủ nguồn lực để làm cả ba tính năng ngay lúc này.'
      },
      {
        wordOrPhrase: 'stakeholders',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/ˈsteɪkhoʊldərz/',
        meaning: 'Các bên liên quan (khách hàng, ban điều hành)',
        exampleSentence: 'We should align key stakeholders on realistic milestones.',
        exampleTranslation: 'Chúng ta nên thống nhất lại các mốc thời gian khả thi với các bên liên quan.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Given our current bandwidth, adding all three creates serious trade-offs.',
        sentence: 'Given our current engineering bandwidth, adding all three features creates quality trade-offs.',
        translation: 'Với năng lực hiện tại của đội kỹ thuật, thêm cả ba tính năng sẽ buộc phải đánh đổi về chất lượng.',
        purposeVi: 'Phân tích thẳng thắn nhưng mang tính xây dựng về giới hạn nguồn lực.',
        purposeEn: 'State resource constraints and technical risks objectively.',
        example: 'Our team currently lacks the bandwidth without compromising testing.',
        situation: 'Quản lý dự án hỏi có thể nhét thêm 3 tính năng mới vào bản phát hành quý này không.',
        situationEn: 'The PM asks how to absorb a sudden client change request.',
        whenToUse: 'Khi cần giải thích lý do kỹ thuật không thể ôm đồm toàn bộ phạm vi mới.',
        whenToUseEn: 'When pushing back diplomatically against scope creep.',
        explanation: 'Dùng "Given our current bandwidth..." mở câu khách quan, rồi chỉ ra "trade-offs" về chất lượng hoặc tiến độ.',
        explanationEn: 'Frame constraints objectively using "bandwidth" and "trade-offs".',
        structure: 'Given our current bandwidth, [Yêu cầu] poses trade-offs on [quality / timeline].',
        changeablePart: 'Thay phạm vi ảnh hưởng (QA testing, release stability, security).',
        changeablePartEn: 'Adjust affected dimensions (quality, stability, timeline).',
        alternativeWords: ['bandwidth', 'trade-offs', 'deliverables'],
        applyPrompt: 'Hãy phân tích rằng với nguồn lực hiện tại, ôm cả ba tính năng sẽ ảnh hưởng chất lượng.',
        applyPromptEn: 'Explain that current bandwidth cannot absorb all three items without quality trade-offs.',
        applyTarget: 'Given our current bandwidth, adding all three creates quality trade-offs.',
        examples: [
          { en: 'Given our current bandwidth, we cannot fit all three safely.', vi: 'Với nguồn lực hiện tại, không thể nhét đủ cả ba một cách an toàn.' },
          { en: 'We must evaluate the trade-offs between speed and quality.', vi: 'Cần cân nhắc đánh đổi giữa tốc độ và chất lượng.' }
        ]
      },
      {
        pattern: 'I propose a phased rollout: prioritize [Phase 1] and align stakeholders on [Phase 2].',
        sentence: 'I propose a phased rollout where we ship core deliverables now and align stakeholders on Phase 2.',
        translation: 'Tôi đề xuất triển khai chia giai đoạn: giao phần cốt lõi đúng hạn và thống nhất với đối tác cho giai đoạn 2.',
        purposeVi: 'Đưa giải pháp thay thế khả thi để giữ cam kết với khách hàng.',
        purposeEn: 'Offer an actionable alternative instead of a plain rejection.',
        example: 'Let us prioritize the core deliverables first.',
        situation: 'Sau khi nêu khó khăn nguồn lực, bạn đưa ra phương án giải quyết.',
        situationEn: 'You shift from risk analysis to proposing a concrete plan.',
        whenToUse: 'Khi thương lượng lộ trình với sếp hoặc khách hàng.',
        whenToUseEn: 'When negotiating release milestones in leadership meetings.',
        explanation: 'Thay vì chỉ từ chối, luôn đi kèm "I propose a phased rollout..." để giữ thế chủ động chuyên nghiệp.',
        explanationEn: 'Pair constraints with a constructive "I propose a phased rollout..." plan.',
        structure: 'I propose a phased rollout to [Mục tiêu] while aligning stakeholders.',
        changeablePart: 'Nêu rõ tính năng ưu tiên số 1 cho giai đoạn đầu.',
        changeablePartEn: 'Specify what enters Phase 1 vs Phase 2.',
        alternativeWords: ['phased rollout', 'core deliverables', 'align stakeholders'],
        applyPrompt: 'Hãy đề xuất kế hoạch triển khai theo từng giai đoạn và ưu tiên hạng mục cốt lõi trước.',
        applyPromptEn: 'Propose a phased rollout prioritizing core deliverables first.',
        applyTarget: 'I propose a phased rollout prioritizing core deliverables first.',
        examples: [
          { en: 'I propose a phased rollout prioritizing core deliverables first.', vi: 'Tôi đề xuất triển khai chia giai đoạn và ưu tiên phần cốt lõi trước.' },
          { en: 'Let us align stakeholders before Friday.', vi: 'Hãy thống nhất với các bên liên quan trước thứ Sáu.' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Impossible! We have no time and too busy.',
        natural: 'Given our current bandwidth, I propose a phased rollout to protect quality and timelines.',
        noteVi: 'Ở cấp độ C1 nơi công sở, thay vì nói "không thể", hãy dùng ngôn ngữ điều phối ("bandwidth", "trade-offs", "phased rollout") để vừa giữ ranh giới kỹ thuật vừa giúp đối tác có giải pháp.',
        noteEn: 'At C1 level, reframe pushback into constructive options using "bandwidth", "trade-offs", and "phased rollout".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Ban giám đốc yêu cầu ít nhất 1 trong 3 tính năng phải kịp ra mắt quý này',
        titleEn: 'Executive sponsor insists on delivering one priority feature',
        aiOpeningLine:
          'I hear you on bandwidth, and the phased rollout makes sense. However, the client VP insists at least one of the three items ships this quarter—which deliverable can we absorb without slipping QA?',
        expectedKeywords: ['prioritize', 'deliverable', 'phase', 'bandwidth', 'stakeholders', 'qa']
      }
    ],
    fallbackReplies: [
      'That makes total sense regarding team bandwidth. Which of the three features would fit best into Phase 1?',
      'Good point on testing trade-offs. How should we frame this phased rollout to key stakeholders on tomorrow’s call?',
      'Great, so we will lock the core deliverables for the quarterly launch and schedule Phase 2 two weeks after.',
      'Aligned! Thanks for thinking through the trade-offs pragmatically—let us send out the summary email.'
    ],
    isCustom: false,
    isActive: true
  }
];
