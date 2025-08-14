import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { 
    collection, 
    addDoc, 
    query, 
    where, 
    onSnapshot,
    serverTimestamp
} from 'firebase/firestore';
import Logo from './Logo';
import Post from './Post';

const Dashboard = ({ user, userData, onLogout }) => {
    const [posts, setPosts] = useState([]);
    const [newPostContent, setNewPostContent] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const userBranch = useMemo(() => userData?.branch, [userData]);

    useEffect(() => {
        if (!userBranch) return;
        
        setIsLoading(true);
        const postsQuery = query(collection(db, "posts"), where("branch", "==", userBranch));
        
        const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
            const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            postsData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setPosts(postsData);
            setIsLoading(false);
        }, (err) => {
            console.error("Error fetching posts:", err);
            setError("Could not load posts. Please try again later.");
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [userBranch]);

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (newPostContent.trim() === "" || !user) return;
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, "posts"), {
                content: newPostContent,
                branch: userBranch,
                authorId: user.uid,
                authorName: user.displayName || "Anonymous User",
                createdAt: serverTimestamp(),
                upvotes: [],
                downvotes: []
            });
            setNewPostContent("");
        } catch (err) {
            console.error("Error creating post:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            <header className="bg-white shadow-sm sticky top-0 z-10 border-b">
                <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <Logo />
                        <h1 className="text-2xl font-bold text-gray-800">BranchHub</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-700 hidden sm:block">Welcome, {user.displayName || 'User'}!</span>
                        <span className="inline-block bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
                            {userBranch} Branch
                        </span>
                        <button onClick={onLogout} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 text-sm">
                            Logout
                        </button>
                    </div>
                </nav>
            </header>

            <main className="container mx-auto px-6 py-8">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
                        <h2 className="text-xl font-semibold mb-4 text-gray-800">Create a new post</h2>
                        <form onSubmit={handleCreatePost}>
                            <textarea
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                placeholder={`What's on your mind, ${userBranch}? Ask a doubt, share a resource...`}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                rows="4"
                            ></textarea>
                            <button type="submit" disabled={isSubmitting} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:bg-blue-300">
                                {isSubmitting ? 'Posting...' : 'Post to Community'}
                            </button>
                        </form>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Community Feed</h2>
                    {isLoading && <p className="text-center text-gray-500 py-4">Loading posts...</p>}
                    {error && <p className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</p>}
                    {!isLoading && posts.length === 0 && (
                        <div className="text-center bg-white p-8 rounded-lg shadow-md border">
                            <h3 className="text-lg font-semibold text-gray-700">It's quiet in here...</h3>
                            <p className="text-gray-500 mt-2">Be the first to start a conversation in the {userBranch} branch!</p>
                        </div>
                    )}
                    <div className="space-y-4">
                        {posts.map(post => (
                            <Post key={post.id} post={post} currentUser={user} />
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;