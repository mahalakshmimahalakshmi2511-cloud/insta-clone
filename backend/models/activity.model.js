import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
    type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    comment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' },
}, { timestamps: true });

export const Activity = mongoose.model('Activity', activitySchema);
