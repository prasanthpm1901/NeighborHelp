import React, { useState, useEffect } from 'react';
import { useAuth } from '../authContext';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Phone, MapPin, Building, Shield, Settings, History, X, Save, Loader2, Clock, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { HelpRequest } from '../types';

export default function ProfilePage() {
  const { user, token, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [myRequests, setMyRequests] = useState<HelpRequest[]>([]);
  const [fetchingRequests, setFetchingRequests] = useState(true);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    area: user?.area || '',
    address: user?.address || ''
  });

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const res = await fetch('/api/requests');
        const allRequests: HelpRequest[] = await res.json();
        setMyRequests(allRequests.filter(r => r.user_id === user?.id));
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingRequests(false);
      }
    };
    if (user) fetchMyRequests();
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        const updatedUserData = await res.json();
        updateUser(updatedUserData);
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        toast.error('Failed to update profile');
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (requestId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        setMyRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: newStatus as any } : r));
        toast.success(`Request marked as ${newStatus}`);
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-emerald-600 to-teal-600 relative">
          <div className="absolute -bottom-16 left-12">
            <div className="p-2 bg-white rounded-[2rem] shadow-lg">
              <img 
                src={`https://picsum.photos/seed/${user?.id}/200/200`} 
                className="w-32 h-32 rounded-[1.5rem] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
        
        <div className="pt-20 pb-12 px-12">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{user?.name}</h1>
              <p className="text-emerald-600 font-semibold flex items-center gap-2 mt-1">
                <Shield className="h-4 w-4" /> Verified Neighbor
              </p>
            </div>
            <button 
              onClick={() => setIsEditing(true)}
              className="px-6 py-2 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2"
            >
              <Settings className="h-4 w-4" /> Edit Profile
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mt-12">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-600" /> Contact Information
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Email Address</p>
                    <p className="text-gray-900 font-semibold">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Phone Number</p>
                    <p className="text-gray-900 font-semibold">{user?.phone || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-600" /> Location Details
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <Building className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Neighborhood</p>
                    <p className="text-gray-900 font-semibold">{user?.area || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Full Address</p>
                    <p className="text-gray-900 font-semibold">{user?.address || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
                  <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <X className="h-6 w-6 text-gray-400" />
                  </button>
                </div>

                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
                    <input 
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Phone Number</label>
                    <input 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Neighborhood</label>
                    <input 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      value={formData.area}
                      onChange={e => setFormData({...formData, area: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Full Address</label>
                    <input 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-4 border border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Save className="h-5 w-5" /> Save Changes</>}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <History className="h-5 w-5 text-emerald-600" /> My Help Requests
          </h2>
          <div className="space-y-4">
            {fetchingRequests ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            ) : myRequests.length === 0 ? (
              <p className="text-gray-500 text-center py-8">You haven't posted any requests yet.</p>
            ) : (
              myRequests.map(req => (
                <div key={req.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900">{req.title}</h3>
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                      req.status === 'open' ? 'bg-emerald-50 text-emerald-600' : 
                      req.status === 'accepted' ? 'bg-blue-50 text-blue-600' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <Clock className="h-3 w-3" /> {new Date(req.created_at).toLocaleDateString()}
                    </div>
                    <select 
                      className="text-xs font-bold bg-white border border-gray-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-emerald-500"
                      value={req.status}
                      onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="accepted">Accepted</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" /> Account Security
          </h2>
          <div className="space-y-4">
            <button className="w-full p-4 text-left bg-gray-50 rounded-2xl font-semibold hover:bg-gray-100 transition-all">
              Change Password
            </button>
            <button className="w-full p-4 text-left bg-gray-50 rounded-2xl font-semibold hover:bg-gray-100 transition-all">
              Two-Factor Authentication
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
