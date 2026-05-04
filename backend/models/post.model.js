import mongoose from "mongoose";
const postSchema = new mongoose.Schema({
    caption: { type: String, default: '' },
    image: { type: String, required: true },
    mediaType: { type: String, enum: ['image', 'video', 'audio'], default: 'image' },

    audio: { type: String }, // optional (image kooda audio attach panna)
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
    isReel: { type: Boolean, default: false },
    
    // Share/repost fields
    originalPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },
    sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    shares: [{ 
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        sharedAt: { type: Date, default: Date.now }
    }],
}, { timestamps: true });
export const Post = mongoose.model('Post', postSchema);