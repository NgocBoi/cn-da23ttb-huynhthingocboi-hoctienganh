/**
 * Dữ liệu chuẩn hóa cho Luồng học hội thoại 6 bước:
 * - Từ vựng Learning Flashcard (8 trường: imageUrl, word, partOfSpeech, phonetic, meaning, example, exampleTranslation)
 * - Mẫu câu giao tiếp (sentence, translation, situation, purpose, whenToUse, structure, changeablePart, examples[])
 */

const WORD_DICTIONARY = {
  // Coffee Shop
  'iced latte': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80',
    example: "I'd like a medium iced latte, please.",
    exampleTranslation: 'Cho tôi một ly cà phê latte đá cỡ vừa, làm ơn.'
  },
  'oat milk': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80',
    example: 'Can I have oat milk instead of regular milk?',
    exampleTranslation: 'Tôi có thể đổi sang sữa yến mạch thay cho sữa thường được không?'
  },
  'to go': {
    partOfSpeech: 'Cụm trạng từ (Adverbial phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80',
    example: "I'd like my coffee to go, please.",
    exampleTranslation: 'Tôi muốn mang cà phê đi, làm ơn.'
  },
  receipt: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    example: 'Could I have the receipt, please?',
    exampleTranslation: 'Cho tôi xin biên lai thanh toán được không?'
  },
  pastry: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
    example: 'We have fresh blueberry pastries on display.',
    exampleTranslation: 'Chúng tôi có các loại bánh ngọt việt quất tươi mới trưng bày.'
  },

  // Hotel Check-in
  reservation: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80',
    example: 'I have a reservation under the name Tran for three nights.',
    exampleTranslation: 'Tôi có đặt phòng trước dưới tên Tran trong ba đêm.'
  },
  keycard: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&auto=format&fit=crop&q=80',
    example: 'Here is your keycard for room 402 on the fourth floor.',
    exampleTranslation: 'Đây là thẻ từ mở khóa phòng 402 ở tầng bốn của bạn.'
  },
  complimentary: {
    partOfSpeech: 'Tính từ (Adjective)',
    imageUrl: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=600&auto=format&fit=crop&q=80',
    example: 'Buffet breakfast is complimentary from 6:30 to 10:00 AM.',
    exampleTranslation: 'Bữa sáng buffet được phục vụ miễn phí từ 6:30 đến 10:00 sáng.'
  },
  'luggage storage': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1553531384-cc64ac80f931?w=600&auto=format&fit=crop&q=80',
    example: 'Can I leave my luggage in the storage until checkout?',
    exampleTranslation: 'Tôi có thể gửi hành lý tại kho lưu giữ đến lúc trả phòng không?'
  },
  'quiet room': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&auto=format&fit=crop&q=80',
    example: 'Could I please request a quiet room away from the elevator?',
    exampleTranslation: 'Tôi có thể yêu cầu một phòng yên tĩnh xa thang máy được không?'
  },

  // Airport Check-in
  'boarding pass': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
    example: 'Please present your boarding pass and passport at the gate.',
    exampleTranslation: 'Vui lòng xuất trình thẻ lên máy bay và hộ chiếu tại cổng.'
  },
  'carry-on bag': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=600&auto=format&fit=crop&q=80',
    example: 'Does this small backpack count as my carry-on bag?',
    exampleTranslation: 'Chiếc ba lô nhỏ này có được tính là hành lý xách tay không?'
  },
  'window seat': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1540339832862-474599807836?w=600&auto=format&fit=crop&q=80',
    example: 'I would prefer a window seat if one is available.',
    exampleTranslation: 'Tôi muốn chọn ghế cạnh cửa sổ nếu vẫn còn chỗ.'
  },
  'departure gate': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=600&auto=format&fit=crop&q=80',
    example: 'Your flight departs from Gate 24, boarding at 3:15 PM.',
    exampleTranslation: 'Chuyến bay của bạn khởi hành từ Cổng 24, lên máy bay lúc 3:15 chiều.'
  },
  overweight: {
    partOfSpeech: 'Tính từ (Adjective)',
    imageUrl: 'https://images.unsplash.com/photo-1581553680321-4fffae59fccd?w=600&auto=format&fit=crop&q=80',
    example: 'Your suitcase is slightly overweight by two kilograms.',
    exampleTranslation: 'Va-li của bạn bị vượt quá trọng lượng quy định hai ki-lô-gam.'
  },

  // Shopping
  'fitting room': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80',
    example: 'The fitting rooms are located right behind the cash register.',
    exampleTranslation: 'Phòng thử đồ nằm ngay phía sau quầy thu ngân.'
  },
  'try on': {
    partOfSpeech: 'Cụm động từ (Phrasal verb)',
    imageUrl: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80',
    example: 'Can I try on this beige trench coat in size medium?',
    exampleTranslation: 'Tôi có thể mặc thử chiếc áo khoác màu be này cỡ M không?'
  },
  'in stock': {
    partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&auto=format&fit=crop&q=80',
    example: 'Do you have this design in stock in dark navy?',
    exampleTranslation: 'Mẫu này cửa hàng còn sẵn màu xanh hải quân không?'
  },
  discount: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&auto=format&fit=crop&q=80',
    example: 'Is there any student discount applied at the checkout?',
    exampleTranslation: 'Quầy thanh toán có áp dụng giảm giá cho sinh viên không?'
  },
  'return policy': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&auto=format&fit=crop&q=80',
    example: 'What is your return policy if the item does not fit?',
    exampleTranslation: 'Chính sách đổi trả của cửa hàng như thế nào nếu mặc không vừa?'
  },

  // Restaurant
  appetizer: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=600&auto=format&fit=crop&q=80',
    example: 'We would love to start with the crispy calamari appetizer.',
    exampleTranslation: 'Chúng tôi muốn bắt đầu với món khai vị mực chiên giòn.'
  },
  "chef's special": {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80',
    example: 'What is the chef special dish recommended for tonight?',
    exampleTranslation: 'Món đặc biệt của bếp trưởng được gợi ý cho tối nay là gì?'
  },
  'allergic to': {
    partOfSpeech: 'Cụm tính từ (Adjective phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    example: 'My friend is severely allergic to peanuts and seafood.',
    exampleTranslation: 'Bạn của tôi bị dị ứng nặng với đậu phộng và hải sản.'
  },
  'split the bill': {
    partOfSpeech: 'Cụm động từ (Verb phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=600&auto=format&fit=crop&q=80',
    example: 'Could we please split the bill between two credit cards?',
    exampleTranslation: 'Chúng tôi có thể chia đôi hóa đơn thanh toán qua hai thẻ tín dụng không?'
  },
  'medium-rare': {
    partOfSpeech: 'Tính từ ghép (Compound adjective)',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    example: 'I would like my ribeye steak cooked medium-rare, please.',
    exampleTranslation: 'Tôi muốn phần bít tết thăn bò được nướng chín tái vừa.'
  },

  // Doctor
  symptoms: {
    partOfSpeech: 'Danh từ số nhiều (Plural noun)',
    imageUrl: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&auto=format&fit=crop&q=80',
    example: 'I have had flu-like symptoms including a fever and cough.',
    exampleTranslation: 'Tôi có các triệu chứng giống cảm cúm bao gồm sốt và ho.'
  },
  prescription: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80',
    example: 'You will need this prescription to collect your medicine.',
    exampleTranslation: 'Bạn sẽ cần đơn thuốc này để lấy thuốc tại quầy dược.'
  },
  dosage: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1550572017-4fcdbb59cc32?w=600&auto=format&fit=crop&q=80',
    example: 'The recommended dosage is one capsule after meals twice daily.',
    exampleTranslation: 'Liều lượng khuyến nghị là một viên sau bữa ăn, hai lần mỗi ngày.'
  },
  'sore throat': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=80',
    example: 'It hurts when I swallow because of my severe sore throat.',
    exampleTranslation: 'Tôi thấy đau khi nuốt vì bị viêm đau cổ họng nặng.'
  },
  'side effects': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
    example: 'Does this medication cause any drowsiness or side effects?',
    exampleTranslation: 'Loại thuốc này có gây buồn ngủ hay tác dụng phụ nào không?'
  },

  // Interview & Work
  'career highlight': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
    example: 'A major career highlight was leading the mobile app launch on time.',
    exampleTranslation: 'Điểm sáng lớn trong sự nghiệp là dẫn dắt ra mắt ứng dụng đúng hạn.'
  },
  'problem-solving': {
    partOfSpeech: 'Danh từ ghép (Compound noun)',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    example: 'My problem-solving skills helped reduce customer churn by 15%.',
    exampleTranslation: 'Kỹ năng giải quyết vấn đề giúp giảm tỷ lệ khách hàng rời bỏ đi 15%.'
  },
  'cross-functional team': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
    example: 'I collaborated closely with a cross-functional team of engineers and designers.',
    exampleTranslation: 'Tôi đã phối hợp chặt chẽ cùng đội ngũ liên phòng ban gồm kỹ sư và thiết kế.'
  },
  'meet the deadline': {
    partOfSpeech: 'Cụm động từ (Verb phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80',
    example: 'We worked efficiently under pressure to meet the tight deadline.',
    exampleTranslation: 'Chúng tôi làm việc hiệu quả dưới áp lực để kịp thời hạn gấp rút.'
  },
  'company culture': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80',
    example: 'Could you share how your company culture supports continuous learning?',
    exampleTranslation: 'Bạn có thể chia sẻ văn hóa công ty hỗ trợ học tập liên tục như thế nào không?'
  },
  'trade-off': {
    partOfSpeech: 'Danh từ ghép (Compound noun)',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
    example: 'We must evaluate the trade-offs between speed of delivery and code quality.',
    exampleTranslation: 'Chúng ta cần cân nhắc sự đánh đổi giữa tốc độ bàn giao và chất lượng mã nguồn.'
  },
  deliverables: {
    partOfSpeech: 'Danh từ số nhiều (Plural noun)',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    example: 'Let us prioritize the core deliverables for the initial release next month.',
    exampleTranslation: 'Hãy ưu tiên các sản phẩm bàn giao cốt lõi cho đợt phát hành đầu vào tháng tới.'
  },
  'phased rollout': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80',
    example: 'A phased rollout will mitigate risks while keeping stakeholders informed.',
    exampleTranslation: 'Việc triển khai theo từng giai đoạn sẽ giảm thiểu rủi ro và đảm bảo tiến độ.'
  },
  bandwidth: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80',
    example: 'Our development team lacks the bandwidth to take on extra items right now.',
    exampleTranslation: 'Nhóm phát triển hiện chưa đủ nguồn lực thời gian để nhận thêm đầu việc.'
  },
  stakeholders: {
    partOfSpeech: 'Danh từ số nhiều (Plural noun)',
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80',
    example: 'We need to align key stakeholders before committing to revised milestones.',
    exampleTranslation: 'Chúng ta cần thống nhất với các bên liên quan trước khi chốt mốc mới.'
  },

  // Taking a Taxi
  'taxi driver': {
    partOfSpeech: 'Cụm danh từ (Noun phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&auto=format&fit=crop&q=80',
    example: 'The taxi driver knew the fastest route to the hotel.',
    exampleTranslation: 'Tài xế taxi biết tuyến đường nhanh nhất để tới khách sạn.'
  },
  airport: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
    example: 'Could you take me to the airport, please?',
    exampleTranslation: 'Bạn có thể chở tôi đến sân bay được không?'
  },
  address: {
    partOfSpeech: 'Danh từ (Noun)',
    imageUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80',
    example: 'Here is the address on my phone.',
    exampleTranslation: 'Đây là địa chỉ trên điện thoại của tôi.'
  },
  'in a hurry': {
    partOfSpeech: 'Cụm giới từ (Prepositional phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=600&auto=format&fit=crop&q=80',
    example: 'I am in a hurry because my flight leaves in an hour.',
    exampleTranslation: 'Tôi đang vội vì chuyến bay của tôi sẽ cất cánh trong một giờ nữa.'
  },
  'drop off': {
    partOfSpeech: 'Cụm động từ (Phrasal verb)',
    imageUrl: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&auto=format&fit=crop&q=80',
    example: 'Can you drop me off right in front of the entrance?',
    exampleTranslation: 'Bạn có thể cho tôi xuống xe ngay trước cổng vào được không?'
  },
  'keep the change': {
    partOfSpeech: 'Cụm động từ (Verb phrase)',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80',
    example: 'Here is twenty dollars. Please keep the change.',
    exampleTranslation: 'Đây là hai mươi đô la. Bạn cứ giữ tiền thừa nhé.'
  }
};

export const getScenarioCoverImage = (scenario) => {
  if (scenario?.imageUrl || scenario?.image) {
    return scenario.imageUrl || scenario.image;
  }
  const titleLower = `${scenario?.title || ''} ${scenario?.slug || ''} ${scenario?.category || ''}`.toLowerCase();
  if (titleLower.includes('coffee') || titleLower.includes('cafe')) {
    return 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('taxi') || titleLower.includes('grab')) {
    return 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('train') || titleLower.includes('subway') || titleLower.includes('ticket')) {
    return 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('sim') || titleLower.includes('phone')) {
    return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('money') || titleLower.includes('exchange')) {
    return 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('immigration') || titleLower.includes('customs')) {
    return 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('airplane') || titleLower.includes('flight')) {
    return 'https://images.unsplash.com/photo-1540339832862-474599807836?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('hotel')) {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('direction')) {
    return 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('airport') || scenario?.category === 'Travel') {
    return 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('pharmacy') || titleLower.includes('medicine')) {
    return 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('weather')) {
    return 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('family') || titleLower.includes('sibling')) {
    return 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('shop') || titleLower.includes('cloth')) {
    return 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('restaurant') || titleLower.includes('dining')) {
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80';
  }
  if (titleLower.includes('doctor') || titleLower.includes('clinic')) {
    return 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80';
  }
  if (scenario?.category === 'Work' || titleLower.includes('interview') || titleLower.includes('project') || titleLower.includes('job')) {
    return 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80';
};

const getPatternsByScenario = (scenario) => {
  const titleLower = [scenario?.title, scenario?.titleVi, scenario?.aiRole, scenario?.slug]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (Array.isArray(scenario?.sentencePatterns) && scenario.sentencePatterns.length > 0) {
    return scenario.sentencePatterns.map((p) => {
      const sentence = p.sentence || p.example || p.pattern || '';
      const examples =
        Array.isArray(p.examples) && p.examples.length > 0
          ? p.examples
          : [
              {
                en: p.example || p.pattern || sentence,
                vi: p.translation || p.purposeVi || ''
              }
            ];
      const altWords = Array.isArray(p.alternativeWords) ? p.alternativeWords.filter(Boolean) : [];
      const firstExample = examples[0] || {};
      const applyTarget = p.applyTarget || firstExample.en || sentence;
      const defaultSwapGuide =
        altWords.length >= 2
          ? `${altWords.slice(0, 3).join(', ')}...`
          : p.changeablePart || 'Thay từ khóa trong mẫu câu theo đúng thông tin của bạn.';
      const defaultSwapGuideEn =
        altWords.length >= 2
          ? `${altWords.slice(0, 3).join(', ')}...`
          : p.changeablePartEn || 'Swap the key words in the sentence with your own details.';

      return {
        sentence,
        translation: p.translation || p.purposeVi || '',
        situation:
          p.situation ||
          p.memoryPromptVi ||
          'Bạn đang ở trong tình huống giao tiếp này và cần diễn đạt ý lịch sự với người đối diện.',
        situationEn:
          p.situationEn ||
          p.memoryPromptEn ||
          'You are in this conversation scenario and want to express your request naturally.',
        purpose: p.purposeVi || 'Giúp diễn đạt ý rõ ràng và lịch sự.',
        purposeEn: p.purposeEn || 'Express your intent clearly and politely.',
        whenToUse: p.whenToUse || 'Khi đến lượt bạn trả lời hoặc chủ động đưa ra yêu cầu.',
        whenToUseEn: p.whenToUseEn || 'When responding to prompts or making a polite request.',
        explanation:
          p.explanation ||
          p.purposeVi ||
          'Dùng khi bạn muốn diễn đạt ý này một cách tự nhiên và lịch sự trong hội thoại.',
        explanationEn:
          p.explanationEn ||
          p.purposeEn ||
          'Use this when you want to communicate this idea clearly and politely.',
        structure: p.structure || p.pattern,
        changeablePart: p.changeablePart || 'Thay phần trong ngoặc vuông [...] bằng thông tin của bạn.',
        changeablePartEn: p.changeablePartEn || 'Replace the bracketed [...] part with your own choice.',
        replaceableWords: Array.isArray(p.replaceableWords) && p.replaceableWords.length > 0 ? p.replaceableWords : altWords,
        swapGuide: p.swapGuide || defaultSwapGuide,
        swapGuideEn: p.swapGuideEn || defaultSwapGuideEn,
        applyPrompt:
          p.applyPrompt ||
          (firstExample.vi
            ? `Hãy thử nói câu tương tự cho ý: "${firstExample.vi}"`
            : 'Hãy thử thay một thông tin cá nhân của bạn và nói lại mẫu câu này.'),
        applyPromptEn:
          p.applyPromptEn ||
          (firstExample.en
            ? `Try saying this variation: "${firstExample.en}"`
            : 'Try adapting this sentence with your own detail and say it aloud.'),
        applyTarget,
        examples
      };
    });
  }

  if (titleLower.includes('taxi') || titleLower.includes('grab')) {
    return [
      {
        sentence: 'Where to?',
        translation: 'Bạn muốn đi đâu?',
        situation: 'Bạn vừa bước lên xe taxi hoặc Grab, tài xế quay lại chào và hỏi điểm đến của bạn.',
        situationEn: 'You just got into the taxi or Grab car, and the driver greets you to ask your destination.',
        purpose: 'Câu hỏi ngắn gọn, tự nhiên mà tài xế thường dùng để hỏi điểm đến.',
        purposeEn: 'A short, natural question drivers use to ask your destination.',
        whenToUse: 'Ngay khi hành khách vừa lên xe.',
        whenToUseEn: 'Right when the passenger gets into the car.',
        explanation: 'Tài xế dùng câu ngắn gọn này để hỏi bạn muốn đến địa điểm nào. Bạn có thể đáp lại bằng "To [địa điểm], please.".',
        explanationEn: 'Drivers use this brief phrase to ask where you are heading. You can reply with "To [place], please.".',
        structure: 'Where to? / Where are you heading?',
        changeablePart: 'Có thể nghe thấy dạng đầy đủ hơn như "Where would you like to go?".',
        changeablePartEn: 'You may also hear "Where are you heading?".',
        replaceableWords: ['Where to?', 'Where are you heading?', 'Where can I take you?'],
        swapGuide: 'Where to? → Where are you heading?',
        swapGuideEn: 'Where to? → Where are you heading?',
        applyPrompt: 'Bạn đóng vai tài xế và muốn hỏi ngắn gọn xem hành khách muốn đi đâu?',
        applyPromptEn: 'You are the driver and want to briefly ask the passenger where they are going.',
        applyTarget: 'Where to?',
        examples: [
          { en: 'Where to today?', vi: 'Hôm nay bạn đi đâu?' },
          { en: 'Where are you heading?', vi: 'Bạn đang đi đến đâu vậy?' }
        ]
      },
      {
        sentence: 'To the airport, please.',
        translation: 'Cho tôi đến sân bay nhé.',
        situation: 'Tài xế vừa hỏi điểm đến ("Where to?"). Bạn cần nói rõ địa điểm mình muốn tới.',
        situationEn: 'The driver just asked "Where to?". You need to state your destination clearly.',
        purpose: 'Nói điểm đến một cách ngắn gọn và lịch sự.',
        purposeEn: 'State your destination concisely and politely.',
        whenToUse: 'Ngay sau khi lên xe và tài xế hỏi điểm đến.',
        whenToUseEn: 'Right after getting in when the driver asks where to go.',
        explanation: 'Dùng cấu trúc "To [địa điểm], please." để báo nhanh địa điểm bạn muốn tài xế chở tới.',
        explanationEn: 'Use "To [destination], please." to clearly state where you want to go.',
        structure: 'To [Địa điểm], please.',
        changeablePart: 'Thay [Địa điểm] bằng the airport, the train station, downtown, my hotel...',
        changeablePartEn: 'Replace [destination] with the train station, downtown, or my hotel.',
        replaceableWords: ['the airport', 'the train station', 'downtown', 'the city center'],
        swapGuide: 'the airport → the train station hoặc downtown.',
        swapGuideEn: 'the airport → the train station or downtown.',
        applyPrompt: 'Bạn muốn nói tài xế chở mình đến nhà ga xe lửa?',
        applyPromptEn: 'You want to tell the driver to take you to the train station.',
        applyTarget: 'To the train station, please.',
        examples: [
          { en: 'To the train station, please.', vi: 'Cho tôi đến ga tàu nhé.' },
          { en: 'To the city center, please.', vi: 'Cho tôi vào trung tâm thành phố nhé.' }
        ]
      },
      {
        sentence: 'How long will it take?',
        translation: 'Chuyến đi sẽ mất bao lâu?',
        situation: 'Bạn đang hơi vội và muốn biết khoảng thời gian di chuyển đến nơi để kịp giờ hẹn.',
        situationEn: 'You are in a bit of a hurry and want to know how long the ride will take.',
        purpose: 'Hỏi thời gian di chuyển dự kiến từ điểm đón tới điểm đến.',
        purposeEn: 'Ask about the estimated travel time.',
        whenToUse: 'Sau khi báo điểm đến hoặc khi đường có dấu hiệu đông xe.',
        whenToUseEn: 'After giving your destination or when checking traffic timing.',
        explanation: 'Khi bạn muốn hỏi mất khoảng bao lâu để đi tới điểm đến (có thể nói thêm "I am in a hurry." nếu đang gấp).',
        explanationEn: 'Use this when asking how much time it will take to reach your destination.',
        structure: 'How long will it take [to get there]?',
        changeablePart: 'Có thể thêm "to get to the airport" để hỏi rõ địa điểm.',
        changeablePartEn: 'You can add "to get to the airport" at the end.',
        replaceableWords: ['How long', 'take', 'get there', 'the airport'],
        swapGuide: 'How long will it take? → How long will it take to get to the airport?',
        swapGuideEn: 'How long will it take? → How long will it take to get to the airport?',
        applyPrompt: 'Bạn muốn hỏi xem đi đến sân bay sẽ mất bao lâu?',
        applyPromptEn: 'You want to ask how long it will take to get to the airport.',
        applyTarget: 'How long will it take to get to the airport?',
        examples: [
          { en: 'How long will it take to get to the airport?', vi: 'Đi đến sân bay sẽ mất bao lâu?' },
          { en: 'I am in a hurry, how long will it take?', vi: 'Tôi đang vội, chuyến đi sẽ mất bao lâu?' }
        ]
      },
      {
        sentence: 'Can you take me to this address?',
        translation: 'Bạn có thể đưa tôi đến địa chỉ này không?',
        situation: 'Tên đường hơi khó phát âm, nên bạn mở bản đồ trên điện thoại để đưa tài xế xem địa chỉ cụ thể.',
        situationEn: 'The street name is hard to pronounce, so you show the address on your phone to the driver.',
        purpose: 'Yêu cầu tài xế đưa đến một địa chỉ cụ thể.',
        purposeEn: 'Ask the driver to take you to a specific address.',
        whenToUse: 'Khi đưa địa chỉ trên điện thoại hoặc mảnh giấy cho tài xế xem.',
        whenToUseEn: 'When showing a written address or map pin to the driver.',
        explanation: 'Dùng khi bạn muốn nhờ tài xế chở tới địa chỉ đang chỉ trên màn hình hoặc tên địa điểm cụ thể.',
        explanationEn: 'Use this polite request when showing an address or naming a specific destination.',
        structure: 'Can you take me to [Địa chỉ / Địa điểm]?',
        changeablePart: 'Thay "this address" bằng tên khách sạn, sân bay hoặc tên đường.',
        changeablePartEn: 'Replace "this address" with a hotel name, street, or landmark.',
        replaceableWords: ['this address', 'the airport', 'Central Hotel', 'the main entrance'],
        swapGuide: 'this address → Central Hotel hoặc the main entrance.',
        swapGuideEn: 'this address → Central Hotel or the main entrance.',
        applyPrompt: 'Bạn muốn nhờ tài xế chở mình tới khách sạn Central Hotel?',
        applyPromptEn: 'You want to ask the driver to take you to Central Hotel.',
        applyTarget: 'Can you take me to Central Hotel?',
        examples: [
          { en: 'Can you take me to Central Hotel?', vi: 'Bạn có thể chở tôi đến khách sạn Central không?' },
          { en: 'Can you take me to the airport?', vi: 'Bạn có thể chở tôi đến sân bay không?' }
        ]
      },
      {
        sentence: 'Can you drop me off here?',
        translation: 'Bạn có thể cho tôi xuống xe ở đây được không?',
        situation: 'Xe đã gần tới nơi và bạn thấy vị trí thuận tiện ngay phía trước nên muốn xin tài xế dừng lại.',
        situationEn: 'You are close to your destination and spot a convenient place to get out.',
        purpose: 'Yêu cầu tài xế dừng xe và cho xuống tại vị trí bạn chỉ.',
        purposeEn: 'Ask the driver to stop and let you get out.',
        whenToUse: 'Khi gần đến nơi và bạn muốn chỉ điểm dừng xe cụ thể.',
        whenToUseEn: 'When approaching your destination and pointing out a drop-off spot.',
        explanation: 'Dùng cụm động từ "drop (someone) off" để nhờ tài xế tấp lề cho xuống xe ngay tại chỗ hoặc trước cổng.',
        explanationEn: 'Use "drop me off" to politely tell the driver exactly where to pull over.',
        structure: 'Can you drop me off [Vị trí]?',
        changeablePart: 'Thay "here" bằng "at the corner", "in front of the entrance", "over there"...',
        changeablePartEn: 'Replace "here" with "at the corner" or "by the entrance".',
        replaceableWords: ['here', 'at the corner', 'by the entrance', 'right there'],
        swapGuide: 'here → at the corner hoặc by the entrance.',
        swapGuideEn: 'here → at the corner or by the entrance.',
        applyPrompt: 'Bạn muốn nhờ tài xế cho xuống xe ở góc đường phía trước?',
        applyPromptEn: 'You want to ask the driver to drop you off at the corner.',
        applyTarget: 'Can you drop me off at the corner?',
        examples: [
          { en: 'Can you drop me off at the corner?', vi: 'Bạn cho tôi xuống ở góc đường kia được không?' },
          { en: 'Can you drop me off by the entrance?', vi: 'Bạn cho tôi xuống ngay cổng vào được không?' }
        ]
      },
      {
        sentence: 'How much is it?',
        translation: 'Hết bao nhiêu tiền vậy ạ?',
        situation: 'Xe đã dừng tại điểm đến. Bạn chuẩn bị mở ví để hỏi giá cước chuyến đi và thanh toán.',
        situationEn: 'The car has stopped at your destination, and you are ready to ask for the fare.',
        purpose: 'Hỏi tổng số tiền cước cho chuyến đi.',
        purposeEn: 'Ask for the total fare for the ride.',
        whenToUse: 'Khi xe dừng lại và chuẩn bị trả tiền cho tài xế.',
        whenToUseEn: 'When the ride ends and you are ready to pay.',
        explanation: 'Câu hỏi đơn giản và thông dụng nhất để hỏi tổng chi phí chuyến xe trước khi trả tiền mặt hoặc thẻ.',
        explanationEn: 'The simplest and most common question to ask how much the taxi ride costs.',
        structure: 'How much is [it / the fare]?',
        changeablePart: 'Có thể dùng "How much is the fare?" hoặc "How much do I owe you?".',
        changeablePartEn: 'You can also say "How much is the fare?" or "How much do I owe you?".',
        replaceableWords: ['How much is it?', 'the fare', 'do I owe you'],
        swapGuide: 'How much is it? → How much is the fare?',
        swapGuideEn: 'How much is it? → How much is the fare?',
        applyPrompt: 'Bạn muốn hỏi tài xế xem tổng tiền cước chuyến đi là bao nhiêu?',
        applyPromptEn: 'You want to ask the driver how much the fare is.',
        applyTarget: 'How much is the fare?',
        examples: [
          { en: 'How much is the fare?', vi: 'Tiền cước chuyến đi là bao nhiêu ạ?' },
          { en: 'How much do I owe you?', vi: 'Tôi phải trả bạn bao nhiêu tiền?' }
        ]
      },
      {
        sentence: 'Keep the change.',
        translation: 'Bạn cứ giữ lấy tiền thừa nhé.',
        situation: 'Bạn đưa tiền mặt có giá trị lớn hơn một chút so với đồng hồ tính cước và muốn tặng phần tiền thừa cho tài xế.',
        situationEn: 'You hand over cash that is slightly more than the fare and want to tip the driver the rest.',
        purpose: 'Nói với tài xế giữ phần tiền thừa như tiền cảm ơn (tip).',
        purposeEn: 'Let the driver keep the remaining change as a tip.',
        whenToUse: 'Khi đưa tiền mặt thanh toán lúc xuống xe.',
        whenToUseEn: 'When paying with cash at the end of the ride.',
        explanation: 'Dùng câu này khi đưa tiền mặt và bạn không cần lấy lại tiền thối, có thể thêm "Thank you!" cho thân thiện.',
        explanationEn: 'Use this when paying with cash and telling the driver they do not need to give change back.',
        structure: '[Please] Keep the change.',
        changeablePart: 'Có thể thêm "Here you go." ở trước hoặc "Thank you." ở sau.',
        changeablePartEn: 'Optionally add "Here you go" before or "Thank you" after.',
        replaceableWords: ['Keep the change', 'Here you go', 'Please keep the change'],
        swapGuide: 'Keep the change. → Please keep the change. Thank you!',
        swapGuideEn: 'Keep the change. → Please keep the change. Thank you!',
        applyPrompt: 'Bạn đưa tiền cho tài xế và nói "Cảm ơn, bạn cứ giữ tiền thừa nhé."?',
        applyPromptEn: 'You hand the driver cash and say "Please keep the change.".',
        applyTarget: 'Please keep the change.',
        examples: [
          { en: 'Here you go. Keep the change.', vi: 'Của bạn đây. Cứ giữ tiền thừa nhé.' },
          { en: 'Please keep the change. Thank you!', vi: 'Bạn cứ giữ tiền thừa nhé. Cảm ơn nhiều!' }
        ]
      }
    ];
  }

  if (titleLower.includes('hotel') || titleLower.includes('khách sạn')) {
    return [
      {
        sentence: 'I have a reservation under the name Tran.',
        translation: 'Tôi có đặt phòng trước dưới tên Tran.',
        situation: 'Bạn vừa bước tới quầy lễ tân khách sạn để làm thủ tục nhận phòng và cần báo tên người đặt.',
        situationEn: 'You just arrived at the hotel front desk to check in and need to give your booking name.',
        purpose: 'Thông báo thông tin đặt phòng để nhân viên kiểm tra trên hệ thống.',
        purposeEn: 'Inform the receptionist of your booking name.',
        whenToUse: 'Ngay sau khi chào hỏi hoặc khi lễ tân hỏi tên đặt phòng.',
        whenToUseEn: 'Right after greeting or when asked for your reservation name.',
        explanation: 'Khi bạn muốn thông báo tên đã đặt phòng trước để lễ tân tra cứu trên hệ thống.',
        explanationEn: 'Use this when telling the receptionist the name under which you booked your room.',
        structure: 'I have a reservation under the name [Họ/Tên của bạn].',
        changeablePart: 'Thay [Họ/Tên của bạn] bằng tên dùng khi đặt phòng.',
        changeablePartEn: 'Replace [Họ/Tên của bạn] with your booking surname or full name.',
        replaceableWords: ['Tran', 'Nguyen', 'Sarah Lee', 'David'],
        swapGuide: 'Tran → Nguyen hoặc Sarah Lee.',
        swapGuideEn: 'Tran → Nguyen or Sarah Lee.',
        applyPrompt: 'Bạn muốn báo với lễ tân rằng bạn đặt phòng dưới tên Nguyen?',
        applyPromptEn: 'You want to tell the receptionist your reservation is under the name Nguyen.',
        applyTarget: 'I have a reservation under the name Nguyen.',
        examples: [
          { en: 'I have a reservation under the name Nguyen.', vi: 'Tôi có đặt phòng dưới tên Nguyen.' },
          { en: 'I have a reservation under the name Sarah Lee.', vi: 'Tôi có đặt phòng dưới tên Sarah Lee.' }
        ]
      },
      {
        sentence: 'Could I have a quiet room on a higher floor, please?',
        translation: 'Tôi có thể xin một phòng yên tĩnh ở tầng cao hơn được không?',
        situation: 'Bạn đang làm thủ tục nhận phòng và muốn xin một phòng yên tĩnh, tránh tiếng ồn hành lang hoặc thang máy.',
        situationEn: 'You are checking in and want to politely ask for a quieter room away from street noise.',
        purpose: 'Đề nghị lịch sự loại phòng hoặc vị trí phòng mong muốn.',
        purposeEn: 'Politely ask for your preferred room type or floor.',
        whenToUse: 'Khi lễ tân đang xử lý nhận phòng hoặc hỏi bạn có yêu cầu thêm gì không.',
        whenToUseEn: 'While the receptionist prepares your room.',
        explanation: 'Khi bạn muốn đề nghị lịch sự một loại phòng hoặc vị trí phòng phù hợp nhu cầu nghỉ ngơi.',
        explanationEn: 'Use this to politely request a specific room type or location at check-in.',
        structure: 'Could I have a [Tính từ + room / loại phòng], please?',
        changeablePart: 'Thay [Tính từ + room] bằng quiet room, twin room, room with a view...',
        changeablePartEn: 'Replace [room preference] with quiet room, double room, etc.',
        replaceableWords: ['quiet room', 'city view', 'away from the elevator', 'double room'],
        swapGuide: 'quiet room on a higher floor → room with a city view hoặc away from the elevator.',
        swapGuideEn: 'quiet room on a higher floor → room with a city view or away from the elevator.',
        applyPrompt: 'Bạn muốn xin một căn phòng có tầm nhìn ra thành phố?',
        applyPromptEn: 'You want to ask for a room with a city view.',
        applyTarget: 'Could I have a room with a city view, please?',
        examples: [
          { en: 'Could I have a room with a city view, please?', vi: 'Tôi có thể xin phòng có tầm nhìn ra thành phố không?' },
          { en: 'Could I have a room away from the elevator, please?', vi: 'Tôi có thể xin phòng xa thang máy được không?' }
        ]
      },
      {
        sentence: 'What time is breakfast served?',
        translation: 'Bữa sáng được phục vụ vào lúc mấy giờ?',
        situation: 'Bạn đã nhận chìa khóa phòng và muốn hỏi giờ phục vụ bữa sáng hoặc giờ trả phòng ngày mai.',
        situationEn: 'You got your keycard and want to check the breakfast schedule or checkout time.',
        purpose: 'Hỏi khung giờ phục vụ bữa sáng hoặc giờ nhận/trả phòng.',
        purposeEn: 'Ask about service hours at the hotel.',
        whenToUse: 'Sau khi hoàn tất thủ tục giấy tờ nhận phòng.',
        whenToUseEn: 'After completing check-in formalities.',
        explanation: 'Khi bạn muốn hỏi khung giờ mở cửa hoặc phục vụ của bữa ăn và tiện ích tại khách sạn.',
        explanationEn: 'Use this when asking about meal hours or hotel service schedules.',
        structure: 'What time is [Dịch vụ / Bữa ăn] served / open?',
        changeablePart: 'Thay [Dịch vụ / Bữa ăn] bằng breakfast, dinner, the gym, check-out...',
        changeablePartEn: 'Replace [service] with breakfast, room service, checkout, etc.',
        replaceableWords: ['breakfast', 'checkout', 'restaurant', 'gym'],
        swapGuide: 'breakfast served → checkout tomorrow hoặc the restaurant open.',
        swapGuideEn: 'breakfast served → checkout tomorrow or the restaurant open.',
        applyPrompt: 'Bạn muốn hỏi nhân viên xem ngày mai mấy giờ phải trả phòng?',
        applyPromptEn: 'You want to ask what time checkout is tomorrow.',
        applyTarget: 'What time is checkout tomorrow?',
        examples: [
          { en: 'What time is checkout tomorrow?', vi: 'Ngày mai giờ trả phòng là mấy giờ?' },
          { en: 'What time is the restaurant open?', vi: 'Nhà hàng mở cửa lúc mấy giờ?' }
        ]
      }
    ];
  }

  if (titleLower.includes('airport') || titleLower.includes('flight')) {
    return [
      {
        sentence: 'Here is my passport and booking confirmation.',
        translation: 'Đây là hộ chiếu và xác nhận đặt vé của tôi.',
        situation: 'Bạn đang đứng ở quầy check-in sân bay và nhân viên hãng hàng không yêu cầu kiểm tra giấy tờ.',
        situationEn: 'You are at the airport check-in counter and the airline agent asks for your documents.',
        purpose: 'Xuất trình giấy tờ tùy thân và thông tin chuyến bay cho nhân viên.',
        purposeEn: 'Hand over travel documents to the airline agent.',
        whenToUse: 'Khi nhân viên yêu cầu kiểm tra hộ chiếu và mã vé.',
        whenToUseEn: 'When asked for your passport and ticket.',
        explanation: 'Khi bạn trao giấy tờ tùy thân hoặc vé máy bay cho nhân viên kiểm tra.',
        explanationEn: 'Use this polite phrase when handing over your passport or travel documents.',
        structure: 'Here is my [Tên giấy tờ].',
        changeablePart: 'Thay [Tên giấy tờ] bằng passport, boarding pass, ID card...',
        changeablePartEn: 'Replace [document] with passport, ID, ticket...',
        replaceableWords: ['passport', 'booking confirmation', 'ticket', 'boarding pass'],
        swapGuide: 'booking confirmation → ticket hoặc boarding pass.',
        swapGuideEn: 'booking confirmation → ticket or boarding pass.',
        applyPrompt: 'Bạn muốn đưa thẻ lên máy bay của mình cho nhân viên cổng kiểm soát?',
        applyPromptEn: 'You want to hand your boarding pass to the gate agent.',
        applyTarget: 'Here is my boarding pass.',
        examples: [
          { en: 'Here is my passport and ticket.', vi: 'Đây là hộ chiếu và vé máy bay của tôi.' },
          { en: 'Here is my boarding pass.', vi: 'Đây là thẻ lên máy bay của tôi.' }
        ]
      },
      {
        sentence: 'I have one checked bag today.',
        translation: 'Hôm nay tôi có một kiện hành lý ký gửi.',
        situation: 'Nhân viên quầy thủ tục hỏi hôm nay bạn mang theo bao nhiêu kiện hành lý cần ký gửi.',
        situationEn: 'The check-in agent asks how many bags you are checking in for your flight today.',
        purpose: 'Thông báo số lượng hành lý ký gửi hoặc xách tay mang theo.',
        purposeEn: 'State how many bags you are checking in.',
        whenToUse: 'Khi nhân viên hỏi "How many bags are you checking today?".',
        whenToUseEn: 'When asked how many bags you want to check.',
        explanation: 'Khi bạn thông báo số lượng hành lý ký gửi hoặc xác nhận mình chỉ mang hành lý xách tay.',
        explanationEn: 'Use this when stating your checked baggage count or carry-on only.',
        structure: 'I have [Số lượng] checked bag(s) / carry-on bag.',
        changeablePart: 'Thay [Số lượng] bằng one, two hoặc thêm thông tin carry-on bag.',
        changeablePartEn: 'Replace [quantity] with one, two, or mention a carry-on.',
        replaceableWords: ['one', 'two', 'checked bag', 'carry-on bag'],
        swapGuide: 'one checked bag → two checked bags hoặc a carry-on bag.',
        swapGuideEn: 'one checked bag → two checked bags or a carry-on bag.',
        applyPrompt: 'Bạn muốn báo hôm nay bạn có hai kiện hành lý ký gửi?',
        applyPromptEn: 'You want to say you have two checked bags today.',
        applyTarget: 'I have two checked bags today.',
        examples: [
          { en: 'I have two checked bags today.', vi: 'Hôm nay tôi có hai kiện hành lý ký gửi.' },
          { en: 'I only have a carry-on bag today.', vi: 'Hôm nay tôi chỉ có hành lý xách tay thôi.' }
        ]
      },
      {
        sentence: "I'd prefer a window seat, please.",
        translation: 'Tôi muốn chọn ghế cạnh cửa sổ, làm ơn.',
        situation: 'Nhân viên hỏi bạn muốn ngồi ở vị trí nào trên máy bay trước khi in thẻ lên tàu.',
        situationEn: 'The check-in agent asks where you prefer to sit before printing your boarding pass.',
        purpose: 'Đưa ra yêu cầu về vị trí ghế ngồi mong muốn một cách lịch sự.',
        purposeEn: 'Politely state your seat preference.',
        whenToUse: 'Khi nhân viên hỏi bạn thích ngồi gần cửa sổ hay lối đi.',
        whenToUseEn: 'When asked whether you prefer a window or aisle seat.',
        explanation: 'Khi bạn muốn chọn lịch sự vị trí ghế ngồi ưa thích trên máy bay.',
        explanationEn: 'Use this to politely state which seat location you prefer.',
        structure: "I'd prefer a [Loại ghế], please.",
        changeablePart: 'Thay [Loại ghế] bằng window seat, aisle seat, front seat...',
        changeablePartEn: 'Replace [seat type] with window seat or aisle seat.',
        replaceableWords: ['window seat', 'aisle seat', 'seat near the front'],
        swapGuide: 'window seat → aisle seat hoặc seat near the front.',
        swapGuideEn: 'window seat → aisle seat or seat near the front.',
        applyPrompt: 'Bạn muốn xin một ghế ngồi gần lối đi để tiện đi lại?',
        applyPromptEn: 'You want to ask for an aisle seat.',
        applyTarget: "I'd prefer an aisle seat, please.",
        examples: [
          { en: "I'd prefer an aisle seat, please.", vi: 'Tôi muốn chọn ghế gần lối đi, làm ơn.' },
          { en: "I'd prefer a seat near the front, please.", vi: 'Tôi muốn chọn ghế gần phía trước, làm ơn.' }
        ]
      }
    ];
  }

  if (titleLower.includes('shop') || titleLower.includes('cloth')) {
    return [
      {
        sentence: 'Do you have this jacket in medium?',
        translation: 'Cửa hàng có chiếc áo khoác này size M không?',
        situation: 'Bạn đang tìm một chiếc áo khoác trong cửa hàng. Bạn đã tìm thấy mẫu áo mình thích nhưng chưa biết cửa hàng có size M hay không.',
        situationEn: 'You are looking for a jacket in a store. You found a style you like, but you are not sure if they have it in medium.',
        purpose: 'Hỏi nhân viên xem sản phẩm có còn kích cỡ hoặc màu sắc bạn cần không.',
        purposeEn: 'Ask if an item is available in your size or color.',
        whenToUse: 'Khi đã chọn được mẫu ưng ý nhưng chưa thấy size/màu phù hợp trên kệ.',
        whenToUseEn: 'When you want to check stock for another size or color.',
        explanation: 'Khi bạn muốn hỏi nhân viên xem một món đồ có kích cỡ hoặc màu sắc mình cần hay không.',
        explanationEn: 'Use this when asking a store clerk if an item is available in the size or color you need.',
        structure: 'Do you have this [Tên món đồ] in [Kích cỡ / Màu sắc]?',
        changeablePart: 'Thay [Tên món đồ] (shirt, sweater, jeans) và [Kích cỡ / Màu] (small, large, black).',
        changeablePartEn: 'Replace item name and size/color.',
        replaceableWords: ['jacket', 'medium', 'shirt', 'large', 'black'],
        swapGuide: 'jacket → shirt; medium → large hoặc black.',
        swapGuideEn: 'jacket → shirt; medium → large or black.',
        applyPrompt: 'Bạn muốn hỏi nhân viên xem chiếc áo sơ mi này có màu đen không?',
        applyPromptEn: 'You want to ask the store clerk if they have this shirt in black.',
        applyTarget: 'Do you have this shirt in black?',
        examples: [
          { en: 'Do you have this sweater in large?', vi: 'Bạn có chiếc áo len này cỡ lớn (L) không?' },
          { en: 'Do you have this shirt in black?', vi: 'Bạn có chiếc áo sơ mi này màu đen không?' }
        ]
      },
      {
        sentence: 'Where are the fitting rooms?',
        translation: 'Phòng thử đồ ở đâu vậy ạ?',
        situation: 'Bạn đã chọn được vài món quần áo ưng ý trên tay và muốn tìm phòng thay đồ để mặc thử trước khi mua.',
        situationEn: 'You picked out a few clothes and want to find the changing area to try them on.',
        purpose: 'Hỏi vị trí phòng thử đồ trong cửa hàng.',
        purposeEn: 'Ask for directions to the fitting room.',
        whenToUse: 'Sau khi cầm trang phục muốn mặc thử trên tay.',
        whenToUseEn: 'When you are ready to try on selected items.',
        explanation: 'Khi bạn muốn hỏi nhanh vị trí một khu vực trong cửa hàng như phòng thử đồ hoặc quầy thu ngân.',
        explanationEn: 'Use this to quickly ask where a specific area is inside a store.',
        structure: 'Where are the [Địa điểm / Khu vực]?',
        changeablePart: 'Thay [Địa điểm] bằng fitting rooms, cashiers, restrooms...',
        changeablePartEn: 'Replace [location] with fitting rooms, checkouts, etc.',
        replaceableWords: ['fitting rooms', 'checkout counter', 'restrooms'],
        swapGuide: 'fitting rooms → checkout counter hoặc restrooms.',
        swapGuideEn: 'fitting rooms → checkout counter or restrooms.',
        applyPrompt: 'Bạn đã chọn xong đồ và muốn hỏi quầy thanh toán ở đâu?',
        applyPromptEn: 'You are ready to pay and want to ask where the checkout counter is.',
        applyTarget: 'Where is the checkout counter?',
        examples: [
          { en: 'Can I try this on?', vi: 'Tôi có thể mặc thử cái này không?' },
          { en: 'Where is the checkout counter?', vi: 'Quầy thanh toán ở đâu vậy ạ?' }
        ]
      }
    ];
  }

  if (titleLower.includes('restaurant') || titleLower.includes('dining')) {
    return [
      {
        sentence: 'What do you recommend for tonight?',
        translation: 'Tối nay bạn gợi ý món nào ngon nhất?',
        situation: 'Bạn đang xem thực đơn tại nhà hàng nhưng có quá nhiều lựa chọn nên muốn nhờ nhân viên gợi ý món ngon.',
        situationEn: 'You are looking at the restaurant menu and want the server to recommend a good dish.',
        purpose: 'Nhờ phục vụ giới thiệu món đặc sản hoặc món được ưa chuộng.',
        purposeEn: 'Ask the server for food recommendations.',
        whenToUse: 'Khi nhân viên tới bàn chào và đưa thực đơn cho bạn.',
        whenToUseEn: 'When reviewing the menu with the waiter.',
        explanation: 'Khi bạn muốn nhờ nhân viên phục vụ giới thiệu món ăn nổi bật hoặc phù hợp với bữa ăn.',
        explanationEn: 'Use this when asking a server to suggest popular dishes on the menu.',
        structure: 'What do you recommend for [Bữa / Món]?',
        changeablePart: 'Thay [Bữa / Món] bằng appetizers, main course, dessert, tonight...',
        changeablePartEn: 'Replace with appetizers, mains, drinks, etc.',
        replaceableWords: ['tonight', 'an appetizer', 'dessert', 'the main course'],
        swapGuide: 'tonight → an appetizer hoặc dessert.',
        swapGuideEn: 'tonight → an appetizer or dessert.',
        applyPrompt: 'Bạn muốn nhờ nhân viên gợi ý một món khai vị ngon?',
        applyPromptEn: 'You want to ask the server to recommend an appetizer.',
        applyTarget: 'What do you recommend for an appetizer?',
        examples: [
          { en: 'What do you recommend for an appetizer?', vi: 'Bạn gợi ý món khai vị nào ngon?' },
          { en: 'What is the chef special tonight?', vi: 'Món đặc biệt của đầu bếp tối nay là gì?' }
        ]
      },
      {
        sentence: 'Could we have the bill, please?',
        translation: 'Cho chúng tôi xin hóa đơn tính tiền nhé.',
        situation: 'Bạn và bạn bè đã dùng bữa xong và muốn gọi nhân viên mang hóa đơn ra để thanh toán.',
        situationEn: 'You and your friends finished eating and want to ask the server for the check.',
        purpose: 'Yêu cầu nhân viên mang hóa đơn ra bàn một cách lịch sự.',
        purposeEn: 'Politely ask for the check.',
        whenToUse: 'Khi bạn sẵn sàng thanh toán và kết thúc bữa ăn.',
        whenToUseEn: 'When you are ready to pay.',
        explanation: 'Khi bạn muốn yêu cầu nhân viên phục vụ mang thêm thứ gì đó hoặc tính tiền một cách lịch sự.',
        explanationEn: 'Use this polite structure to ask for the bill or extra items at your table.',
        structure: 'Could we have the [Yêu cầu], please?',
        changeablePart: 'Thay [Yêu cầu] bằng bill, check, menu, some water...',
        changeablePartEn: 'Replace with bill, check, receipt, etc.',
        replaceableWords: ['bill', 'some water', 'menu', 'split the bill'],
        swapGuide: 'the bill → some water hoặc split the bill.',
        swapGuideEn: 'the bill → some water or split the bill.',
        applyPrompt: 'Bạn muốn xin nhân viên phục vụ thêm một ít nước lọc cho bàn của mình?',
        applyPromptEn: 'You want to politely ask the server for some water.',
        applyTarget: 'Could we have some water, please?',
        examples: [
          { en: 'Could we split the bill, please?', vi: 'Chúng tôi có thể chia đôi hóa đơn không?' },
          { en: 'Could we have some water, please?', vi: 'Cho chúng tôi thêm chút nước lọc được không?' }
        ]
      }
    ];
  }

  if (titleLower.includes('doctor') || titleLower.includes('clinic')) {
    return [
      {
        sentence: "I've had a sore throat and fever for three days.",
        translation: 'Tôi bị đau họng và sốt suốt ba ngày nay rồi.',
        situation: 'Bạn vừa vào phòng khám và bác sĩ hỏi xem bạn đang gặp triệu chứng gì và kéo dài bao lâu.',
        situationEn: 'You just entered the clinic and the doctor asks what symptoms you have and how long they lasted.',
        purpose: 'Mô tả rõ ràng triệu chứng và khoảng thời gian mắc bệnh.',
        purposeEn: 'Describe symptoms and duration accurately.',
        whenToUse: 'Ngay đầu buổi khám khi bác sĩ hỏi "What brings you here today?".',
        whenToUseEn: 'When asked what symptoms you have been experiencing.',
        explanation: 'Khi bạn muốn kể với bác sĩ triệu chứng bệnh bắt đầu từ trước và vẫn kéo dài đến hiện tại.',
        explanationEn: 'Use this when describing symptoms that started earlier and are still continuing.',
        structure: "I've had [Triệu chứng] for [Khoảng thời gian].",
        changeablePart: 'Thay [Triệu chứng] (a cough, a headache, a fever) và [Khoảng thời gian] (two days, a week).',
        changeablePartEn: 'Replace [symptoms] and [duration].',
        replaceableWords: ['a sore throat', 'a cough', 'a headache', 'two days', 'three days'],
        swapGuide: 'a sore throat and fever → a cough; three days → two days.',
        swapGuideEn: 'a sore throat and fever → a cough; three days → two days.',
        applyPrompt: 'Bạn muốn nói với bác sĩ rằng bạn bị ho hai ngày nay rồi?',
        applyPromptEn: 'You want to tell the doctor that you have had a cough for two days.',
        applyTarget: "I've had a cough for two days.",
        examples: [
          { en: "I've had a bad headache since yesterday.", vi: 'Tôi bị đau đầu dữ dội từ hôm qua.' },
          { en: "I've had a cough for two days.", vi: 'Tôi bị ho hai ngày nay rồi.' }
        ]
      },
      {
        sentence: 'How often should I take this medicine?',
        translation: 'Tôi nên uống loại thuốc này mấy lần mỗi ngày?',
        situation: 'Bác sĩ vừa kê đơn thuốc cho bạn và bạn muốn hỏi kỹ tần suất hoặc thời điểm uống thuốc an toàn.',
        situationEn: 'The doctor just wrote your prescription and you want to clarify how often to take the medicine.',
        purpose: 'Hỏi rõ liều lượng và cách dùng thuốc an toàn.',
        purposeEn: 'Clarify medication dosage and schedule.',
        whenToUse: 'Cuối buổi khám sau khi bác sĩ kê toa.',
        whenToUseEn: 'Before leaving the clinic with your prescription.',
        explanation: 'Khi bạn cần hỏi bác sĩ hoặc dược sĩ về liều dùng, số lần uống hoặc lưu ý khi dùng thuốc.',
        explanationEn: 'Use this to ask a doctor or pharmacist about dosage frequency and instructions.',
        structure: 'How often should I take [Loại thuốc]?',
        changeablePart: 'Thay [Loại thuốc] bằng these pills, this medicine, these tablets...',
        changeablePartEn: 'Replace with these pills, this syrup, etc.',
        replaceableWords: ['this medicine', 'these pills', 'after meals'],
        swapGuide: 'How often → Should I; this medicine → these pills.',
        swapGuideEn: 'How often → Should I; this medicine → these pills.',
        applyPrompt: 'Bạn muốn hỏi bác sĩ xem có nên uống những viên thuốc này sau khi ăn không?',
        applyPromptEn: 'You want to ask if you should take these pills after meals.',
        applyTarget: 'Should I take these pills after meals?',
        examples: [
          { en: 'Should I take these pills after meals?', vi: 'Tôi có nên uống thuốc này sau khi ăn không?' },
          { en: 'Are there any side effects?', vi: 'Thuốc này có tác dụng phụ nào không?' }
        ]
      }
    ];
  }

  if (titleLower.includes('interview') || titleLower.includes('project') || titleLower.includes('work')) {
    return [
      {
        sentence: 'My key strength is solving complex problems efficiently.',
        translation: 'Thế mạnh cốt lõi của tôi là giải quyết các vấn đề phức tạp hiệu quả.',
        situation: 'Nhà tuyển dụng hỏi bạn điểm mạnh nổi bật nhất của bạn trong công việc là gì.',
        situationEn: 'The interviewer asks you about your strongest professional skill for the role.',
        purpose: 'Trình bày điểm mạnh cá nhân một cách chuyên nghiệp, thuyết phục.',
        purposeEn: 'Present professional strengths clearly.',
        whenToUse: 'Khi nhà tuyển dụng hỏi về năng lực hoặc thế mạnh nổi bật.',
        whenToUseEn: 'When asked about your strengths or background.',
        explanation: 'Khi bạn muốn nêu bật một kỹ năng thế mạnh của bản thân bằng cụm danh động từ (V-ing) chuyên nghiệp.',
        explanationEn: 'Use this professional pattern followed by a verb-ing phrase to highlight a key strength.',
        structure: 'My key strength is [Kỹ năng / Cụm V-ing].',
        changeablePart: 'Thay [Kỹ năng] bằng leading cross-functional teams, managing tight deadlines...',
        changeablePartEn: 'Replace with your core skills.',
        replaceableWords: ['solving complex problems', 'meeting tight deadlines', 'collaborating across teams'],
        swapGuide: 'solving complex problems efficiently → meeting tight deadlines hoặc collaborating across teams.',
        swapGuideEn: 'solving complex problems efficiently → meeting tight deadlines or collaborating across teams.',
        applyPrompt: 'Bạn muốn nói thế mạnh của bạn là hoàn thành công việc đúng thời hạn?',
        applyPromptEn: 'You want to say your key strength is meeting tight deadlines.',
        applyTarget: 'My key strength is meeting tight deadlines.',
        examples: [
          { en: 'My key strength is meeting tight deadlines.', vi: 'Thế mạnh của tôi là hoàn thành công việc đúng thời hạn.' },
          { en: 'My key strength is collaborating across teams.', vi: 'Thế mạnh của tôi là phối hợp hiệu quả giữa các nhóm.' }
        ]
      },
      {
        sentence: 'I propose a phased rollout to manage the trade-offs.',
        translation: 'Tôi đề xuất triển khai theo từng giai đoạn để cân đối nguồn lực.',
        situation: 'Trong cuộc họp dự án, nhóm đang phân vân cách triển khai sao cho an toàn mà vẫn kịp tiến độ.',
        situationEn: 'In a project meeting, your team is debating how to launch safely without missing deadlines.',
        purpose: 'Đưa ra giải pháp mang tính xây dựng và thỏa thuận chuyên nghiệp.',
        purposeEn: 'Propose constructive solutions in a business discussion.',
        whenToUse: 'Khi cần thương lượng phạm vi công việc và mốc thời gian.',
        whenToUseEn: 'When negotiating timelines or scope changes.',
        explanation: 'Khi bạn muốn đề xuất một giải pháp cụ thể kèm mục tiêu rõ ràng trước đồng nghiệp hoặc cấp trên.',
        explanationEn: 'Use this when proposing an actionable plan with a clear goal in a meeting.',
        structure: 'I propose [Giải pháp] to [Mục tiêu].',
        changeablePart: 'Thay [Giải pháp] và [Mục tiêu] theo tình huống thực tế của dự án.',
        changeablePartEn: 'Replace [solution] and [goal] with project specifics.',
        replaceableWords: ['a phased rollout', 'prioritizing core deliverables', 'first'],
        swapGuide: 'a phased rollout to manage the trade-offs → prioritizing the core deliverables first.',
        swapGuideEn: 'a phased rollout to manage the trade-offs → prioritizing the core deliverables first.',
        applyPrompt: 'Bạn muốn đề xuất ưu tiên các hạng mục cốt lõi trước?',
        applyPromptEn: 'You want to propose prioritizing the core deliverables first.',
        applyTarget: 'I propose prioritizing the core deliverables first.',
        examples: [
          { en: 'I propose prioritizing the core deliverables first.', vi: 'Tôi đề xuất ưu tiên các hạng mục cốt lõi trước.' },
          { en: 'Let us align key stakeholders before Friday.', vi: 'Hãy thống nhất với các bên liên quan trước thứ Sáu.' }
        ]
      }
    ];
  }

  // Mặc định: Ordering Coffee
  return [
    {
      sentence: "I'd like a latte, please.",
      translation: 'Tôi muốn một ly latte, làm ơn.',
      situation: 'Bạn đang đứng trước quầy gọi đồ uống tại quán cà phê và nhân viên pha chế hỏi bạn muốn dùng món gì hôm nay.',
      situationEn: 'You are at the coffee shop counter and the barista asks what you would like to order.',
      purpose: 'Dùng để yêu cầu gọi một món đồ uống một cách lịch sự.',
      purposeEn: 'Used to politely order a drink or item.',
      whenToUse: 'Khi nhân viên pha chế hỏi bạn muốn dùng gì hôm nay.',
      whenToUseEn: 'When the barista asks what you would like to order.',
      explanation: 'Khi bạn muốn gọi một món đồ uống hoặc đồ ăn tại quán một cách lịch sự, tự nhiên.',
      explanationEn: 'Use this polite expression whenever ordering a drink or food item at a café.',
      structure: "I'd like + [Tên món] + please.",
      changeablePart: 'Thay [Tên món] bằng đồ uống bất kỳ bạn thích (a cappuccino, an iced tea, an iced latte...).',
      changeablePartEn: 'Replace [Tên món] with any drink name such as a cappuccino or an iced tea.',
      replaceableWords: ['a latte', 'a cappuccino', 'an iced tea', 'an iced latte'],
      swapGuide: 'a latte → a cappuccino hoặc an iced tea.',
      swapGuideEn: 'a latte → a cappuccino or an iced tea.',
      applyPrompt: 'Bạn muốn gọi một ly trà đá tại quầy pha chế?',
      applyPromptEn: 'You want to order an iced tea at the counter.',
      applyTarget: "I'd like an iced tea, please.",
      examples: [
        { en: "I'd like a cappuccino, please.", vi: 'Tôi muốn một ly cappuccino, làm ơn.' },
        { en: "I'd like an iced tea, please.", vi: 'Tôi muốn một ly trà đá, làm ơn.' }
      ]
    },
    {
      sentence: 'Can I have oat milk, please?',
      translation: 'Tôi có thể dùng sữa yến mạch được không?',
      situation: 'Sau khi chọn món cà phê, bạn muốn dặn nhân viên đổi sang sữa yến mạch hoặc giảm đá cho ly nước của mình.',
      situationEn: 'After ordering your coffee, you want to customize it with oat milk or light ice.',
      purpose: 'Yêu cầu thêm tùy chọn sữa, đá hoặc đường một cách tự nhiên.',
      purposeEn: 'Politely ask for an ingredient customization or add-on.',
      whenToUse: 'Sau khi gọi tên đồ uống chính hoặc khi nhân viên hỏi tùy chọn sữa.',
      whenToUseEn: 'Right after ordering your main drink or when asked about milk options.',
      explanation: 'Khi bạn muốn yêu cầu thêm tùy chọn về sữa, lượng đá, độ ngọt hoặc xin hóa đơn.',
      explanationEn: 'Use this when asking for drink customizations like milk alternatives, ice, or a receipt.',
      structure: 'Can I have + [Tùy chọn / Món thêm] + please?',
      changeablePart: 'Thay [Tùy chọn / Món thêm] bằng oat milk, light ice, less sugar...',
      changeablePartEn: 'Replace [option] with oat milk, light ice, less sugar...',
      replaceableWords: ['oat milk', 'light ice', 'less sugar', 'the receipt'],
      swapGuide: 'oat milk → light ice hoặc the receipt.',
      swapGuideEn: 'oat milk → light ice or the receipt.',
      applyPrompt: 'Bạn muốn dặn nhân viên pha chế cho ít đá hơn?',
      applyPromptEn: 'You want to ask the barista for light ice in your drink.',
      applyTarget: 'Can I have light ice, please?',
      examples: [
        { en: 'Can I have light ice, please?', vi: 'Cho tôi ít đá nhé, làm ơn.' },
        { en: 'Can I have the receipt, please?', vi: 'Cho tôi xin hóa đơn được không?' }
      ]
    },
    {
      sentence: 'To go, please.',
      translation: 'Cho tôi mang đi nhé.',
      situation: 'Nhân viên hỏi bạn muốn uống tại quán hay mang đi ("For here or to go?").',
      situationEn: 'The barista asks whether you want your drink for here or to go.',
      purpose: 'Trả lời ngắn gọn, tự nhiên hình thức nhận đồ uống.',
      purposeEn: 'Answer concisely whether your order is dine-in or takeaway.',
      whenToUse: 'Khi nhân viên hỏi "For here or to go?".',
      whenToUseEn: 'When asked "For here or to go?".',
      explanation: 'Khi bạn muốn trả lời ngắn gọn với nhân viên là bạn dùng tại chỗ hay mang đi.',
      explanationEn: 'Use this short, natural reply to say whether you are dining in or taking away.',
      structure: '[For here / To go], please.',
      changeablePart: 'Chọn "For here" (uống tại quán) hoặc "To go" (mang đi).',
      changeablePartEn: 'Choose "For here" or "To go".',
      replaceableWords: ['To go', 'For here'],
      swapGuide: 'To go → For here.',
      swapGuideEn: 'To go → For here.',
      applyPrompt: 'Hôm nay bạn muốn ngồi lại uống cà phê ngay tại quán?',
      applyPromptEn: 'You want to tell the barista you will drink it here at the café.',
      applyTarget: 'For here, please.',
      examples: [
        { en: 'For here, please.', vi: 'Tôi dùng tại quán ạ.' },
        { en: 'To go, please.', vi: 'Tôi mang đi, cảm ơn.' }
      ]
    },
    {
      sentence: 'No, thank you.',
      translation: 'Không, cảm ơn bạn.',
      situation: 'Nhân viên gợi ý bạn mua thêm bánh ngọt hoặc nâng cỡ ly, nhưng bạn chỉ muốn gọi đúng ly cà phê vừa chọn.',
      situationEn: 'The barista offers a pastry or size upgrade, and you want to politely decline.',
      purpose: 'Từ chối lời mời chào thêm một cách lịch sự và tự nhiên.',
      purposeEn: 'Politely decline extra items or upsells.',
      whenToUse: 'Khi nhân viên hỏi "Would you like any pastry with that?".',
      whenToUseEn: 'When asked "Anything else today?".',
      explanation: 'Khi bạn muốn từ chối lịch sự món gọi thêm mà vẫn giữ thái độ thân thiện.',
      explanationEn: 'Use this polite phrase to decline extra suggestions naturally.',
      structure: 'No, thank you. [Gọi thêm: Just the coffee, please.]',
      changeablePart: 'Có thể thêm cụm xác nhận ngắn như "Just the drink" hoặc "That is all".',
      changeablePartEn: 'Optionally add "That is all" or "Just the drink".',
      replaceableWords: ['No, thank you', 'That is all', 'Just the iced latte'],
      swapGuide: 'No, thank you. → No, thank you. That is all.',
      swapGuideEn: 'No, thank you. → No, thank you. That is all.',
      applyPrompt: 'Bạn muốn từ chối lịch sự và báo rằng mình chỉ gọi vậy thôi?',
      applyPromptEn: 'You want to politely say no and add "That is all".',
      applyTarget: 'No, thank you. That is all.',
      examples: [
        { en: 'No, thank you. That is all.', vi: 'Không, cảm ơn. Chỉ vậy thôi ạ.' },
        { en: 'No, thank you. Just the iced latte.', vi: 'Không, cảm ơn. Chỉ ly latte đá thôi.' }
      ]
    }
  ];
};

/**
 * Chuẩn hóa toàn bộ nội dung học tập (Flashcard Từ vựng + Mẫu câu) cho bất kỳ tình huống nào
 */
export const getScenarioJourneyContent = (scenario) => {
  const scenarioCover = getScenarioCoverImage(scenario);
  const rawVocabs = Array.isArray(scenario?.sampleVocabularies) ? scenario.sampleVocabularies : [];

  const defaultCoffeeVocabs = [
    {
      wordOrPhrase: 'iced latte',
      phonetic: '/ˌaɪst ˈlɑːteɪ/',
      meaning: 'Cà phê latte kèm đá lạnh',
      exampleSentence: "I'd like a medium iced latte, please."
    },
    {
      wordOrPhrase: 'oat milk',
      phonetic: '/oʊt mɪlk/',
      meaning: 'Sữa yến mạch (thay thế sữa bò)',
      exampleSentence: 'Can I have oat milk instead of regular milk?'
    },
    {
      wordOrPhrase: 'to go',
      phonetic: '/tə ɡoʊ/',
      meaning: 'Mang đi / Mang về',
      exampleSentence: "I'd like my coffee to go, please."
    },
    {
      wordOrPhrase: 'receipt',
      phonetic: '/rɪˈsiːt/',
      meaning: 'Biên lai / Hóa đơn thanh toán',
      exampleSentence: 'Could I have the receipt, please?'
    },
    {
      wordOrPhrase: 'pastry',
      phonetic: '/ˈpeɪstri/',
      meaning: 'Bánh ngọt ăn kèm đồ uống',
      exampleSentence: 'We have fresh blueberry pastries on display.'
    }
  ];

  const sourceVocabs = rawVocabs.length > 0 ? rawVocabs.slice(0, 8) : defaultCoffeeVocabs;

  const vocabularies = sourceVocabs.map((v) => {
    const word = (v.wordOrPhrase || v.word || '').trim();
    const lookup = WORD_DICTIONARY[word.toLowerCase()] || {};

    return {
      word,
      partOfSpeech:
        v.partOfSpeech ||
        lookup.partOfSpeech ||
        (word.includes(' ') ? 'Cụm từ (Phrase)' : 'Từ vựng (Word)'),
      phonetic: v.phonetic || '',
      meaning: v.meaning || '',
      imageUrl: v.imageUrl || lookup.imageUrl || scenarioCover,
      example: v.exampleSentence || v.example || lookup.example || `I'd like ${word}, please.`,
      exampleTranslation:
        v.exampleTranslation ||
        lookup.exampleTranslation ||
        (v.meaning ? `Câu ví dụ áp dụng "${word}" (${v.meaning}).` : `Ví dụ giao tiếp sử dụng "${word}".`)
    };
  });

  const patterns = getPatternsByScenario(scenario);

  return {
    vocabularies,
    patterns,
    communicationTips: Array.isArray(scenario?.communicationTips) ? scenario.communicationTips : [],
    scenarioCover
  };
};
