import { Activity } from '../models/activity.model.js';
import { User } from '../models/user.model.js';

export const getUserActivity = async (req, res) => {
    try {
        const userId = req.id;

        const activities = await Activity.find({ targetUser: userId })
            .populate('actor', 'username profilePicture')
            .populate('post', 'image caption')
            .populate('comment', 'text')
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json({
            activities,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: 'Error fetching activity',
            success: false
        });
    }
};

export const logActivity = async (type, actorId, targetUserId, postId = null, commentId = null) => {
    try {
        await Activity.create({
            type,
            actor: actorId,
            targetUser: targetUserId,
            post: postId,
            comment: commentId
        });
    } catch (error) {
        console.log('Error logging activity:', error);
    }
};
