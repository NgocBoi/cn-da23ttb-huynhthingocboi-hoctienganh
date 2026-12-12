import { AdminAuditLog } from '../models/AdminAuditLog.js';

const SENSITIVE_KEYS = new Set(['passwordHash', 'password', 'token', '__v']);

export const sanitizeAuditSnapshot = (value) => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((item) => sanitizeAuditSnapshot(item));
  if (typeof value === 'object') {
    if (typeof value.toHexString === 'function') {
      return value.toHexString();
    }
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(key)) continue;
      clean[key] = sanitizeAuditSnapshot(val);
    }
    return clean;
  }
  return value;
};

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Ghi nhận một thao tác quản trị vào nhật ký hệ thống (Audit Log).
 */
export const recordAdminAction = async ({
  actor,
  req,
  action,
  targetType,
  targetId = '',
  targetLabel = '',
  summary,
  before = null,
  after = null
}) => {
  if (!actor?._id) return null;

  return await AdminAuditLog.create({
    actorId: actor._id,
    actorEmail: actor.email || 'unknown@admin',
    actorName: actor.fullName || '',
    action,
    targetType,
    targetId: targetId ? String(targetId) : '',
    targetLabel: targetLabel || '',
    summary,
    changes: {
      before: sanitizeAuditSnapshot(before),
      after: sanitizeAuditSnapshot(after)
    },
    metadata: {
      ip: req?.ip || req?.headers?.['x-forwarded-for'] || '',
      userAgent: req?.headers?.['user-agent'] || ''
    }
  });
};

/**
 * Truy vấn danh sách nhật ký quản trị có phân trang và bộ lọc.
 */
export const listAuditLogs = async ({
  page = 1,
  limit = 20,
  action = '',
  targetType = '',
  search = '',
  startDate = '',
  endDate = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const filter = {};
  if (action) filter.action = String(action).trim();
  if (targetType) filter.targetType = String(targetType).trim();

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      const start = new Date(`${startDate}T00:00:00.000+07:00`);
      if (!Number.isNaN(start.getTime())) filter.createdAt.$gte = start;
    }
    if (endDate) {
      const end = new Date(`${endDate}T23:59:59.999+07:00`);
      if (!Number.isNaN(end.getTime())) filter.createdAt.$lte = end;
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    filter.$or = [
      { actorEmail: regex },
      { actorName: regex },
      { targetLabel: regex },
      { summary: regex },
      { action: regex }
    ];
  }

  const [items, total, distinctActions, distinctTargetTypes] = await Promise.all([
    AdminAuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    AdminAuditLog.countDocuments(filter),
    AdminAuditLog.distinct('action'),
    AdminAuditLog.distinct('targetType')
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    },
    facets: {
      actions: distinctActions.sort(),
      targetTypes: distinctTargetTypes.sort()
    }
  };
};
