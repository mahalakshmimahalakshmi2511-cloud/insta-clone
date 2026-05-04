import mongoose from "mongoose";

const storyHighlightSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    coverImage: { type: String, required: true }, // First story image as cover
    stories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Story' }],
    createdAt: { type: Date, default: Date.now }
});

export const StoryHighlight = mongoose.model('StoryHighlight', storyHighlightSchema);