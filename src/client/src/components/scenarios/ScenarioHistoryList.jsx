import React from 'react';
import {
  History,
  Trash2,
  MessageSquare,
  Clock,
  Award,
  RotateCcw,
  FileText,
  Play,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ScenarioHistoryList({
  historyItems,
  onClearAll,
  onDeleteItem,
  onReplay,
  onViewSession
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  if (!historyItems || historyItems.length === 0) {
    return (
      <div className="p-12 text-center bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
          <History className="w-7 h-7" />
        </div>
        <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
          {isEnMode ? 'No practice sessions in history yet' : 'Chưa có phiên luyện tập nào trong lịch sử'}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
          {isEnMode
            ? 'Choose any speaking scenario and start chatting with the AI to save your progress and scores here!'
            : 'Hãy chọn một chủ đề giao tiếp bất kỳ và bắt đầu trò chuyện với AI để lưu trữ tiến độ và điểm số của bạn tại đây!'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 overflow-hidden shadow-xs">
      {/* Header Lịch sử */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-black text-sm uppercase tracking-wider text-gray-900 dark:text-white">
            {isEnMode ? `Practice History (${historyItems.length})` : `Lịch sử luyện tập (${historyItems.length})`}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-xl transition flex items-center space-x-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{isEnMode ? 'Clear all history' : 'Xóa toàn bộ lịch sử'}</span>
        </button>
      </div>

      {/* Danh sách các phiên */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700/70">
        {historyItems.map((item) => {
          const isCompleted = item.status === 'completed' || item.score !== null;

          return (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-750/30 transition"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xl">{item.scenarioIcon || '💬'}</span>
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">
                    {item.scenarioTitle}
                  </h4>
                  {item.cefrLevel && (
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {item.cefrLevel}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                      isCompleted
                        ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                    }`}
                  >
                    {isCompleted
                      ? isEnMode
                        ? 'Completed'
                        : 'Đã hoàn thành'
                      : isEnMode
                      ? 'In Progress'
                      : 'Đang học dở'}
                  </span>
                </div>

                {/* Metadata phiên */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-500" />
                    <span>
                      {item.messageCount || 0} {isEnMode ? 'messages' : 'lượt thoại'}
                    </span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{item.timeFormatted}</span>
                  </span>
                  <span>•</span>
                  <span
                    className={`flex items-center space-x-1 font-bold ${
                      item.score
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {item.score ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {isEnMode ? `Score: ${item.score}/100` : `Điểm: ${item.score}/100`}
                        </span>
                      </>
                    ) : (
                      <>
                        <Award className="w-3.5 h-3.5" />
                        <span>{isEnMode ? 'Not scored yet' : 'Chưa chấm điểm'}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
                {onViewSession && (
                  <button
                    type="button"
                    onClick={() => onViewSession(item)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                      isCompleted
                        ? 'bg-gray-900 text-white hover:bg-gray-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isEnMode ? 'View Evaluation' : 'Xem đánh giá'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{isEnMode ? 'Continue' : 'Tiếp tục'}</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onReplay(item)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 hover:bg-emerald-100 transition flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEnMode ? 'Practice Again' : 'Luyện mới'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="p-2 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title={isEnMode ? 'Delete this session' : 'Xóa phiên này'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

