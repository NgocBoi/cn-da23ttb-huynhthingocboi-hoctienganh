import mongoose from 'mongoose';

const dictionaryDefinitionSchema = new mongoose.Schema(
  {
    partOfSpeech: { type: String, trim: true, default: '' },
    definition: { type: String, trim: true, default: '' },
    example: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const tatoebaExampleSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: '' },
    vi: { type: String, trim: true, default: '' },
    source: { type: String, trim: true, default: 'Tatoeba' }
  },
  { _id: false }
);

const dictionaryCacheSchema = new mongoose.Schema(
  {
    word: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phonetic: {
      type: String,
      trim: true,
      default: ''
    },
    audioUrl: {
      type: String,
      trim: true,
      default: ''
    },
    partOfSpeech: {
      type: String,
      trim: true,
      default: ''
    },
    meaningVi: {
      type: String,
      trim: true,
      default: ''
    },
    definitions: {
      type: [dictionaryDefinitionSchema],
      default: []
    },
    tatoebaExamples: {
      type: [tatoebaExampleSchema],
      default: []
    },
    sources: {
      type: [String],
      default: []
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
      expires: 2592000 // 30 days TTL
    }
  },
  {
    timestamps: true
  }
);

export const DictionaryCache = mongoose.model('DictionaryCache', dictionaryCacheSchema);
export default DictionaryCache;
