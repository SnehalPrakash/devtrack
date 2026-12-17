import mongoose from 'mongoose';

export const ISSUE_STATUSES = ['todo', 'in_progress', 'in_review', 'done'];
export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const issueSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    issueNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'todo',
      index: true,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: 'medium',
      index: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

issueSchema.index({ project: 1, issueNumber: 1 }, { unique: true });

export const Issue = mongoose.model('Issue', issueSchema);
