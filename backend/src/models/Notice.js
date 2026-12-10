import mongoose from 'mongoose';
import softDeletePlugin from '../utils/softDelete.js';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    body: { type: String, trim: true, maxlength: 2000 },
    type: { type: String, enum: ['notice', 'holiday'], default: 'notice' },
    startDate: { type: Date, required: [true, 'Date is required'] },
    // Last day, for holidays spanning several days
    endDate: { type: Date },
    // Empty = the whole school
    classes: [{ type: String, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

noticeSchema.index({ startDate: -1 });
noticeSchema.plugin(softDeletePlugin);

export default mongoose.model('Notice', noticeSchema);
