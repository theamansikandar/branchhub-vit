import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { 
    doc, 
    collection, 
    addDoc, 
    query, 
    onSnapshot,
    serverTimestamp,
    updateDoc,
    arrayUnion,
    arrayRemove
} from 'firebase/firestore';

const UpvoteIcon = ({ filled }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" className={filled ? "text-green-500" : "text-gray-400 group-hover:text-green-500"} />
    </svg>
);

const DownvoteIcon = ({ filled }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" className={filled ? "text-red-500" : "text-gray-400 group-hover:text-red-500"} />
    </svg>
);

const Post = ({ post, currentUser }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [showComments, setShowComments] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const postRef = doc(db, "posts", post.id);

    useEffect(() => {
        if (!showComments) return;
        const commentsQuery = query(collection(db, `posts/${post.id}/comments`));
        const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
            const commentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            commentsData.sort((a,b) => a.createdAt?.seconds - b.createdAt?.seconds);
            setComments(commentsData);
        });
        return () => unsubscribe();
    }, [post.id, showComments]);

    const handleVote = async (type) => {
        if (!currentUser) return;
        const userId = currentUser.uid;
        const isUpvoted = post.upvotes?.includes(userId);
        const isDownvoted = post.downvotes?.includes(userId);

        if (type === 'up') {
            await updateDoc(postRef, {
                upvotes: isUpvoted ? arrayRemove(userId) : arrayUnion(userId),
                downvotes: isDownvoted ? arrayRemove(userId) : post.downvotes || []
            });
        } else if (type === 'down') {
            await updateDoc(postRef, {
                downvotes: isDownvoted ? arrayRemove(userId) : arrayUnion(userId),
                upvotes: isUpvoted ? arrayRemove(userId) : post.upvotes || []
            });
        }
    };
    
    const handleAddComment = async (e) => {
        e.preventDefault();
        if (newComment.trim() === "" || !currentUser) return;
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, `posts/${post.id}/comments`), {
                text: newComment,
                authorId: currentUser.uid,
                authorName: currentUser.displayName || "Anonymous",
                createdAt: serverTimestamp()
            });
            setNewComment("");
        } catch (error) {
            console.error("Error adding comment: ", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const voteCount = (post.upvotes?.length || 0) - (post.downvotes?.length || 0);

    return (
        <div className="bg-white p-5 rounded-lg shadow-md mb-4 border border-gray-200 transition-shadow duration-300 hover:shadow-lg">
            <div className="flex items-start space-x-4">
                <div className="flex flex-col items-center">
                    <button onClick={() => handleVote('up')} className="p-1 rounded-full group">
                        <UpvoteIcon filled={post.upvotes?.includes(currentUser?.uid)} />
                    </button>
                    <span className="font-bold text-lg text-gray-800 my-1">{voteCount}</span>
                    <button onClick={() => handleVote('down')} className="p-1 rounded-full group">
                         <DownvoteIcon filled={post.downvotes?.includes(currentUser?.uid)} />
                    </button>
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-2">Posted by <span className="font-semibold text-gray-700">{post.authorName}</span> • {post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleString() : 'Just now'}</p>
                    <p className="text-gray-800 text-base">{post.content}</p>
                </div>
            </div>
             <div className="mt-4 pl-14">
                <button onClick={() => setShowComments(!showComments)} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                    {showComments ? 'Hide' : 'Show'} Comments ({comments.length})
                </button>
                {showComments && (
                    <div className="mt-4">
                        <div className="space-y-3">
                            {comments.map(comment => (
                                <div key={comment.id} className="text-sm bg-gray-50 p-3 rounded-lg border">
                                    <p className="font-semibold text-gray-900">{comment.authorName}</p>
                                    <p className="text-gray-700">{comment.text}</p>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddComment} className="mt-4 flex space-x-2">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button type="submit" disabled={isSubmitting} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
                                {isSubmitting ? '...' : 'Post'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Post;