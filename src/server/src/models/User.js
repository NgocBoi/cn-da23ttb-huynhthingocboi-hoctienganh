const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    avatar: { type: String, default: '' },
    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1'],
      default: 'A1',
    },
    goal: {
      type: String,
      enum: ['interview', 'travel', 'business', 'daily'],
      default: 'daily',
    },
    language: {
      type: String,
      enum: ['vi', 'en'],
      default: 'vi',
    },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    lastStudyDate: { type: Date, default: null },
    totalSessions: { type: Number, default: 0 },
    totalMinutes: { type: Number, default: 0 },
    badges: [{ type: String }],
    completedScenarios: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scenario' }],
    roadmap: {
      currentWeek: { type: Number, default: 1 },
      targetDate: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
