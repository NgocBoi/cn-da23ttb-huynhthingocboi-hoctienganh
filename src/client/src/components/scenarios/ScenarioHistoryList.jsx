import React from 'react';
import { History, Trash2, MessageSquare, Clock, Award, RotateCcw, ArrowRight } from 'lucide-react';

export default function ScenarioHistoryList({ historyItems, onClearAll, onDeleteItem, onReplay }) {
  if (!historyItems || historyItems.length === 0) {
    return (
      <div className="p-12 text-center bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-600 dark:text-primary-400 mx-auto">
          <History className="w-7 h-7" />
        </div>
        <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
          Chưa có phiên luyện tập nào trong lịch sử
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
          Hãy chọn một chủ đề giao tiếp bất kỳ và bắt đầu trò chuyện với AI để lưu trữ tiến độ và điểm số của bạn tại đây!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 overflow-hidden shadow-sm">
      {/* Header Lịch sử */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <History className="w-5 h-5 text-primary-600" />
          <h3 className="font-black text-sm uppercase tracking-wider text-gray-900 dark:text-white">
            Lịch sử luyện tập ({historyItems.length})
          </h3>
        </div>

        <button
          onClick={onClearAll}
          className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-xl transition flex items-center space-x-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Xóa hết</span>
        </button>
      </div>

      {/* Danh sách các phiên */}
      <div className="divide-y divide-gray-100 dark:divide-gray-700/70">
        {historyItems.map((item) => (
          <div
            key={item.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-750/30 transition"
          >
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{item.scenarioIcon || '💬'}</span>
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">
                  {item.scenarioTitle}
                </h4>
                {item.cefrLevel && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800">
                    {item.cefrLevel}
                  </span>
                )}
              </div>

              {/* Metadata phiên */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center space-x-1">
                  <MessageSquare className="w-3.5 h-3.5 text-sky-500" />
                  <span>{item.messageCount || 0} tin nhắn</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>{item.timeFormatted}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold">
                  <Award className="w-3.5 h-3.5" />
                  <span>Điểm: {item.score ? `${item.score}/100` : 'Chưa chấm'}</span>
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
              <button
                onClick={() => onReplay(item)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 hover:bg-primary-100 transition flex items-center space-x-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Luyện lại</span>
              </button>
              <button
                onClick={() => onDeleteItem(item.id)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                title="Xóa phiên này"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

