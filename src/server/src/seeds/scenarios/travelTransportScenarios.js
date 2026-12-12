export const travelTransportScenarios = [
  // 21. TAKING A TAXI (Docx #22 + preserved slug)
  {
    title: 'Taking a Taxi',
    titleVi: 'Đi taxi / Grab bằng tiếng Anh thực tế',
    slug: 'taking-a-taxi',
    category: 'Travel',
    cefrLevel: 'A1',
    icon: '🚕',
    imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You just got into a taxi or Grab car heading to the airport or Ben Thanh Market. Answer "Where to?", ask how long it will take, say if you are in a hurry, ask to drop off, ask the fare, and tip naturally.',
    contextDescriptionVi:
      'Bạn vừa lên xe taxi hoặc Grab ở nước ngoài. Hãy nói điểm đến (sân bay hoặc địa chỉ trên điện thoại), hỏi thời gian di chuyển, báo nếu đang vội, nhờ dừng xe đúng chỗ, hỏi giá tiền và boa tiền thừa.',
    aiRole: 'Taxi Driver',
    userRole: 'Passenger',
    objectives: [
      'Tell the driver your destination ("To the airport, please" or show an address) (Nói điểm đến hoặc nhờ đưa tới địa chỉ)',
      'Ask how long the ride takes and mention if you are in a hurry (Hỏi thời gian đi và báo nếu đang vội)',
      'Ask the driver to drop you off and ask for the fare / say "Keep the change" (Yêu cầu dừng xe, hỏi giá và thanh toán)'
    ],
    openingMessage: 'Hey there! Hop in. Where to?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'taxi driver',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈtæksi ˌdraɪvər/',
        meaning: 'Tài xế taxi',
        exampleSentence: 'The taxi driver took the fastest route.',
        exampleTranslation: 'Tài xế taxi đã đi tuyến đường nhanh nhất.'
      },
      {
        wordOrPhrase: 'airport',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈerˌpɔːrt/',
        meaning: 'Sân bay',
        exampleSentence: 'To the airport, please.',
        exampleTranslation: 'Cho tôi ra sân bay nhé.'
      },
      {
        wordOrPhrase: 'address',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/əˈdres/',
        meaning: 'Địa chỉ',
        exampleSentence: 'Can you take me to this address?',
        exampleTranslation: 'Anh chở tôi tới địa chỉ này được không?'
      },
      {
        wordOrPhrase: 'in a hurry',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/ɪn ə ˈhɜːri/',
        meaning: 'Đang vội',
        exampleSentence: "I'm in a hurry because my flight leaves soon.",
        exampleTranslation: 'Tôi đang hơi vội vì chuyến bay sắp cất cánh.'
      },
      {
        wordOrPhrase: 'drop off',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/drɑːp ɒf/',
        meaning: 'Cho xuống xe',
        exampleSentence: 'Can you drop me off here, please?',
        exampleTranslation: 'Anh cho tôi xuống ở đây được không?'
      },
      {
        wordOrPhrase: 'keep the change',
        partOfSpeech: 'Cụm giao tiếp (Expression)',
        phonetic: '/kiːp ðə tʃeɪndʒ/',
        meaning: 'Giữ tiền thừa nhé (boa cho tài xế)',
        exampleSentence: 'Here is twenty dollars. Keep the change!',
        exampleTranslation: 'Đây là hai mươi đô la. Anh cứ giữ tiền thừa nhé!'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'To the [place], please. / Can you take me to this address?',
        sentence: 'To the airport, please.',
        translation: 'Cho tôi đến sân bay nhé.',
        purposeVi: 'Đáp lại ngay câu hỏi ngắn "Where to?" của tài xế khi vừa lên xe.',
        purposeEn: 'Tell the driver where you want to go clearly.',
        example: 'Can you take me to this address, please?',
        situation: 'Tài xế quay lại hỏi ngắn gọn "Where to?".',
        situationEn: 'The driver asks "Where to?" as soon as you step in.',
        whenToUse: 'Khi nói điểm đến hoặc đưa điện thoại hiển thị địa chỉ.',
        whenToUseEn: 'At the start of a taxi or Grab ride.',
        explanation: '"Where to?" là cách nói rút gọn của "Where are you going?". Bạn đáp gọn "To the + [địa điểm], please." hoặc hỏi "Can you take me to this address?".',
        explanationEn: '"Where to?" is short for "Where are you going?"; reply directly with "To the [place], please".',
        structure: 'To the [Địa điểm], please. | Can you take me to this address?',
        changeablePart: 'Thay [Địa điểm] bằng airport, Ben Thanh Market, hotel...',
        changeablePartEn: 'Swap [place] with airport, hotel, train station...',
        alternativeWords: ['the airport', 'Ben Thanh Market', 'this address'],
        applyPrompt: 'Bạn muốn đi đến chợ Bến Thành hoặc sân bay. Hãy nói với tài xế.',
        applyPromptEn: 'Tell the driver to take you to Ben Thanh Market or the airport.',
        applyTarget: 'To Ben Thanh Market, please.',
        examples: [
          { en: 'To the airport, please.', vi: 'Cho tôi ra sân bay nhé.' },
          { en: 'Can you take me to Ben Thanh Market?', vi: 'Anh chở tôi tới chợ Bến Thành được không?' }
        ]
      },
      {
        pattern: "How long will it take? / I'm in a hurry.",
        sentence: "How long will it take? I'm a bit in a hurry.",
        translation: 'Đi mất bao lâu vậy anh? Tôi đang hơi vội một chút.',
        purposeVi: 'Hỏi ước lượng thời gian di chuyển và nhắc nhẹ tài xế nếu bạn cần đi gấp.',
        purposeEn: 'Ask about trip duration and politely mention if you are rushing.',
        example: 'How long will it take to get there?',
        situation: 'Xe bắt đầu lăn bánh và bạn lo trễ giờ bay hoặc giờ hẹn.',
        situationEn: 'You want to know arrival time because you have a schedule.',
        whenToUse: 'Trong lúc di chuyển khi cần ước lượng thời gian đến nơi.',
        whenToUseEn: 'During the ride to check travel duration.',
        explanation: 'Dùng "How long will it take?" để hỏi mất bao lâu, và nói nhẹ nhàng "I\'m in a hurry" khi đang vội.',
        explanationEn: 'Use "How long will it take?" and "I\'m in a hurry" politely.',
        structure: "How long will it take? | I'm in a hurry.",
        changeablePart: 'Có thể ghép thêm lý do ngắn nếu muốn.',
        changeablePartEn: 'Use one or both expressions naturally.',
        alternativeWords: ['How long will it take?', 'in a hurry'],
        applyPrompt: 'Hãy hỏi tài xế đi mất bao lâu và báo là bạn đang vội.',
        applyPromptEn: 'Ask how long it will take and say you are in a hurry.',
        applyTarget: "How long will it take? I'm in a hurry.",
        examples: [
          { en: 'How long will it take?', vi: 'Đi mất bao lâu vậy anh?' },
          { en: "I'm in a hurry, sorry!", vi: 'Xin lỗi anh, tôi đang hơi vội!' }
        ]
      },
      {
        pattern: 'Can you drop me off here? / How much is it? / Keep the change!',
        sentence: 'Can you drop me off here? How much is it?',
        translation: 'Anh cho tôi xuống đây nhé? Hết bao nhiêu tiền vậy anh?',
        purposeVi: 'Xin xuống xe đúng điểm muốn dừng, hỏi tiền cước và boa lịch sự.',
        purposeEn: 'Ask to stop, ask the fare, and tip naturally.',
        example: 'Thank you! Here you go—keep the change!',
        situation: 'Xe đã gần tới nơi bạn muốn xuống.',
        situationEn: 'You spot your destination and want to get out and pay.',
        whenToUse: 'Khi sắp xuống xe và thanh toán tiền cước.',
        whenToUseEn: 'At drop-off and payment.',
        explanation: 'Muốn xuống hẳn nói "Can you drop me off here?", muốn ghé dừng chút nói "Can you stop here, please?". Khi trả tiền nói "Keep the change!" để gửi tiền thừa cho tài xế.',
        explanationEn: 'Use "drop me off" for final drop-off, "stop here" for a quick pause, and "Keep the change!" to tip.',
        structure: 'Can you drop me off here? | How much is it? | Keep the change!',
        changeablePart: 'Có thể chỉ rõ vị trí như "right in front of the gate".',
        changeablePartEn: 'Optionally add exact spot like "at the corner".',
        alternativeWords: ['drop me off here', 'How much is it?', 'Keep the change!'],
        applyPrompt: 'Xe đã tới nơi — hãy nhờ tài xế cho xuống đây và hỏi hết bao nhiêu tiền.',
        applyPromptEn: 'Ask the driver to drop you off here and ask how much it is.',
        applyTarget: 'Can you drop me off here? How much is it?',
        examples: [
          { en: 'Can you drop me off here?', vi: 'Anh cho tôi xuống đây được không?' },
          { en: 'How much is it? Please keep the change!', vi: 'Bao nhiêu vậy anh? Anh giữ tiền thừa nhé!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Where are you going? — Stop the car for me to get down!',
        natural: 'Where to? — Can you drop me off here?',
        noteVi: 'Tài xế chỉ hỏi gọn "Where to?". Khi muốn xuống xe nhớ dùng cụm động từ "drop me off" và khi muốn boa tiền thừa nói "Keep the change!" rất tự nhiên.',
        noteEn: '"Where to?" asks destination, "drop me off" requests drop-off, and "Keep the change!" tips cleanly.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Đường chính đang tắc, tài xế hỏi đi đường vòng hay dừng gần đây',
        titleEn: 'Traffic jam ahead detour',
        aiOpeningLine: 'Whoa, traffic up ahead is completely stuck right before the entrance. Would you like me to drop you off here or go around the corner?',
        expectedKeywords: ['drop', 'off', 'here', 'corner', 'how much', 'hurry', 'please']
      }
    ],
    fallbackReplies: [
      'Sure thing! That should take about fifteen minutes depending on traffic. Are you in a hurry?',
      'Got it, I will take the shortcut! We are almost there—where should I pull over?',
      'No problem, let me pull over right here! The fare comes to eighteen dollars.',
      'Thank you so much! Have a safe and pleasant trip!'
    ],
    isCustom: false,
    isActive: true
  },

  // 22. HOTEL CHECK-IN (Docx #23 + preserved slug)
  {
    title: 'Hotel Check-in & Room Request',
    titleVi: 'Nhận phòng khách sạn, hỏi Wi-Fi & xử lý sự cố phòng',
    slug: 'hotel-check-in',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '🏨',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You arrive at the hotel reception. Greet politely with "Hi, I have a reservation under the name...", hand over your passport ("Here you are"), ask about breakfast, check-out time, Wi-Fi password, and report if the AC does not work.',
    contextDescriptionVi:
      'Bạn đến quầy lễ tân khách sạn nhận phòng đã đặt trước. Hãy báo tên đặt phòng với "Under the name...", xuất trình hộ chiếu, hỏi giờ trả phòng, bữa sáng, mật khẩu Wi-Fi và báo nếu máy lạnh chưa chạy.',
    aiRole: 'Front Desk Receptionist',
    userRole: 'Hotel Guest',
    objectives: [
      'Check in politely using "Hi, I have a reservation under the name..." (Báo đặt phòng trước dưới tên của bạn)',
      'Ask essential hotel details: breakfast inclusion, check-out time, and Wi-Fi password (Hỏi bữa sáng, giờ check-out và mật khẩu Wi-Fi)',
      'Report a minor room issue politely ("The air conditioner doesn\'t work") (Báo sự cố phòng như máy lạnh không chạy)'
    ],
    openingMessage: 'Good afternoon, welcome to Sunrise Hotel! How may I help you today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'reservation',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˌrezərˈveɪʃn/',
        meaning: 'Sự đặt chỗ / phòng trước',
        exampleSentence: 'Hi, I have a reservation under the name Minh.',
        exampleTranslation: 'Chào bạn, tôi có đặt phòng trước dưới tên Minh.'
      },
      {
        wordOrPhrase: 'under the name',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/ˈʌndər ðə neɪm/',
        meaning: 'Đặt dưới tên (ai đó) — dùng ở khách sạn, nhà hàng',
        exampleSentence: "The booking is under the name Lan.",
        exampleTranslation: 'Phòng được đặt dưới tên Lan ạ.'
      },
      {
        wordOrPhrase: 'check-out',
        partOfSpeech: 'Danh từ / Động từ (Noun/Verb)',
        phonetic: '/ˈtʃekaʊt/',
        meaning: 'Trả phòng khách sạn',
        exampleSentence: 'What time is check-out tomorrow?',
        exampleTranslation: 'Ngày mai mấy giờ phải trả phòng vậy anh?'
      },
      {
        wordOrPhrase: 'keycard',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈkiːkɑːrd/',
        meaning: 'Thẻ từ mở phòng',
        exampleSentence: 'Here is your keycard for Room 504.',
        exampleTranslation: 'Đây là thẻ phòng 504 của bạn.'
      },
      {
        wordOrPhrase: 'air conditioner',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/er kənˈdɪʃənər/',
        meaning: 'Máy điều hòa / máy lạnh',
        exampleSentence: "Excuse me, the air conditioner doesn't work.",
        exampleTranslation: 'Xin lỗi, máy lạnh trong phòng không hoạt động.'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Hi, I have a reservation under the name [Name].',
        sentence: 'Hi, I have a reservation under the name Minh.',
        translation: 'Chào bạn, tôi có đặt phòng trước dưới tên Minh.',
        purposeVi: 'Mở đầu thủ tục nhận phòng lịch sự thay cho cách nói cộc lốc "I want a room!".',
        purposeEn: 'Check in smoothly by stating your booking and reservation name.',
        example: 'Here you are—my passport is right here.',
        situation: 'Bạn vừa bước đến quầy lễ tân khách sạn.',
        situationEn: 'You walk up to the hotel front desk.',
        whenToUse: 'Khi làm thủ tục nhận phòng đã đặt trước.',
        whenToUseEn: 'When checking into a pre-booked hotel room.',
        explanation: 'Dùng cấu trúc "under the name + [Tên]" (áp dụng tốt cho cả đặt bàn nhà hàng). Khi đưa hộ chiếu hãy nói kèm "Here you are.".',
        explanationEn: '"Under the name [Name]" works for hotels and restaurants; say "Here you are" when handing over your passport.',
        structure: 'Hi, I have a reservation under the name [Tên]. | Here you are.',
        changeablePart: 'Thay [Tên] bằng tên trên phiếu đặt phòng của bạn.',
        changeablePartEn: 'Replace [Name] with your booking name.',
        alternativeWords: ['Minh', 'Lan', 'Here you are'],
        applyPrompt: 'Phòng được đặt dưới tên Minh. Hãy nói với lễ tân để nhận phòng.',
        applyPromptEn: 'Tell the receptionist you have a reservation under the name Minh.',
        applyTarget: 'Hi, I have a reservation under the name Minh.',
        examples: [
          { en: 'Hi, I have a reservation under the name Minh.', vi: 'Chào anh, tôi có đặt phòng dưới tên Minh.' },
          { en: 'Here you are!', vi: 'Đây ạ! (khi đưa hộ chiếu)' }
        ]
      },
      {
        pattern: "Is breakfast included? / What time is check-out? / What's the Wi-Fi password?",
        sentence: "Is breakfast included? And what's the Wi-Fi password?",
        translation: 'Phòng có bao gồm bữa sáng không ạ? Và mật khẩu Wi-Fi là gì vậy?',
        purposeVi: 'Hỏi ngay 3 thông tin thiết yếu nhất khi nhận thẻ phòng.',
        purposeEn: 'Ask about breakfast, check-out time, and Wi-Fi password.',
        example: 'What time is check-out?',
        situation: 'Lễ tân đang làm thủ tục đưa thẻ phòng cho bạn.',
        situationEn: 'The receptionist is preparing your room keycard.',
        whenToUse: 'Ngay trước khi bạn rời quầy lễ tân lên phòng.',
        whenToUseEn: 'At the front desk right before going to your room.',
        explanation: 'Ba câu hỏi vàng ở khách sạn: "Is breakfast included?", "What time is check-out?", và "What\'s the Wi-Fi password?".',
        explanationEn: 'These three concise questions cover everything you need upon arrival.',
        structure: "Is breakfast included? | What time is check-out? | What's the Wi-Fi password?",
        changeablePart: 'Hỏi lần lượt từng câu rõ ràng.',
        changeablePartEn: 'Ask each question clearly one at a time.',
        alternativeWords: ['breakfast included', 'check-out', 'Wi-Fi password'],
        applyPrompt: 'Hãy hỏi lễ tân xem có bao gồm bữa sáng không và mấy giờ trả phòng.',
        applyPromptEn: 'Ask if breakfast is included and what time check-out is.',
        applyTarget: 'Is breakfast included? What time is check-out?',
        examples: [
          { en: 'Is breakfast included?', vi: 'Có bao gồm bữa sáng không ạ?' },
          { en: "What's the Wi-Fi password?", vi: 'Mật khẩu Wi-Fi là gì vậy ạ?' }
        ]
      },
      {
        pattern: "Excuse me, the [item] doesn't work.",
        sentence: "Excuse me, the air conditioner doesn't work in my room.",
        translation: 'Xin lỗi, máy lạnh trong phòng tôi không hoạt động.',
        purposeVi: 'Báo sự cố thiết bị trong phòng một cách rõ ràng, lịch sự.',
        purposeEn: 'Report a room appliance issue clearly to hotel staff.',
        example: "The air conditioner doesn't work. Could someone check it?",
        situation: 'Bạn lên phòng nhưng bật máy lạnh không thấy mát.',
        situationEn: 'You check the room and realize the AC is not working.',
        whenToUse: 'Khi thiết bị phòng (máy lạnh, TV, đèn) bị trục trặc.',
        whenToUseEn: 'When something in the room needs maintenance or a room switch.',
        explanation: 'Chỉ cần dùng mẫu gọn: "The + [tên thiết bị] + doesn\'t work." là lễ tân hiểu ngay.',
        explanationEn: '"The [appliance] doesn\'t work" is simple and immediately clear to hotel staff.',
        structure: "Excuse me, the [air conditioner / Wi-Fi / TV] doesn't work.",
        changeablePart: 'Thay tên thiết bị gặp lỗi.',
        changeablePartEn: 'Swap the broken item.',
        alternativeWords: ['air conditioner', 'Wi-Fi', 'TV'],
        applyPrompt: 'Máy lạnh phòng không chạy — hãy báo cho lễ tân biết.',
        applyPromptEn: 'Tell the receptionist the air conditioner does not work.',
        applyTarget: "The air conditioner doesn't work.",
        examples: [
          { en: "The air conditioner doesn't work.", vi: 'Máy lạnh không hoạt động ạ.' },
          { en: 'Could I have a different room, please?', vi: 'Tôi có thể đổi sang phòng khác được không ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I want a room! My name is Minh.',
        natural: 'Hi, I have a reservation under the name Minh.',
        noteVi: 'Dùng "under the name [Tên]" khi nhắc tên người đặt phòng khách sạn hoặc đặt bàn nhà hàng sẽ lịch sự và chuẩn bản xứ hơn.',
        noteEn: 'Use "I have a reservation under the name [Name]" for hotels and restaurants.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Máy lạnh phòng cũ bị hỏng, cần xác nhận đổi sang phòng khác',
        titleEn: 'AC malfunction requiring room change',
        aiOpeningLine: 'Oh no, I apologize! Maintenance says the air conditioner in that room is being repaired. Would you like me to move you to a quiet room on the 5th floor instead?',
        expectedKeywords: ['yes', 'sure', 'please', 'quiet', 'room', 'thank', 'wifi']
      }
    ],
    fallbackReplies: [
      'Thank you! May I see your passport, please?',
      'Here is your keycard for Room 402! Breakfast is included from 6:30 to 10 AM, and check-out is at 12 noon.',
      'The Wi-Fi password is "Sunrise2026". Oh wait—I heard the air conditioner in 402 might be noisy; let me upgrade you to Room 505 just in case!',
      'Enjoy your stay! Let us know if you need anything else.'
    ],
    isCustom: false,
    isActive: true
  },

  // 23. AIRPORT CHECK-IN (Docx #24 + preserved slug)
  {
    title: 'Airport Check-in & Baggage Drop',
    titleVi: 'Làm thủ tục check-in sân bay & chọn chỗ ngồi',
    slug: 'airport-check-in',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '✈️',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are at the airport check-in counter. Hand over your passport ("Here you are"), state whether you have checked bags ("Yes, just one" or "No, just carry-on"), choose window or aisle seat, and check boarding time and gate number.',
    contextDescriptionVi:
      'Bạn đang làm thủ tục tại quầy check-in sân bay. Hãy đưa hộ chiếu với "Here you are", khai báo hành lý ký gửi hay xách tay, chọn ghế cạnh cửa sổ/lối đi và hỏi giờ lên máy bay cùng số cổng.',
    aiRole: 'Airline Check-in Agent',
    userRole: 'Passenger',
    objectives: [
      'Present your passport and report baggage ("Yes, just one" or "No, just carry-on") (Đưa hộ chiếu và báo số hành lý ký gửi)',
      'Choose seat preference ("Window, please" or "Aisle, please") (Chọn ghế cạnh cửa sổ hoặc cạnh lối đi)',
      'Ask for boarding start time and gate number ("What time does boarding start?", "Which gate?") (Hỏi giờ lên máy bay và số cổng)'
    ],
    openingMessage: 'Good morning and welcome to SkyWings! Can I see your passport, please?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'carry-on',
        partOfSpeech: 'Danh từ / Tính từ (Noun)',
        phonetic: '/ˈkæri ɑːn/',
        meaning: 'Hành lý xách tay (mang lên khoang máy bay)',
        exampleSentence: 'No checked bags, just carry-on.',
        exampleTranslation: 'Không có hành lý ký gửi, chỉ có hành lý xách tay thôi ạ.'
      },
      {
        wordOrPhrase: 'window seat',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈwɪndoʊ siːt/',
        meaning: 'Ghế ngồi cạnh cửa sổ (ngắm mây)',
        exampleSentence: 'Window, please.',
        exampleTranslation: 'Cho tôi ghế cạnh cửa sổ nhé.'
      },
      {
        wordOrPhrase: 'aisle seat',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/aɪl siːt/',
        meaning: 'Ghế ngồi cạnh lối đi (dễ đi lại)',
        exampleSentence: 'Aisle, please—I like getting up easily.',
        exampleTranslation: 'Cho tôi ghế cạnh lối đi nhé — tôi thích đi lại cho tiện.'
      },
      {
        wordOrPhrase: 'boarding pass',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈbɔːrdɪŋ pæs/',
        meaning: 'Thẻ lên máy bay',
        exampleSentence: 'Here is your boarding pass for Gate 12.',
        exampleTranslation: 'Đây là thẻ lên máy bay của bạn tại Cổng 12.'
      },
      {
        wordOrPhrase: 'boarding',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈbɔːrdɪŋ/',
        meaning: 'Giờ / quá trình lên máy bay',
        exampleSentence: 'What time does boarding start?',
        exampleTranslation: 'Mấy giờ bắt đầu lên máy bay vậy ạ?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'Here you are. / Yes, just one. / No, just carry-on.',
        sentence: 'Here you are! Yes, just one suitcase to check in.',
        translation: 'Đây ạ! Có, tôi có một vali ký gửi thôi.',
        purposeVi: 'Xuất trình hộ chiếu và báo số lượng hành lý ký gửi thật ngắn gọn.',
        purposeEn: 'Hand over your passport and answer the baggage check question concisely.',
        example: 'No, just carry-on today.',
        situation: 'Nhân viên check-in xin hộ chiếu và hỏi "Any bags to check in?".',
        situationEn: 'The check-in agent asks for your passport and checked luggage.',
        whenToUse: 'Ở bước đầu làm thủ tục tại quầy hàng không.',
        whenToUseEn: 'At the start of airport check-in.',
        explanation: 'Khi đưa hộ chiếu nói "Here you are." Nếu gửi 1 vali đáp "Yes, just one.", nếu chỉ xách tay nói "No, just carry-on.".',
        explanationEn: 'Reply "Yes, just one" for one checked suitcase or "No, just carry-on" for cabin bags only.',
        structure: 'Here you are. | [Yes, just one / No, just carry-on].',
        changeablePart: 'Thay số lượng hành lý (just one, two bags, just carry-on).',
        changeablePartEn: 'Adjust bag count as needed.',
        alternativeWords: ['Here you are', 'Yes, just one', 'No, just carry-on'],
        applyPrompt: 'Bạn có một vali ký gửi — hãy đưa hộ chiếu và báo với nhân viên.',
        applyPromptEn: 'Hand over your passport and say you have one bag to check in.',
        applyTarget: 'Here you are. Yes, just one.',
        examples: [
          { en: 'Here you are. Yes, just one.', vi: 'Đây ạ. Có một kiện ký gửi thôi.' },
          { en: 'No, just carry-on.', vi: 'Không, chỉ có hành lý xách tay thôi ạ.' }
        ]
      },
      {
        pattern: 'Window, please. / Aisle, please.',
        sentence: 'Window, please!',
        translation: 'Cho tôi ghế cạnh cửa sổ nhé!',
        purposeVi: 'Chọn nhanh vị trí ghế ngồi khi nhân viên hỏi "Aisle or window?".',
        purposeEn: 'Pick a window or aisle seat concisely.',
        example: 'Aisle seat, please.',
        situation: 'Nhân viên hỏi "Aisle or window?" — câu hỏi cực ngắn gọn tại sân bay.',
        situationEn: 'The agent asks "Aisle or window?".',
        whenToUse: 'Khi được chọn vị trí ghế ngồi trên máy bay.',
        whenToUseEn: 'When selecting your seat preference.',
        explanation: 'Aisle = lối đi (chữ s câm, đọc là /aɪl/), Window = cửa sổ. Bạn thích ngắm mây nói "Window, please", thích đi lại dễ nói "Aisle, please".',
        explanationEn: '"Aisle" (silent s) is next to the walkway; "window" looks outside.',
        structure: '[Window / Aisle], please.',
        changeablePart: 'Chọn "Window" hoặc "Aisle".',
        changeablePartEn: 'Pick Window or Aisle.',
        alternativeWords: ['Window, please', 'Aisle, please'],
        applyPrompt: 'Bạn muốn chọn ghế ngồi cạnh cửa sổ để ngắm mây.',
        applyPromptEn: 'Ask for a window seat.',
        applyTarget: 'Window, please.',
        examples: [
          { en: 'Window, please.', vi: 'Ghế cạnh cửa sổ nhé ạ.' },
          { en: 'Aisle, please.', vi: 'Ghế cạnh lối đi nhé ạ.' }
        ]
      },
      {
        pattern: 'What time does boarding start? Which gate?',
        sentence: 'What time does boarding start, and which gate is it?',
        translation: 'Mấy giờ bắt đầu lên máy bay và cổng số mấy vậy ạ?',
        purposeVi: 'Kiểm tra giờ lên tàu bay và số cổng ngay khi nhận thẻ lên máy bay.',
        purposeEn: 'Confirm boarding time and departure gate on your boarding pass.',
        example: 'Gate twelve? Thank you!',
        situation: 'Nhân viên vừa in xong thẻ lên máy bay đưa cho bạn.',
        situationEn: 'The agent hands back your passport and boarding pass.',
        whenToUse: 'Khi nhận boarding pass để chắc chắn không trễ giờ và đi đúng cổng.',
        whenToUseEn: 'Right as you receive your boarding pass.',
        explanation: 'Hai câu ngắn giúp bạn nắm chắc giờ lên máy bay ("What time does boarding start?") và số cổng ("Which gate?").',
        explanationEn: 'Confirm both "What time does boarding start?" and "Which gate?" before heading to security.',
        structure: 'What time does boarding start? | Which gate?',
        changeablePart: 'Có thể hỏi 1 hoặc cả 2 ý ngắn gọn.',
        changeablePartEn: 'Ask either or both clearly.',
        alternativeWords: ['What time does boarding start?', 'Which gate?'],
        applyPrompt: 'Nhận thẻ xong, hãy hỏi mấy giờ lên máy bay và cổng số mấy.',
        applyPromptEn: 'Ask what time boarding starts and which gate.',
        applyTarget: 'What time does boarding start? Which gate?',
        examples: [
          { en: 'What time does boarding start?', vi: 'Mấy giờ bắt đầu lên máy bay ạ?' },
          { en: 'Which gate?', vi: 'Cổng số mấy vậy ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I want a seat near the glass window to look outside.',
        natural: 'Window, please.',
        noteVi: 'Khi nhân viên hỏi "Aisle or window?", chỉ cần đáp ngắn gọn "Window, please." hoặc "Aisle, please." (lưu ý từ "aisle" phát âm là /aɪl/, chữ s câm).',
        noteEn: 'Reply simply "Window, please" or "Aisle, please" (aisle has a silent s).'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Ghế cửa sổ hàng đầu đã hết, nhân viên gợi ý hàng sau hoặc lối đi',
        titleEn: 'Front window seat full',
        aiOpeningLine: 'Front window seats are full today. I do have a window seat near the back, or an aisle seat in row 10—which do you prefer?',
        expectedKeywords: ['window', 'aisle', 'row', 'back', 'please', 'gate', 'boarding']
      }
    ],
    fallbackReplies: [
      'Thank you! Any bags to check in today?',
      'Got it—please place your bag on the scale. Would you like an aisle or window seat?',
      'Here is your boarding pass! You are flying out of Gate 12, and boarding starts at 2:30 PM.',
      'You are all set! Have a wonderful flight!'
    ],
    isCustom: false,
    isActive: true
  },

  // 24. ON THE AIRPLANE (Docx #25)
  {
    title: 'On the Airplane',
    titleVi: 'Giao tiếp trên máy bay: chọn suất ăn, xin chăn & ngả ghế',
    slug: 'on-the-airplane',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '🛫',
    imageUrl: 'https://images.unsplash.com/photo-1540339832862-474599807836?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are on an international flight. Choose your meal ("Chicken, please") and drink ("Water, please"), politely call the flight attendant with "Excuse me", ask for a blanket or overhead bin help, and check before reclining your seat.',
    contextDescriptionVi:
      'Bạn đang ngồi trên chuyến bay quốc tế. Hãy thực hành chọn món ăn khi tiếp viên đẩy xe tới, gọi tiếp viên lịch sự bằng "Excuse me", xin thêm chăn ấm khi bị lạnh, nhờ cất túi nặng và hỏi ý kiến người sau trước khi ngả ghế.',
    aiRole: 'Flight Attendant',
    userRole: 'Passenger',
    objectives: [
      'Choose meal and drink options politely ("Chicken, please", "Water, please") (Chọn suất ăn và đồ uống với tiếp viên)',
      'Get attention politely using "Excuse me" and ask for a blanket or bag help (Gọi tiếp viên bằng "Excuse me", xin chăn hoặc nhờ giúp cất túi)',
      'Ask the passenger behind politely before reclining ("Do you mind if I recline my seat?") (Hỏi lịch sự trước khi ngả ghế)'
    ],
    openingMessage: 'Good evening! Dinner service is ready—would you like chicken or beef?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'blanket',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈblæŋkɪt/',
        meaning: 'Chiếc chăn đắp trên máy bay',
        exampleSentence: 'Excuse me, can I have a blanket, please?',
        exampleTranslation: 'Xin lỗi, cho tôi xin một chiếc chăn được không ạ?'
      },
      {
        wordOrPhrase: 'recline',
        partOfSpeech: 'Động từ (Verb)',
        phonetic: '/rɪˈklaɪn/',
        meaning: 'Ngả lưng ghế ra sau',
        exampleSentence: 'Do you mind if I recline my seat?',
        exampleTranslation: 'Bạn có phiền nếu tôi ngả ghế ra sau một chút không?'
      },
      {
        wordOrPhrase: 'seatbelt',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈsiːtbelt/',
        meaning: 'Dây an toàn',
        exampleSentence: 'Please fasten your seatbelt during turbulence.',
        exampleTranslation: 'Vui lòng thắt dây an toàn khi máy bay rung lắc.'
      },
      {
        wordOrPhrase: 'anything to drink',
        partOfSpeech: 'Câu hỏi phục vụ (Phrase)',
        phonetic: '/ˈeniθɪŋ tuː drɪŋk/',
        meaning: 'Bạn có muốn uống gì không?',
        exampleSentence: 'Anything to drink? — Water, please.',
        exampleTranslation: 'Bạn dùng đồ uống gì không? — Cho tôi nước lọc nhé.'
      }
    ],
    sentencePatterns: [
      {
        pattern: '[Chicken / Beef / Water], please.',
        sentence: 'Chicken, please. And water, please.',
        translation: 'Cho tôi món gà nhé. Và cho tôi nước lọc nữa ạ.',
        purposeVi: 'Chọn nhanh đồ ăn và thức uống khi tiếp viên hỏi "Chicken or beef?" / "Anything to drink?".',
        purposeEn: 'Select your in-flight meal and beverage politely.',
        example: 'Beef, please. Could I have orange juice too?',
        situation: 'Tiếp viên đẩy xe đồ ăn tới hàng ghế của bạn và hỏi "Chicken or beef?".',
        situationEn: 'The flight attendant stops by your row with the meal cart.',
        whenToUse: 'Khi tiếp viên phục vụ bữa ăn hoặc đồ uống trên chuyến bay.',
        whenToUseEn: 'During in-flight meal and beverage service.',
        explanation: 'Chỉ cần nói tên món kèm "please" ("Chicken, please", "Water, please") là gọn gàng và lịch sự.',
        explanationEn: 'Naming the option plus "please" is fast, natural, and polite on flights.',
        structure: '[Chicken / Beef / Water / Juice], please.',
        changeablePart: 'Thay món theo thực đơn tiếp viên vừa đọc.',
        changeablePartEn: 'Swap meal or drink options.',
        alternativeWords: ['Chicken, please', 'Beef, please', 'Water, please'],
        applyPrompt: 'Hãy chọn món gà và xin một cốc nước lọc từ tiếp viên.',
        applyPromptEn: 'Order chicken and water politely.',
        applyTarget: 'Chicken, please. And water, please.',
        examples: [
          { en: 'Chicken, please.', vi: 'Cho tôi suất gà nhé.' },
          { en: 'Water, please.', vi: 'Cho tôi nước lọc nhé.' }
        ]
      },
      {
        pattern: 'Excuse me, can I have a blanket, please?',
        sentence: 'Excuse me, can I have a blanket, please?',
        translation: 'Xin lỗi, cho tôi xin một chiếc chăn được không ạ?',
        purposeVi: 'Gọi tiếp viên lịch sự (không nói "Hey!") để xin chăn hoặc nhờ cất vali nặng.',
        purposeEn: 'Politely get a flight attendant\'s attention to ask for comfort items.',
        example: 'Excuse me, could you help me with my bag?',
        situation: 'Khoang máy bay bật điều hòa hơi lạnh và bạn cần thêm chăn.',
        situationEn: 'The cabin feels chilly and you want a blanket.',
        whenToUse: 'Khi cần gọi tiếp viên hỗ trợ trên máy bay.',
        whenToUseEn: 'Whenever requesting assistance from cabin crew.',
        explanation: 'Tuyệt đối đừng gọi tiếp viên bằng "Hey!" — luôn bắt đầu bằng "Excuse me," rồi dùng "Can I have..., please?" hoặc "Could you help me...?".',
        explanationEn: 'Never say "Hey!" to crew; always start with "Excuse me".',
        structure: 'Excuse me, [can I have a blanket, please / could you help me with my bag]?',
        changeablePart: 'Đổi yêu cầu sang blanket (chăn), pillow (gối), hoặc help me with my bag.',
        changeablePartEn: 'Swap blanket with pillow, water, or bag assistance.',
        alternativeWords: ['Excuse me', 'a blanket', 'help me with my bag'],
        applyPrompt: 'Bạn đang bị lạnh trên máy bay và muốn gọi tiếp viên xin một chiếc chăn.',
        applyPromptEn: 'Call the flight attendant politely to ask for a blanket.',
        applyTarget: 'Excuse me, can I have a blanket, please?',
        examples: [
          { en: 'Excuse me, can I have a blanket, please?', vi: 'Xin lỗi, cho tôi xin cái chăn được không ạ?' },
          { en: 'Excuse me, could you help me with my bag?', vi: 'Xin lỗi, bạn giúp tôi cất túi lên khoang với nhé?' }
        ]
      },
      {
        pattern: 'Do you mind if I recline my seat?',
        sentence: 'Excuse me, do you mind if I recline my seat?',
        translation: 'Xin lỗi, bạn có phiền nếu tôi ngả ghế ra sau một chút không?',
        purposeVi: 'Hỏi ý kiến người ngồi sau thật tinh tế trước khi ngả lưng ghế.',
        purposeEn: 'Politely check with the passenger behind you before reclining.',
        example: 'Do you mind if I recline my seat a little bit?',
        situation: 'Sau bữa ăn, bạn muốn ngả ghế nghỉ ngơi.',
        situationEn: 'After eating, you want to recline your seat to rest.',
        whenToUse: 'Ngay trước khi bấm nút ngả ghế trên máy bay hoặc tàu xe.',
        whenToUseEn: 'Before reclining your seat during a flight or train ride.',
        explanation: 'Câu "Do you mind if I...?" giúp tránh làm đổ đồ ăn của người phía sau và cực kỳ ghi điểm về phép lịch sự.',
        explanationEn: 'Checking first avoids bumping the person behind you.',
        structure: 'Do you mind if I recline my seat?',
        changeablePart: 'Có thể thêm "a little" ở cuối.',
        changeablePartEn: 'Optionally add "a bit" at the end.',
        alternativeWords: ['recline my seat', 'Do you mind', 'Excuse me'],
        applyPrompt: 'Hãy hỏi lịch sự xem có thể ngả ghế được không.',
        applyPromptEn: 'Ask politely if you can recline your seat.',
        applyTarget: 'Do you mind if I recline my seat?',
        examples: [
          { en: 'Do you mind if I recline my seat?', vi: 'Có phiền nếu tôi ngả ghế không ạ?' },
          { en: 'Thank you so much!', vi: 'Cảm ơn nhiều ạ!' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Hey! Give me a blanket!',
        natural: 'Excuse me, can I have a blanket, please?',
        noteVi: 'Khi gọi tiếp viên trên máy bay không nên nói "Hey!"; hãy gọi nhẹ nhàng "Excuse me", và khi đèn báo bật lên nhớ hiệu lệnh "Fasten your seatbelt" (Thắt dây an toàn).',
        noteEn: 'Avoid "Hey!" with cabin crew; say "Excuse me, can I have..., please?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'choice_change',
        titleVi: 'Suất gà vừa hết, chỉ còn thịt bò hoặc món chay',
        titleEn: 'Chicken meal ran out',
        aiOpeningLine: "Oh, I'm sorry—we just served the last chicken meal. Would you like beef or pasta instead?",
        expectedKeywords: ['beef', 'pasta', 'please', 'water', 'thank', 'blanket']
      }
    ],
    fallbackReplies: [
      'Sure thing! Anything to drink with that—water, juice, or coffee?',
      'Here you go! Let me know if the cabin gets chilly later.',
      'Of course! Here is a fresh warm blanket for you. Oh, and the passenger behind finished eating so feel free to recline!',
      'Wait—please remember to fasten your seatbelt while resting. Have a smooth flight!'
    ],
    isCustom: false,
    isActive: true
  },

  // 25. GOING THROUGH IMMIGRATION (Docx #26)
  {
    title: 'Going Through Immigration',
    titleVi: 'Trả lời hải quan & nhập cảnh sân bay ngắn gọn, tự tin',
    slug: 'going-through-immigration',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '🛂',
    imageUrl: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are at passport control / immigration upon landing abroad. Answer clearly and concisely about your travel purpose ("I\'m here on vacation" or "on business"), length of stay, hotel address, and customs declaration ("No, nothing").',
    contextDescriptionVi:
      'Bạn vừa hạ cánh và đứng trước quầy nhập cảnh & hải quan. Hãy trả lời thật ngắn gọn, rõ ràng và mỉm cười về mục đích chuyến đi (du lịch/công tác), thời gian lưu trú, nơi ở và khai báo hải quan.',
    aiRole: 'Immigration & Customs Officer',
    userRole: 'Traveler',
    objectives: [
      'State your trip purpose clearly ("I\'m here on vacation" or "I\'m here on business") (Nêu rõ mục đích đi du lịch hay công tác)',
      'Answer stay duration and accommodation address concisely (Trả lời thời gian ở lại và tên khách sạn)',
      'Respond clearly at customs ("Anything to declare?" -> "No, nothing.") (Trả lời quầy hải quan rõ ràng)'
    ],
    openingMessage: "Next, please. Passport, please—and what's the purpose of your visit?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'on vacation',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/ɑːn veɪˈkeɪʃn/',
        meaning: 'Đi du lịch / nghỉ mát',
        exampleSentence: "I'm here on vacation for five days.",
        exampleTranslation: 'Tôi đến đây du lịch trong năm ngày.'
      },
      {
        wordOrPhrase: 'on business',
        partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
        phonetic: '/ɑːn ˈbɪznəs/',
        meaning: 'Đi công tác',
        exampleSentence: "I'm here on business for one week.",
        exampleTranslation: 'Tôi sang đây công tác trong một tuần.'
      },
      {
        wordOrPhrase: 'purpose of your visit',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈpɜːrpəs ʌv jʊər ˈvɪzɪt/',
        meaning: 'Mục đích chuyến đi của bạn',
        exampleSentence: "What's the purpose of your visit today?",
        exampleTranslation: 'Mục đích chuyến đi hôm nay của bạn là gì?'
      },
      {
        wordOrPhrase: 'declare',
        partOfSpeech: 'Động từ (Verb)',
        phonetic: '/dɪˈkler/',
        meaning: 'Khai báo (hải quan)',
        exampleSentence: 'Anything to declare? — No, nothing.',
        exampleTranslation: 'Có gì cần khai báo không? — Không, không có gì ạ.'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'm here on [vacation / business].",
        sentence: "Here you are. I'm here on vacation!",
        translation: 'Đây ạ. Tôi đến đây để đi du lịch!',
        purposeVi: 'Trả lời mục đích nhập cảnh ngắn gọn, tự tin cho nhân viên hải quan.',
        purposeEn: 'State the purpose of your visit clearly at border control.',
        example: "I'm here on business for three days.",
        situation: 'Nhân viên nhập cảnh hỏi "Passport, please. What\'s the purpose of your visit?".',
        situationEn: 'The officer asks for your passport and reason for visiting.',
        whenToUse: 'Tại quầy kiểm tra hộ chiếu khi mới đáp xuống sân bay nước ngoài.',
        whenToUseEn: 'At the immigration counter upon arrival.',
        explanation: 'Trả lời ngắn, rõ, mỉm cười: "Here you are." rồi "I\'m here on vacation." (du lịch) hoặc "I\'m here on business." (công tác).',
        explanationEn: 'Keep immigration answers short, clear, and polite: "on vacation" or "on business".',
        structure: "I'm here on [vacation / business].",
        changeablePart: 'Chọn "vacation" hoặc "business".',
        changeablePartEn: 'Pick "vacation" or "business".',
        alternativeWords: ['on vacation', 'on business', 'Here you are'],
        applyPrompt: 'Bạn đi du lịch 5 ngày. Hãy trả lời mục đích chuyến đi của bạn.',
        applyPromptEn: 'Tell the officer you are here on vacation.',
        applyTarget: "I'm here on vacation.",
        examples: [
          { en: "I'm here on vacation.", vi: 'Tôi đến đây để du lịch ạ.' },
          { en: "I'm here on business.", vi: 'Tôi đi công tác ạ.' }
        ]
      },
      {
        pattern: 'For [duration]. / At the [hotel name]. / No, nothing.',
        sentence: 'Five days, and I am staying at the Sunrise Hotel.',
        translation: 'Năm ngày ạ, và tôi ở tại khách sạn Sunrise.',
        purposeVi: 'Trả lời nhanh 3 câu hỏi kế tiếp: ở bao lâu, ở đâu, có gì khai báo không.',
        purposeEn: 'Answer length of stay, hotel address, and customs checks concisely.',
        example: 'Anything to declare? — No, nothing.',
        situation: 'Nhân viên hỏi "How long are you staying?", "Where are you staying?" và hải quan hỏi "Anything to declare?".',
        situationEn: 'The officer asks your stay duration, hotel, and customs items.',
        whenToUse: 'Trong lúc hoàn tất thủ tục nhập cảnh và qua cổng hải quan.',
        whenToUseEn: 'During follow-up immigration and customs questions.',
        explanation: 'Không cần trả lời dài dòng dễ rối: chỉ cần "Five days.", "At the Sunrise Hotel.", và qua hải quan đáp "No, nothing.".',
        explanationEn: 'Concise factual answers ("Five days", "At the Sunrise Hotel", "No, nothing") are best at customs.',
        structure: '[Số ngày/tuần]. | At the [Tên khách sạn]. | No, nothing.',
        changeablePart: 'Thay số ngày và tên khách sạn thực tế của bạn.',
        changeablePartEn: 'Adjust stay length and hotel name.',
        alternativeWords: ['Five days', 'One week', 'At the Sunrise Hotel', 'No, nothing'],
        applyPrompt: 'Hãy nói bạn ở lại 5 ngày tại Sunrise Hotel.',
        applyPromptEn: 'Say you are staying for five days at the Sunrise Hotel.',
        applyTarget: 'Five days, at the Sunrise Hotel.',
        examples: [
          { en: 'Five days, at the Sunrise Hotel.', vi: 'Năm ngày, tại khách sạn Sunrise ạ.' },
          { en: 'No, nothing.', vi: 'Không có gì cần khai báo ạ.' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'I come to your country because I want to travel for five days...',
        natural: "I'm here on vacation. Five days.",
        noteVi: 'Khi qua cửa nhập cảnh chỉ cần trả lời ngắn gọn, rõ ràng và mỉm cười ("on vacation", "one week", "At the Sunrise Hotel", "No, nothing").',
        noteEn: 'At immigration, short, clear, polite answers work much better than long explanations.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'requirement_change',
        titleVi: 'Kiểm tra vé khứ hồi và khai báo hải quan',
        titleEn: 'Return ticket & customs check',
        aiOpeningLine: 'Got it. And do you have a return ticket booked, and anything to declare in your luggage today?',
        expectedKeywords: ['yes', 'return', 'ticket', 'no', 'nothing', 'five', 'days']
      }
    ],
    fallbackReplies: [
      'Thank you! How long are you staying?',
      'Got it. And where are you staying during your trip?',
      'Great, here is your passport—enjoy your stay! Wait, at customs over there: anything to declare in your bags?',
      'Alright, welcome and have a wonderful trip!'
    ],
    isCustom: false,
    isActive: true
  },

  // 26. EXCHANGING MONEY AT AIRPORT (Docx #27)
  {
    title: 'Exchanging Money at the Airport',
    titleVi: 'Đổi tiền ngoại tệ, hỏi tỷ giá & xin tiền lẻ tại sân bay',
    slug: 'exchanging-money-at-airport',
    category: 'Shopping',
    cefrLevel: 'A2',
    icon: '💱',
    imageUrl: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You just landed with local cash only and need to exchange money at the airport booth. Ask where the currency exchange is, exchange 100–200 dollars politely using "I\'d like to...", check the exchange rate and fee, and ask for small bills.',
    contextDescriptionVi:
      'Bạn vừa xuống sân bay và cần đổi tiền tại quầy ngoại tệ. Hãy hỏi chỗ đổi tiền, yêu cầu đổi 100 hoặc 200 đô thật lịch sự với "I\'d like to...", hỏi tỷ giá, hỏi có mất phí không và xin thêm ít tiền lẻ để đi taxi.',
    aiRole: 'Currency Exchange Clerk',
    userRole: 'Traveler',
    objectives: [
      'Ask where to exchange currency and state the amount ("Where can I exchange money?", "I\'d like to exchange 100 dollars") (Hỏi chỗ đổi tiền và nêu số tiền muốn đổi)',
      'Check the exchange rate and possible service fee ("What\'s the exchange rate?", "Is there a fee?") (Hỏi tỷ giá và phí giao dịch)',
      'Ask for small bills politely for taxis and water ("Can I have some small bills, please?") (Xin thêm tiền lẻ để tiện trả taxi/mua nước)'
    ],
    openingMessage: 'Hello! Welcome to Airport Currency Exchange. How much would you like to exchange today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'exchange money',
        partOfSpeech: 'Cụm động từ (Verb phrase)',
        phonetic: '/ɪksˈtʃeɪndʒ ˈmʌni/',
        meaning: 'Đổi tiền',
        exampleSentence: 'Excuse me, where can I exchange money?',
        exampleTranslation: 'Xin phép cho hỏi tôi có thể đổi tiền ở đâu ạ?'
      },
      {
        wordOrPhrase: 'exchange rate',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ɪksˈtʃeɪndʒ reɪt/',
        meaning: 'Tỷ giá hối đoái',
        exampleSentence: "What's the exchange rate today?",
        exampleTranslation: 'Tỷ giá hôm nay bao nhiêu vậy ạ?'
      },
      {
        wordOrPhrase: 'fee',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/fiː/',
        meaning: 'Phí dịch vụ / Phí giao dịch',
        exampleSentence: 'Is there a fee for exchanging cash?',
        exampleTranslation: 'Đổi tiền mặt có mất phí không ạ?'
      },
      {
        wordOrPhrase: 'small bills',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/smɔːl bɪlz/',
        meaning: 'Tiền lẻ / Tiền mệnh giá nhỏ (dễ đi taxi, mua nước)',
        exampleSentence: 'Can I have some small bills, please?',
        exampleTranslation: 'Cho tôi xin một ít tiền lẻ được không ạ?'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'd like to exchange [amount] dollars, please.",
        sentence: "I'd like to exchange 100 dollars, please.",
        translation: 'Tôi muốn đổi 100 đô la, làm ơn.',
        purposeVi: 'Nêu số tiền cần đổi một cách lịch sự với mẫu câu "I\'d like to...".',
        purposeEn: 'State how much money you want to exchange politely.',
        example: "I'd like to exchange 200 dollars into local currency.",
        situation: 'Bạn đứng trước quầy đổi tiền ở sân bay.',
        situationEn: 'You arrive at the airport currency exchange counter.',
        whenToUse: 'Khi mở đầu giao dịch đổi tiền hoặc đặt dịch vụ.',
        whenToUseEn: 'When requesting a currency exchange.',
        explanation: 'Dùng "I\'d like to..." nghe lịch sự hơn nhiều ở sân bay, khách sạn và nhà hàng. Nếu chưa tìm thấy quầy, hỏi "Where can I exchange money?".',
        explanationEn: '"I\'d like to..." is polite and essential across airports, hotels, and restaurants.',
        structure: "Where can I exchange money? | I'd like to exchange + [Số tiền], please.",
        changeablePart: 'Thay số tiền (100 dollars, 200 dollars...).',
        changeablePartEn: 'Swap the dollar amount you want to exchange.',
        alternativeWords: ['100 dollars', '200 dollars', 'exchange money'],
        applyPrompt: 'Bạn muốn đổi 100 đô la. Hãy nói lịch sự với nhân viên quầy.',
        applyPromptEn: 'Tell the clerk you would like to exchange 100 dollars.',
        applyTarget: "I'd like to exchange 100 dollars, please.",
        examples: [
          { en: "I'd like to exchange 100 dollars, please.", vi: 'Tôi muốn đổi 100 đô la nhé.' },
          { en: 'Where can I exchange money?', vi: 'Tôi có thể đổi tiền ở đâu ạ?' }
        ]
      },
      {
        pattern: "What's the exchange rate? / Is there a fee? / Can I have some small bills, please?",
        sentence: "What's the exchange rate? Is there a fee? And can I have some small bills, please?",
        translation: 'Tỷ giá hôm nay bao nhiêu? Có mất phí không? Và cho tôi xin ít tiền lẻ nhé?',
        purposeVi: 'Kiểm tra tỷ giá, phí giao dịch và xin tiền mệnh giá nhỏ trước khi chốt đổi.',
        purposeEn: 'Check rates, ask about commission fees, and request small bills.',
        example: 'Can I have some small bills, please?',
        situation: 'Trước khi nhân viên đếm tiền đưa bạn.',
        situationEn: 'Before the clerk counts out the banknotes.',
        whenToUse: 'Khi muốn nắm rõ số tiền thực nhận và có tiền lẻ đi taxi/mua nước.',
        whenToUseEn: 'Whenever exchanging cash abroad.',
        explanation: 'Câu "Can I have some small bills, please?" cực kỳ hữu ích vì tiền mệnh giá nhỏ rất tiện trả taxi, mua nước hay tiền boa.',
        explanationEn: 'Asking for small bills saves trouble later when paying taxis or tips.',
        structure: "What's the exchange rate? | Is there a fee? | Can I have some small bills, please?",
        changeablePart: 'Hỏi từng câu rõ ràng để kiểm tra trước khi nhận tiền.',
        changeablePartEn: 'Ask about rate, fee, and small denominations clearly.',
        alternativeWords: ['exchange rate', 'Is there a fee?', 'small bills'],
        applyPrompt: 'Hãy hỏi tỷ giá và xin thêm ít tiền lẻ để tiện đi taxi.',
        applyPromptEn: 'Ask for the exchange rate and some small bills.',
        applyTarget: "What's the exchange rate? Can I have some small bills, please?",
        examples: [
          { en: "What's the exchange rate? Is there a fee?", vi: 'Tỷ giá hôm nay bao nhiêu? Có mất phí không ạ?' },
          { en: 'Can I have some small bills, please?', vi: 'Cho tôi xin một ít tiền lẻ nhé?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Give me small money to pay taxi driver.',
        natural: 'Can I have some small bills, please?',
        noteVi: 'Dùng "I\'d like to..." để giao dịch lịch sự hơn và nhớ cụm "small bills" (= tiền lẻ, tiền mệnh giá nhỏ) thay vì dịch chữ "small money".',
        noteEn: 'Ask for "small bills" (never "small money") when requesting smaller banknotes.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Có phí giao dịch nhỏ hoặc thiếu tiền lẻ nếu không nhắc',
        titleEn: 'Service fee & large bill warning',
        aiOpeningLine: "Our rate today is 25,000 per dollar with no commission fee, though we mostly have large notes left—do you still want to exchange 100 dollars or check if we have some small bills?",
        expectedKeywords: ['yes', 'small', 'bills', 'please', 'exchange', 'hundred', 'thank']
      }
    ],
    fallbackReplies: [
      "Today's rate is quite good and there is no extra fee for cash.",
      'Sure, 100 dollars! Would you like mostly large notes or some small bills as well?',
      'Of course! Let me mix in plenty of small bills for your taxi and snacks.',
      'Please go ahead and count it—all set! Thank you and enjoy your stay!'
    ],
    isCustom: false,
    isActive: true
  },

  // 27. BUYING A TRAVEL SIM CARD (Docx #28)
  {
    title: 'Buying a Travel SIM Card',
    titleVi: 'Mua SIM du lịch, hỏi gói data & nhờ cài đặt giúp',
    slug: 'buying-a-travel-sim-card',
    category: 'Shopping',
    cefrLevel: 'A2',
    icon: '📶',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You need mobile data right away to book a Grab or message family. Visit an airport SIM booth, ask to buy a SIM card, check data plans and allowances, ask the price, and ask the staff to set it up on your phone.',
    contextDescriptionVi:
      'Vừa hạ cánh bạn chưa có sóng hay mạng để đặt xe và nhắn tin. Hãy ra quầy SIM hỏi mua thẻ SIM du lịch, hỏi gói dữ liệu (data plan), dung lượng, giá tiền và nhờ nhân viên cài đặt giúp vào máy.',
    aiRole: 'Telecom Counter Staff',
    userRole: 'Traveler',
    objectives: [
      'Request a SIM card and state your stay length ("I\'d like to buy a SIM card, please") (Hỏi mua SIM và báo số ngày ở lại)',
      'Ask about data plans, allowance, and price ("Do you have a data plan?", "How much data is included?", "How much is it?") (Hỏi gói cước, dung lượng và giá)',
      'Ask the staff to help install and activate the SIM ("Can you set it up for me?") (Nhờ nhân viên lắp và cài đặt giúp)'
    ],
    openingMessage: "Hi! Need mobile internet while you're here? How long are you staying?",
    sampleVocabularies: [
      {
        wordOrPhrase: 'SIM card',
        partOfSpeech: 'Danh từ (Noun phrase)',
        phonetic: '/sɪm kɑːrd/',
        meaning: 'Thẻ SIM điện thoại',
        exampleSentence: "I'd like to buy a SIM card, please.",
        exampleTranslation: 'Tôi muốn mua một chiếc SIM điện thoại nhé.'
      },
      {
        wordOrPhrase: 'data plan',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ˈdeɪtə plæn/',
        meaning: 'Gói dữ liệu mạng di động',
        exampleSentence: 'Do you have a data plan for one week?',
        exampleTranslation: 'Bên bạn có gói data cho 1 tuần không?'
      },
      {
        wordOrPhrase: 'unlimited data',
        partOfSpeech: 'Cụm danh từ (Noun phrase)',
        phonetic: '/ʌnˈlɪmɪtɪd ˈdeɪtə/',
        meaning: 'Dùng mạng không giới hạn dung lượng',
        exampleSentence: 'We also have a plan with unlimited data.',
        exampleTranslation: 'Chúng tôi cũng có gói dùng mạng không giới hạn.'
      },
      {
        wordOrPhrase: 'set it up',
        partOfSpeech: 'Cụm động từ (Phrasal verb)',
        phonetic: '/set ɪt ʌp/',
        meaning: 'Cài đặt / thiết lập kích hoạt giúp',
        exampleSentence: 'Can you set it up for me?',
        exampleTranslation: 'Bạn cài đặt giúp tôi được không?'
      }
    ],
    sentencePatterns: [
      {
        pattern: "I'd like to buy a SIM card, please. Do you have a data plan?",
        sentence: "I'd like to buy a SIM card, please. Do you have a data plan for one week?",
        translation: 'Tôi muốn mua một cái SIM. Bạn có gói data 1 tuần không?',
        purposeVi: 'Yêu cầu mua SIM và hỏi gói cước phù hợp với số ngày du lịch.',
        purposeEn: 'Ask to buy a travel SIM and check suitable data plans.',
        example: 'How much data is included, and how much is it?',
        situation: 'Bạn vừa tới quầy bán SIM tại sảnh sân bay.',
        situationEn: 'You stop by the telecom kiosk in the arrivals hall.',
        whenToUse: 'Khi mua SIM du lịch hoặc eSIM tại nước ngoài.',
        whenToUseEn: 'When buying a SIM card abroad.',
        explanation: 'Nói ngắn gọn "I\'d like to buy a SIM card, please.", sau đó hỏi "Do you have a data plan?" và "How much data is included?".',
        explanationEn: 'Ask for a SIM card first, then verify the data allowance and total price.',
        structure: "I'd like to buy a SIM card, please. | Do you have a data plan? | How much data is included?",
        changeablePart: 'Thay thời gian lưu trú như "for one week" hoặc "for five days".',
        changeablePartEn: 'Adjust stay duration like one week or ten days.',
        alternativeWords: ['SIM card', 'data plan', 'How much data is included?'],
        applyPrompt: 'Hãy hỏi mua SIM du lịch cho 1 tuần và hỏi xem có gói data không.',
        applyPromptEn: 'Ask to buy a SIM card and ask if they have a data plan.',
        applyTarget: "I'd like to buy a SIM card, please. Do you have a data plan?",
        examples: [
          { en: "I'd like to buy a SIM card, please.", vi: 'Tôi muốn mua một thẻ SIM ạ.' },
          { en: 'How much data is included?', vi: 'Gói này được bao nhiêu dung lượng vậy ạ?' }
        ]
      },
      {
        pattern: 'How much is it? Can you set it up for me?',
        sentence: 'How much is it? And can you set it up for me?',
        translation: 'Bao nhiêu tiền vậy ạ? Bạn cài đặt giúp tôi luôn được không?',
        purposeVi: 'Hỏi giá cuối cùng và nhờ nhân viên tháo lắp, kích hoạt SIM luôn tại quầy.',
        purposeEn: 'Check the price and ask staff to insert and activate the SIM.',
        example: 'That sounds great—can you set it up for me?',
        situation: 'Sau khi chọn được gói cước phù hợp và chuẩn bị thanh toán.',
        situationEn: 'After picking a SIM plan, you hand over your phone for activation.',
        whenToUse: 'Khi muốn đảm bảo máy có mạng ngay trước khi rời quầy.',
        whenToUseEn: 'When finalizing a SIM purchase.',
        explanation: '"Can you set it up for me?" giúp nhân viên thay SIM và kiểm tra kết nối 4G/5G giúp bạn trước khi ra đón xe.',
        explanationEn: 'Asking staff to set it up ensures mobile data works before you walk away.',
        structure: 'How much is it? Can you set it up for me?',
        changeablePart: 'Đưa điện thoại kèm câu "Here you go" nếu họ đồng ý cài giúp.',
        changeablePartEn: 'Unlock your phone if needed while they activate it.',
        alternativeWords: ['How much is it?', 'set it up for me', 'unlimited data'],
        applyPrompt: 'Bạn chọn gói vừa đủ dùng — hãy hỏi giá và nhờ nhân viên cài đặt giúp.',
        applyPromptEn: 'Ask the price and ask staff to set up the SIM for you.',
        applyTarget: 'How much is it? Can you set it up for me?',
        examples: [
          { en: 'How much is it? Can you set it up for me?', vi: 'Bao nhiêu tiền vậy ạ? Bạn cài đặt giúp tôi nhé?' },
          { en: 'Do you have unlimited data?', vi: 'Có gói mạng không giới hạn không ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Please install Internet chip inside my mobile phone.',
        natural: 'Can you set it up for me?',
        noteVi: 'Gọi dung lượng mạng di động là "data" (không giới hạn là "unlimited data"), và nhờ nhân viên lắp + kích hoạt gói gọn là "Can you set it up for me?".',
        noteEn: 'Use "data plan" / "unlimited data" and ask "Can you set it up for me?" for SIM installation.'
      }
    ],
    surpriseChallenges: [
      {
        type: 'choice_change',
        titleVi: 'Chọn giữa gói 10GB tiết kiệm và gói không giới hạn',
        titleEn: '10GB plan vs Unlimited data plan',
        aiOpeningLine: 'For one week, we have a 10GB plan for 12 dollars or an unlimited data plan for 18 dollars. Which one would you like?',
        expectedKeywords: ['unlimited', '10gb', 'ten', 'plan', 'set', 'up', 'please']
      }
    ],
    fallbackReplies: [
      'Yes! We have a 7-day data plan with 15GB of high-speed data for 12 dollars.',
      'Or if you watch videos often, our unlimited data plan is 18 dollars. Which works best for you?',
      'Sure, I can set it up for you right now—could you unlock your phone for a moment?',
      'All done! Your 4G signal is active now—have a great trip!'
    ],
    isCustom: false,
    isActive: true
  },

  // 28. BUYING TRAIN TICKETS (Docx #29)
  {
    title: 'Buying Train & Subway Tickets',
    titleVi: 'Mua vé tàu điện vào trung tâm & hỏi sân ga số mấy',
    slug: 'buying-train-tickets',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '🚆',
    imageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600&auto=format&fit=crop&q=80',
    contextDescription:
      'You are taking the airport express train into the city center. Buy a one-way or round-trip ticket at the counter, ask which platform to board, double-check you are on the right train, and ask how many stops it takes.',
    contextDescriptionVi:
      'Bạn chuẩn bị đi tàu từ sân bay vào trung tâm thành phố. Hãy mua vé một chiều hoặc khứ hồi ở quầy vé, hỏi sân ga số mấy, xác nhận tàu đi đúng hướng vào trung tâm và hỏi còn mấy trạm nữa tới.',
    aiRole: 'Ticket Agent / Commuter',
    userRole: 'Passenger',
    objectives: [
      'Buy a ticket specifying one-way or round-trip ("One ticket to the city center, please") (Mua vé vào trung tâm, chọn một chiều hoặc khứ hồi)',
      'Ask for the platform number ("Which platform is it?") (Hỏi đường lên đúng sân ga)',
      'Confirm the train direction and stop count ("Does this train go to the city center?", "How many stops?") (Xác nhận đúng chuyến và số trạm)'
    ],
    openingMessage: 'Next in line! Where are you heading today? One-way or round-trip?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'one-way',
        partOfSpeech: 'Tính từ / Danh từ (Adj/Noun)',
        phonetic: '/ˌwʌnˈweɪ/',
        meaning: 'Vé một chiều (chỉ đi thôi)',
        exampleSentence: 'One-way to the city center, please.',
        exampleTranslation: 'Cho tôi vé một chiều vào trung tâm nhé.'
      },
      {
        wordOrPhrase: 'round-trip',
        partOfSpeech: 'Tính từ / Danh từ (Adj/Noun)',
        phonetic: '/ˌraʊndˈtrɪp/',
        meaning: 'Vé khứ hồi (đi và về; ở Anh thường gọi là "return ticket")',
        exampleSentence: 'One round-trip ticket to the city center, please.',
        exampleTranslation: 'Cho tôi một vé khứ hồi vào trung tâm nhé.'
      },
      {
        wordOrPhrase: 'platform',
        partOfSpeech: 'Danh từ (Noun)',
        phonetic: '/ˈplætfɔːrm/',
        meaning: 'Sân ga / Ke ga lên tàu',
        exampleSentence: 'Which platform is it?',
        exampleTranslation: 'Lên tàu ở sân ga số mấy vậy ạ?'
      },
      {
        wordOrPhrase: 'stops',
        partOfSpeech: 'Danh từ số nhiều (Plural noun)',
        phonetic: '/stɑːps/',
        meaning: 'Các trạm dừng tàu',
        exampleSentence: 'How many stops to the city center?',
        exampleTranslation: 'Còn mấy trạm nữa là tới trung tâm ạ?'
      }
    ],
    sentencePatterns: [
      {
        pattern: 'One ticket to the [destination], please. [One-way / Round-trip], please.',
        sentence: 'One round-trip ticket to the city center, please.',
        translation: 'Cho tôi một vé khứ hồi vào trung tâm thành phố nhé.',
        purposeVi: 'Mua vé tàu và chọn rõ vé một chiều hay khứ hồi tại quầy vé.',
        purposeEn: 'Buy a single or return train ticket concisely.',
        example: 'One-way, please.',
        situation: 'Bạn đứng trước quầy vé tàu điện ở sân bay và nhân viên hỏi "One-way or round-trip?".',
        situationEn: 'The ticket agent asks if you want a one-way or round-trip ticket.',
        whenToUse: 'Khi mua vé tàu hỏa hoặc tàu điện.',
        whenToUseEn: 'When buying train or metro tickets.',
        explanation: 'Ở Mỹ dùng "round-trip" cho vé khứ hồi, còn ở Anh thường dùng "return ticket". Chỉ đi thôi thì đáp "One-way, please.".',
        explanationEn: 'Say "round-trip" (US) or "return ticket" (UK) for two-way travel, and "one-way" for a single trip.',
        structure: 'One [round-trip / one-way] ticket to + [Điểm đến], please.',
        changeablePart: 'Thay [Điểm đến] bằng "the city center", "Central Station"...',
        changeablePartEn: 'Swap destination as needed.',
        alternativeWords: ['one-way', 'round-trip', 'city center'],
        applyPrompt: 'Hãy mua 1 vé khứ hồi đi vào trung tâm thành phố.',
        applyPromptEn: 'Buy one round-trip ticket to the city center.',
        applyTarget: 'One round-trip ticket to the city center, please.',
        examples: [
          { en: 'One round-trip ticket to the city center, please.', vi: 'Cho tôi 1 vé khứ hồi vào trung tâm nhé.' },
          { en: 'One ticket to the city center, please. One-way.', vi: 'Cho tôi 1 vé một chiều vào trung tâm.' }
        ]
      },
      {
        pattern: 'Which platform is it? / Does this train go to [place]? / How many stops?',
        sentence: 'Which platform is it? And how many stops to the city center?',
        translation: 'Lên tàu ở sân ga số mấy vậy? Và còn mấy trạm tới trung tâm ạ?',
        purposeVi: 'Tìm đúng đường lên tàu và kiểm tra chắc chắn tránh đi nhầm chuyến.',
        purposeEn: 'Find the correct platform and double-check train route and stops.',
        example: 'Does this train go to the city center?',
        situation: 'Cầm vé xong, bạn cần biết sân ga nào và xuống sau bao nhiêu trạm.',
        situationEn: 'You have your ticket and need to board the right train.',
        whenToUse: 'Khi tìm đường ra ke ga hoặc hỏi lại người đứng cạnh trước khi lên tàu.',
        whenToUseEn: 'Before boarding the train.',
        explanation: 'Dùng "Which platform is it?" ở quầy vé và hỏi "Does this train go to...?" + "How many stops?" nếu muốn chắc chắn không lên nhầm tàu.',
        explanationEn: 'Verify the platform number and ask "How many stops?" so you know when to get off.',
        structure: 'Which platform is it? | Does this train go to + [Nơi]? | How many stops?',
        changeablePart: 'Thay [Nơi] bằng "the city center" hoặc tên trạm đến.',
        changeablePartEn: 'Substitute your stop name.',
        alternativeWords: ['Which platform is it?', 'Does this train go to', 'How many stops?'],
        applyPrompt: 'Hãy hỏi sân ga số mấy và mất mấy trạm để tới trung tâm.',
        applyPromptEn: 'Ask which platform it is and how many stops.',
        applyTarget: 'Which platform is it? How many stops?',
        examples: [
          { en: 'Which platform is it?', vi: 'Sân ga số mấy vậy ạ?' },
          { en: 'Does this train go to the city center? How many stops?', vi: 'Tàu này có vào trung tâm không? Mấy trạm nữa ạ?' }
        ]
      }
    ],
    communicationTips: [
      {
        textbook: 'Give me two-way ticket and tell me where to stand for train.',
        natural: 'One round-trip ticket, please. Which platform is it?',
        noteVi: 'Vé khứ hồi ở Mỹ gọi là "round-trip", ở Anh là "return ticket" — tránh dịch "two-way ticket". Và sân ga lên tàu là "platform".',
        noteEn: 'Use "round-trip" (US) or "return ticket" (UK), and ask "Which platform is it?".'
      }
    ],
    surpriseChallenges: [
      {
        type: 'issue_handling',
        titleVi: 'Chuyến tàu vừa đổi sân ga vào phút chót',
        titleEn: 'Last-minute platform change',
        aiOpeningLine: 'Hold on! The city center express actually switched to Platform 4 today instead of Platform 2—just check the screen, okay? Oh, and it is only 3 stops.',
        expectedKeywords: ['platform', 'four', 'city', 'center', 'three', 'stops', 'thank']
      }
    ],
    fallbackReplies: [
      'One round-trip ticket to the city center—here you go! That will be 8 dollars.',
      'Your train departs from Platform 3, right down the escalator on your left.',
      'Yes, this train goes straight to the city center—only 4 stops from here!',
      'Have a smooth ride into the city!'
    ],
    isCustom: false,
    isActive: true
  }
];
