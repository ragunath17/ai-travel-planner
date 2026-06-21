'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../utils/api';
import { Plus, Trash2, CloudSun, LogOut, Plane, Briefcase, Sparkles, Building2, Landmark } from 'lucide-react';

interface Activity {
    _id?: string;
    title: string;
    description: string;
    estimatedCostUSD: number;
    timeOfDay: string;
}

interface ItineraryDay {
    dayNumber: number;
    activities: Activity[];
}

interface Hotel {
    name: string;
    tier: string;
    estimatedCostNightUSD: number;
    rating: string;
}

interface PackingItem {
    _id: string;
    item: string;
    category: 'Documents' | 'Clothing' | 'Gear' | 'Other';
    isPacked: boolean;
}

interface Trip {
    _id: string;
    destination: string;
    durationDays: number;
    budgetTier: 'Low' | 'Medium' | 'High';
    interests: string[];
    itinerary: ItineraryDay[];
    hotels: Hotel[];
    estimatedBudget: {
        transport: number;
        accommodation: number;
        food: number;
        activities: number;
        total: number;
    };
    packingList: PackingItem[];
}

export default function Dashboard() {
    const router = useRouter();

    const [trips, setTrips] = useState<Trip[]>([]);
    const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [destination, setDestination] = useState('');
    const [durationDays, setDurationDays] = useState(3);
    const [budgetTier, setBudgetTier] = useState<'Low' | 'Medium' | 'High'>('Medium');
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

    const [newActivityName, setNewActivityName] = useState('');
    const [newActivityDesc, setNewActivityDesc] = useState('');
    const [newActivityCost, setNewActivityCost] = useState(0);
    const [newActivityTime, setNewActivityTime] = useState('Morning');
    const [targetDay, setTargetDay] = useState<number>(1);

    const interestsList = ['Food', 'Culture', 'Adventure', 'Shopping', 'History', 'Nature'];

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        loadDashboardData();
    }, [router]);

    const loadDashboardData = async () => {
        try {
            const data = await apiClient('/trips');
            setTrips(data);
            if (data.length > 0) setSelectedTrip(data[0]);
        } catch (err) {
            console.error('Data acquisition breakdown:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInterestToggle = (interest: string) => {
        setSelectedInterests(prev =>
            prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
        );
    };

    const handleGenerateTrip = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!destination.trim() || selectedInterests.length === 0) return;
        setActionLoading(true);
        try {
            const payload = { destination, durationDays, budgetTier, interests: selectedInterests };
            const newTrip = await apiClient('/trips/generate', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            setTrips(prev => [newTrip, ...prev]);
            setSelectedTrip(newTrip);
            setDestination('');
            setSelectedInterests([]);
        } catch (err) {
            alert('AI Generation pipeline error. Check server logs.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleAddActivity = async (dayNum: number) => {
        if (!newActivityName.trim() || !selectedTrip) return;

        const updatedItinerary = selectedTrip.itinerary.map(day => {
            if (day.dayNumber === dayNum) {
                return {
                    ...day,
                    activities: [
                        ...day.activities,
                        {
                            title: newActivityName,
                            description: newActivityDesc || 'Traveler custom addition',
                            estimatedCostUSD: Number(newActivityCost),
                            timeOfDay: newActivityTime
                        }
                    ]
                };
            }
            return day;
        });

        try {
            const updatedTrip = await apiClient(`/trips/${selectedTrip._id}`, {
                method: 'PUT',
                body: JSON.stringify({ itinerary: updatedItinerary })
            });
            setSelectedTrip(updatedTrip);
            setTrips(prev => prev.map(t => t._id === updatedTrip._id ? updatedTrip : t));
            setNewActivityName('');
            setNewActivityDesc('');
            setNewActivityCost(0);
        } catch (err) {
            console.error('Update operation failed:', err);
        }
    };

    const handleDeleteActivity = async (dayNum: number, activityIndex: number) => {
        if (!selectedTrip) return;

        const updatedItinerary = selectedTrip.itinerary.map(day => {
            if (day.dayNumber === dayNum) {
                return {
                    ...day,
                    activities: day.activities.filter((_, idx) => idx !== activityIndex)
                };
            }
            return day;
        });

        try {
            const updatedTrip = await apiClient(`/trips/${selectedTrip._id}`, {
                method: 'PUT',
                body: JSON.stringify({ itinerary: updatedItinerary })
            });
            setSelectedTrip(updatedTrip);
            setTrips(prev => prev.map(t => t._id === updatedTrip._id ? updatedTrip : t));
        } catch (err) {
            console.error('Deletion failure:', err);
        }
    };

    const togglePackingItem = async (itemId: string) => {
        if (!selectedTrip) return;

        const updatedPacking = selectedTrip.packingList.map(item => {
            if (item._id === itemId) return { ...item, isPacked: !item.isPacked };
            return item;
        });

        try {
            const updatedTrip = await apiClient(`/trips/${selectedTrip._id}`, {
                method: 'PUT',
                body: JSON.stringify({ packingList: updatedPacking })
            });
            setSelectedTrip(updatedTrip);
            setTrips(prev => prev.map(t => t._id === updatedTrip._id ? updatedTrip : t));
        } catch (err) {
            console.error('Checklist update breakdown:', err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-slate-950 text-white">
                <p className="text-xl font-mono animate-pulse tracking-widest text-indigo-400">CONNECTING SECURE VAULT DATA...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
            <header className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center border-b border-slate-800 pb-5 mb-8 gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <Plane className="h-6 w-6 text-indigo-400" />
                        <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                            TRAO AI TRAVEL CONTROL
                        </h1>
                    </div>
                    <p className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mt-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span> Data Isolation Protection Enclave Active
                    </p>
                </div>
                <button onClick={handleLogout} className="flex items-center gap-2 bg-red-950/40 hover:bg-red-900/40 border border-red-900/30 text-red-400 transition text-xs font-bold px-4 py-2.5 rounded-lg">
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
            </header>

            <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                        <h2 className="text-base font-bold flex items-center gap-2 text-white mb-4">
                            <Sparkles className="h-4 w-4 text-indigo-400" /> Itinerary Configuration
                        </h2>
                        <form onSubmit={handleGenerateTrip} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Target Destination</label>
                                <input type="text" required placeholder="e.g. Tokyo, Paris, Madurai" value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition text-slate-200" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Duration (Days)</label>
                                    <input type="number" min={1} max={14} required value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition text-slate-200" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Budget Allocation</label>
                                    <select value={budgetTier} onChange={(e) => setBudgetTier(e.target.value as any)} className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-indigo-500 transition text-slate-200">
                                        <option value="Low">Low Cost</option>
                                        <option value="Medium">Medium Range</option>
                                        <option value="High">High Luxury</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Traveler Core Interests</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {interestsList.map(interest => (
                                        <button key={interest} type="button" onClick={() => handleInterestToggle(interest)} className={`p-2 rounded-lg text-xs font-medium border transition ${selectedInterests.includes(interest) ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}>
                                            {interest}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button type="submit" disabled={actionLoading} className="w-full p-3 mt-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-700/40 text-white text-xs font-bold uppercase tracking-wider transition shadow-md">
                                {actionLoading ? 'AI Generation Compiling...' : 'Execute AI Plan Engine'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                        <h2 className="text-base font-bold flex items-center gap-2 text-white mb-4">
                            <Landmark className="h-4 w-4 text-indigo-400" /> Active Profile Enclaves
                        </h2>
                        {trips.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-4">No historic isolation data segments compiled.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {trips.map(trip => (
                                    <button key={trip._id} onClick={() => setSelectedTrip(trip)} className={`w-full text-left p-3.5 rounded-xl border transition ${selectedTrip?._id === trip._id ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900'}`}>
                                        <div className="flex justify-between font-bold text-sm text-slate-200">
                                            <span>{trip.destination}</span>
                                            <span className="text-xs text-indigo-400">{trip.budgetTier}</span>
                                        </div>
                                        <div className="text-[10px] text-slate-400 mt-1">{trip.durationDays} Planned Days • {trip.interests.join(', ')}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {selectedTrip ? (
                        <>
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl text-center">
                                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wide">Transit cost</span>
                                    <span className="text-lg font-black text-indigo-400">${selectedTrip.estimatedBudget.transport}</span>
                                </div>
                                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl text-center">
                                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wide">Lodging cost</span>
                                    <span className="text-lg font-black text-indigo-400">${selectedTrip.estimatedBudget.accommodation}</span>
                                </div>
                                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl text-center">
                                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wide">Culinary</span>
                                    <span className="text-lg font-black text-indigo-400">${selectedTrip.estimatedBudget.food}</span>
                                </div>
                                <div className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl text-center">
                                    <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wide">Activities</span>
                                    <span className="text-lg font-black text-indigo-400">${selectedTrip.estimatedBudget.activities}</span>
                                </div>
                                <div className="p-3 bg-gradient-to-b from-indigo-950/40 to-slate-950 border border-indigo-500/30 rounded-xl text-center col-span-2 md:col-span-1">
                                    <span className="block text-[10px] text-indigo-300 font-bold uppercase tracking-wide">Total Budget</span>
                                    <span className="text-lg font-black text-emerald-400">${selectedTrip.estimatedBudget.total}</span>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                                <h2 className="text-xl font-black mb-6 border-b border-slate-800 pb-3 text-white">
                                    Chronological Track Board: {selectedTrip.destination}
                                </h2>
                                <div className="space-y-6">
                                    {selectedTrip.itinerary.map(day => (
                                        <div key={day.dayNumber} className="border-l border-slate-800 pl-6 relative">
                                            <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
                                            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-wider mb-3">Timeline Bracket: Day {day.dayNumber}</h3>

                                            <div className="space-y-3 mb-4">
                                                {day.activities.map((act, index) => (
                                                    <div key={index} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex justify-between items-start gap-4">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-sm text-slate-200">{act.title}</span>
                                                                <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-md font-mono uppercase">{act.timeOfDay}</span>
                                                            </div>
                                                            <p className="text-xs text-slate-400 mt-1">{act.description}</p>
                                                            <span className="text-[10px] text-slate-500 font-mono block mt-1.5">Estimation Metric: ${act.estimatedCostUSD} USD</span>
                                                        </div>
                                                        <button onClick={() => handleDeleteActivity(day.dayNumber, index)} className="text-slate-500 hover:text-red-400 p-1.5 transition rounded-lg hover:bg-slate-900">
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-xl max-w-xl space-y-3">
                                                <div className="grid grid-cols-2 gap-2">
                                                    <input type="text" placeholder="Activity Headline..." value={targetDay === day.dayNumber ? newActivityName : ''} onChange={(e) => { setTargetDay(day.dayNumber); setNewActivityName(e.target.value); }} className="bg-slate-950 border border-slate-800 text-xs p-2 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500" />
                                                    <input type="text" placeholder="Activity details description..." value={targetDay === day.dayNumber ? newActivityDesc : ''} onChange={(e) => { setTargetDay(day.dayNumber); setNewActivityDesc(e.target.value); }} className="bg-slate-950 border border-slate-800 text-xs p-2 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500" />
                                                </div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <input type="number" placeholder="Cost ($)" value={targetDay === day.dayNumber ? newActivityCost : 0} onChange={(e) => { setTargetDay(day.dayNumber); setNewActivityCost(Number(e.target.value)); }} className="bg-slate-950 border border-slate-800 text-xs p-2 rounded-lg text-slate-200 w-20 focus:outline-none focus:border-indigo-500" />
                                                        <select value={targetDay === day.dayNumber ? newActivityTime : 'Morning'} onChange={(e) => { setTargetDay(day.dayNumber); setNewActivityTime(e.target.value); }} className="bg-slate-950 border border-slate-800 text-xs p-2 rounded-lg text-slate-400 focus:outline-none focus:border-indigo-500">
                                                            <option value="Morning">Morning</option>
                                                            <option value="Afternoon">Afternoon</option>
                                                            <option value="Evening">Evening</option>
                                                        </select>
                                                    </div>
                                                    <button onClick={() => handleAddActivity(day.dayNumber)} className="bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 text-xs px-3 py-2 rounded-lg font-bold tracking-wide transition">
                                                        <Plus className="h-3.5 w-3.5" /> Inject Event
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                                <h3 className="text-base font-bold flex items-center gap-2 text-white border-b border-slate-800 pb-3 mb-4">
                                    <Building2 className="h-4 w-4 text-indigo-400" /> Hotel Suggestions (Bonus Feature Round)
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {selectedTrip.hotels?.map((hotel, index) => (
                                        <div key={index} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                                            <div className="font-bold text-sm text-slate-200 line-clamp-1">{hotel.name}</div>
                                            <div className="flex justify-between items-center text-[10px] font-mono">
                                                <span className="text-indigo-400 uppercase tracking-wider">{hotel.tier}</span>
                                                <span className="text-slate-400">{hotel.rating} Rating</span>
                                            </div>
                                            <div className="text-xs text-slate-400 pt-1 border-t border-slate-900 font-bold">Est: ${hotel.estimatedCostNightUSD} / night</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                                <div className="flex items-center gap-2 mb-1">
                                    <CloudSun className="h-5 w-5 text-indigo-400" />
                                    <h3 className="text-base font-bold text-white">AI Weather-Aware Packing Assistant</h3>
                                </div>
                                <p className="text-xs text-slate-400 border-b border-slate-800 pb-3 mb-4">
                                    Cross-references planned destination climate variables with activity items to generate dynamic checkable frameworks.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {selectedTrip.packingList?.map(item => (
                                        <div key={item._id} onClick={() => togglePackingItem(item._id)} className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:bg-slate-900 transition select-none">
                                            <input type="checkbox" checked={item.isPacked} readOnly className="h-3.5 w-3.5 bg-slate-900 border-slate-800 rounded text-indigo-600 focus:ring-0 cursor-pointer" />
                                            <span className={`text-xs font-medium ${item.isPacked ? 'line-through text-slate-500' : 'text-slate-200'}`}>{item.item}</span>
                                            <span className="ml-auto text-[8px] uppercase tracking-widest font-mono font-bold bg-slate-900 border border-slate-800/80 px-2 py-0.5 rounded text-slate-400">{item.category}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col justify-center items-center h-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-inner text-center p-6">
                            <Briefcase className="h-12 w-12 text-slate-700 mb-4 animate-bounce" />
                            <p className="text-sm text-slate-400">Initialize parameters or select a tracking instance segment profile from the database to populate.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}