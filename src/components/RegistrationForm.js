import React, { useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import Logo from './Logo';

const VALID_BRANCH_CODES = ["BCE", "BME", "BEE", "MBT", "MEC", "ECE", "CSE", "EVE", "CHE", "CEN", "IT", "EEE"];

const getBranchFromRegNo = (regNo) => {    
    if (!regNo || typeof regNo !== 'string' || regNo.length < 7) return null;
    const branch = regNo.substring(2, 5).toUpperCase();
    return VALID_BRANCH_CODES.includes(branch) ? branch : null;
};

const RegistrationForm = ({ user, onRegistrationComplete }) => {
    const [regNo, setRegNo] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        if (!displayName.trim()) {
            setError('Please enter your name.');
            setIsLoading(false);
            return;
        }

        const branch = getBranchFromRegNo(regNo);
        if (!branch) {
            setError('Invalid VIT Registration Number format. Example: 23BCE1234');
            setIsLoading(false);
            return;
        }

        try {
            await updateProfile(auth.currentUser, { displayName });
            
            const userRef = doc(db, "users", user.uid);
            const userData = {
                uid: user.uid,
                email: user.email,
                displayName: displayName,
                regNo: regNo.toUpperCase(),
                branch: branch,
            };
            await setDoc(userRef, userData);
            
            onRegistrationComplete(userData);

        } catch (err) {
            console.error("Error during registration info submission: ", err);
            setError('Failed to save information. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <Logo />
                    <h2 className="mt-4 text-2xl font-bold text-center text-gray-800">One Last Step!</h2>
                    <p className="text-center text-gray-600">Provide your name and VIT Registration Number to join your branch community.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                     <div>
                        <label htmlFor="displayName" className="text-sm font-medium text-gray-700">Full Name</label>
                        <input
                            id="displayName"
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            required
                            className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Your Name"
                        />
                    </div>
                    <div>
                        <label htmlFor="regNo" className="text-sm font-medium text-gray-700">Registration Number</label>
                        <input
                            id="regNo"
                            type="text"
                            value={regNo}
                            onChange={(e) => setRegNo(e.target.value)}
                            required
                            className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 23BCE1234"
                        />
                    </div>
                    {error && <p className="text-sm text-red-600 bg-red-100 p-3 rounded-lg">{error}</p>}
                    <div>
                        <button type="submit" disabled={isLoading} className="w-full py-3 px-4 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
                            {isLoading ? 'Saving...' : 'Complete Registration'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default RegistrationForm;