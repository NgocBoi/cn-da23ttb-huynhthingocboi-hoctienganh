import mongoose from 'mongoose';

const adminAuditLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    actorEmail: {
      type: String,
      required: true,
      trim: true
    },
    actorName: {
      type: String,
      default: '',
      trim: true
    },
    action: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    targetType: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    targetId: {
      type: String,
      default: '',
      index: true
    },
    targetLabel: {
      type: String,
      default: '',
      trim: true
    },
    summary: {
      type: String,
      required: true,
      trim: true
    },
    changes: {
      before: {
        type: mongoose.Schema.Types.Mixed,
        default: null
      },
      after: {
        type: mongoose.Schema.Types.Mixed,
        default: null
      }
    },
    metadata: {
      ip: { type: String, default: '' },
      userAgent: { type: String, default: '' }
    }
  },
  {
    timestamps: true
  }
);

adminAuditLogSchema.index({ createdAt: -1 });
adminAuditLogSchema.index({ action: 1, createdAt: -1 });
adminAuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

export const AdminAuditLog = mongoose.model('AdminAuditLog', adminAuditLogSchema);
export default AdminAuditLog;
