import mongoose from "mongoose";

const storyCommentSchema = new mongoose.Schema({
    story: { type: mongoose.Schema.Types.ObjectId, ref: 'Story', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'StoryComment', default: null },
    replies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'StoryComment' }],
    createdAt: { type: Date, default: Date.now }
});

export const StoryComment = mongoose.model('StoryComment', storyCommentSchema);