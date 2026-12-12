/**
 * Quản lý lưu và khôi phục trạng thái học tập khi người học thoát giữa chừng.
 * Lưu trữ đồng bộ theo userId + scenarioId/slug để khi quay lại học tiếp ngay đúng bước đang dừng.
 */

const STORAGE_KEY = 'speaking_ai_learning_progress_v2';
const HISTORY_STORAGE_KEY = 'speaking_ai_scenario_history';

const getUserKey = (user) => user?._id || user?.id || user?.email || 'guest';

const getScenarioKeys = (scenario) => {
  if (!scenario) return [];
  const keys = [];
  if (scenario._id) keys.push(String(scenario._id));
  if (scenario.slug) keys.push(String(scenario.slug).toLowerCase());
  if (scenario.title) keys.push(String(scenario.title).toLowerCase().trim());
  return [...new Set(keys)];
};

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const writeStore = (store) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
};

/**
 * Chuẩn hóa tên giai đoạn về 4 bước mới: 'vocab' | 'patterns' | 'guided' | 'report'
 */
export const normalizePhase = (phase) => {
  if (phase === 'patterns' || phase === 'warmup') return 'patterns';
  if (phase === 'guided' || phase === 'surprise') return 'guided';
  if (phase === 'report' || phase === 'completed') return 'report';
  return 'vocab';
};

export const getPhaseLabel = (phase, isEnMode = false) => {
  const norm = normalizePhase(phase);
  if (norm === 'vocab') return isEnMode ? 'Learn Vocabulary' : 'Học từ vựng';
  if (norm === 'patterns') return isEnMode ? 'Sentence Patterns' : 'Học mẫu câu';
  if (norm === 'guided') return isEnMode ? 'AI Conversation' : 'Hội thoại với AI';
  return isEnMode ? 'Summary & Feedback' : 'Phản hồi & Tổng kết';
};

/**
 * Lưu tiến trình hiện tại của một chủ đề
 */
export const saveScenarioProgress = (user, scenario, patch = {}) => {
  const userKey = getUserKey(user);
  const scenarioKeys = getScenarioKeys(scenario);
  if (scenarioKeys.length === 0 && !patch.sessionId) return null;

  const store = readStore();
  // Tìm entry cũ theo bất kỳ khóa nào trùng (id, slug, title, hoặc sessionId)
  let existingKey = null;
  for (const k of Object.keys(store)) {
    if (!k.startsWith(`${userKey}::`)) continue;
    const item = store[k];
    if (
      (patch.sessionId && item.sessionId === patch.sessionId) ||
      scenarioKeys.some(
        (sk) =>
          sk === String(item.scenarioId) ||
          sk === String(item.scenarioSlug).toLowerCase() ||
          sk === String(item.scenarioTitle).toLowerCase()
      )
    ) {
      existingKey = k;
      break;
    }
  }

  const primaryKey = existingKey || `${userKey}::${scenarioKeys[0] || patch.sessionId}`;
  const prev = store[primaryKey] || {};

  const merged = {
    ...prev,
    scenarioId: scenario?._id || prev.scenarioId || patch.scenarioId || null,
    scenarioSlug: scenario?.slug || prev.scenarioSlug || patch.scenarioSlug || '',
    scenarioTitle: scenario?.title || prev.scenarioTitle || patch.scenarioTitle || '',
    scenarioTitleVi: scenario?.titleVi || prev.scenarioTitleVi || patch.scenarioTitleVi || '',
    cefrLevel: scenario?.cefrLevel || prev.cefrLevel || 'A1',
    currentPhase: normalizePhase(patch.currentPhase || prev.currentPhase || 'vocab'),
    viewedVocabWords: Array.isArray(patch.viewedVocabWords)
      ? patch.viewedVocabWords
      : prev.viewedVocabWords || [],
    currentVocabIndex:
      typeof patch.currentVocabIndex === 'number'
        ? patch.currentVocabIndex
        : prev.currentVocabIndex || 0,
    learnedPatterns: Array.isArray(patch.learnedPatterns)
      ? patch.learnedPatterns
      : prev.learnedPatterns || [],
    currentPatternIndex:
      typeof patch.currentPatternIndex === 'number'
        ? patch.currentPatternIndex
        : prev.currentPatternIndex || 0,
    messages: Array.isArray(patch.messages) ? patch.messages : prev.messages || [],
    completedObjectives: Array.isArray(patch.completedObjectives)
      ? patch.completedObjectives
      : prev.completedObjectives || [],
    sessionId: patch.sessionId || prev.sessionId || null,
    status: patch.status || prev.status || 'in_progress',
    updatedAt: new Date().toISOString()
  };

  store[primaryKey] = merged;
  writeStore(store);

  // Đồng bộ nhanh danh sách lịch sử ở ScenariosPage
  if (merged.sessionId) {
    try {
      const rawHist = localStorage.getItem(HISTORY_STORAGE_KEY);
      const hist = rawHist ? JSON.parse(rawHist) : [];
      if (Array.isArray(hist)) {
        const idx = hist.findIndex((h) => h.id === merged.sessionId);
        const histEntry = {
          id: merged.sessionId,
          scenarioId: merged.scenarioId || merged.scenarioSlug,
          scenarioTitle: merged.scenarioTitle,
          scenarioIcon: scenario?.icon || '💬',
          cefrLevel: merged.cefrLevel,
          messageCount: merged.messages.length,
          score: merged.status === 'completed' ? hist[idx]?.score || 85 : null,
          status: merged.status,
          currentPhase: merged.currentPhase,
          timeFormatted: new Date().toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        if (idx >= 0) {
          hist[idx] = { ...hist[idx], ...histEntry };
        } else {
          hist.unshift(histEntry);
        }
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(hist.slice(0, 30)));
      }
    } catch {
      // ignore
    }
  }

  return merged;
};

/**
 * Lấy trạng thái đang học dở của một chủ đề
 */
export const getScenarioProgress = (user, scenario) => {
  if (!scenario) return null;
  const userKey = getUserKey(user);
  const scenarioKeys = getScenarioKeys(scenario);
  const store = readStore();

  let bestMatch = null;
  Object.keys(store).forEach((k) => {
    if (!k.startsWith(`${userKey}::`)) return;
    const item = store[k];
    if (item.status === 'completed') return;
    const isMatched = scenarioKeys.some(
      (sk) =>
        sk === String(item.scenarioId) ||
        sk === String(item.scenarioSlug).toLowerCase() ||
        sk === String(item.scenarioTitle).toLowerCase()
    );
    if (isMatched) {
      if (!bestMatch || new Date(item.updatedAt) > new Date(bestMatch.updatedAt)) {
        bestMatch = item;
      }
    }
  });

  return bestMatch;
};

/**
 * Lấy trạng thái đã lưu theo sessionId
 */
export const getProgressBySessionId = (user, sessionId) => {
  if (!sessionId) return null;
  const userKey = getUserKey(user);
  const store = readStore();

  for (const k of Object.keys(store)) {
    if (!k.startsWith(`${userKey}::`)) continue;
    const item = store[k];
    if (item.sessionId === sessionId) {
      return item;
    }
  }
  return null;
};

/**
 * Xóa trạng thái học dở (khi hoàn thành hoặc người dùng chọn học lại từ đầu)
 */
export const clearScenarioProgress = (user, scenarioOrSessionId) => {
  const userKey = getUserKey(user);
  const store = readStore();
  const isString = typeof scenarioOrSessionId === 'string';
  const scenarioKeys = isString ? [] : getScenarioKeys(scenarioOrSessionId);

  let changed = false;
  Object.keys(store).forEach((k) => {
    if (!k.startsWith(`${userKey}::`)) return;
    const item = store[k];
    if (isString && item.sessionId === scenarioOrSessionId) {
      delete store[k];
      changed = true;
    } else if (
      scenarioKeys.some(
        (sk) =>
          sk === String(item.scenarioId) ||
          sk === String(item.scenarioSlug).toLowerCase() ||
          sk === String(item.scenarioTitle).toLowerCase()
      )
    ) {
      delete store[k];
      changed = true;
    }
  });

  if (changed) writeStore(store);
};
