import mongoose from "mongoose";

const storySchema = new mongoose.Schema({
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    image: { type: String, required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'StoryComment' }],
    createdAt: { type: Date, default: Date.now, expires: 86400 } // TTL index: auto-delete after 24H (86400s)
});

export const Story = mongoose.model('Story', storySchema);
