import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// Import the components
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import RegistrationForm from './components/RegistrationForm';
import Logo from './components/Logo';

function App() {
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                const userRef = doc(db, "users", currentUser.uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    setUserData(userSnap.data());
                } else {
                    setUserData(null); // Explicitly set to null if no data
                }
                setUser(currentUser);
            } else {
                setUser(null);
                setUserData(null);
            }
            setAuthLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out: ", error);
        }
    };

    // Show a loading screen while checking authentication
    if (authLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                 <div className="flex items-center space-x-3">
                    <Logo />
                    <p className="text-xl font-semibold text-gray-700">Loading BranchHub...</p>
                </div>
            </div>
        );
    }
    
    // Logic to decide which component to show
    if (user) {
        if (userData) {
            return <Dashboard user={user} userData={userData} onLogout={handleLogout} />;
        } else {
            return <RegistrationForm user={user} onRegistrationComplete={setUserData} />;
        }
    } else {
        return <AuthPage onAuthSuccess={(authedUser) => setUser(authedUser)} />;
    }
}

export default App;