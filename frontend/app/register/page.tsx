'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../../utils/api';

export default function Register() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await apiClient('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });
            localStorage.setItem('token', data.token);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Registration gateway failure.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen px-4 bg-slate-950">
            <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
                <h2 className="text-3xl font-extrabold text-center bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent mb-2">Create Account</h2>
                <p className="text-sm text-slate-400 text-center mb-6">Initialize secure travel planning vault credentials</p>
                {error && <div className="p-3 mb-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
                        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 text-sm transition" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Secure Password</label>
                        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 text-sm transition" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full p-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/50 text-white text-sm font-bold transition shadow-lg shadow-indigo-600/20">
                        {loading ? 'Registering Credentials...' : 'Register Secure Profile'}
                    </button>
                </form>
                <p className="text-xs text-slate-400 text-center mt-6">Already registered? <Link href="/login" className="text-indigo-400 hover:underline">Sign In</Link></p>
            </div>
        </div>
    );
}