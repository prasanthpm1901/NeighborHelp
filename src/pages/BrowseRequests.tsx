import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HelpRequest, CATEGORIES } from '../types';
import { useAuth } from '../authContext';
import { motion } from 'motion/react';
import { Search, Filter, MapPin, Clock, MessageSquare, AlertCircle, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function BrowseRequests() {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [filters, setFilters] = useState({ category: '', area: '', urgency: '' });

  const fetchRequests = async () => {
    setLoading(true);
    const params = new URLSearchParams(filters);
    try {
      const res = await fetch(`/api/requests?${params}`);
      setRequests(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const updateStatus = async (requestId: number, newStatus: string) => {
    setUpdatingId(requestId);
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
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: newStatus as any } : r));
        toast.success(`Request marked as ${newStatus}`);
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Help Requests</h1>
          <p className="text-gray-500">Find neighbors who need a hand.</p>
        </div>
        <Link to="/post-request" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-100">
          Post a Request
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
            value={filters.category}
            onChange={e => setFilters({...filters, category: e.target.value})}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Filter by area..."
            value={filters.area}
            onChange={e => setFilters({...filters, area: e.target.value})}
          />
        </div>
        <div className="relative">
          <AlertCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
            value={filters.urgency}
            onChange={e => setFilters({...filters, urgency: e.target.value})}
          >
            <option value="">All Urgency</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.map(req => (
            <motion.div 
              key={req.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col ${req.status === 'completed' ? 'opacity-75 grayscale-[0.5]' : ''}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col gap-2">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider w-fit ${
                    req.urgency === 'High' ? 'bg-red-50 text-red-600' : 
                    req.urgency === 'Medium' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {req.urgency} Priority
                  </span>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider w-fit ${
                    req.status === 'open' ? 'bg-emerald-50 text-emerald-600' : 
                    req.status === 'accepted' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    Status: {req.status}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{new Date(req.created_at).toLocaleDateString()}</span>
              </div>
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                {req.title}
                {req.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </h3>
              <p className="text-gray-600 text-sm line-clamp-3 mb-6 flex-grow">{req.description}</p>
              
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <MapPin className="h-3 w-3" /> {req.location}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="h-3 w-3" /> {new Date(req.datetime).toLocaleString()}
                </div>
                
                {/* Status Controls for Owner */}
                {user?.id === req.user_id && (
                  <div className="flex items-center gap-2 pt-2">
                    <select 
                      disabled={updatingId === req.id}
                      className="text-xs font-bold bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50"
                      value={req.status}
                      onChange={(e) => updateStatus(req.id, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="accepted">Accepted</option>
                      <option value="completed">Completed</option>
                    </select>
                    {updatingId === req.id && <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <img src={`https://picsum.photos/seed/${req.user_id}/40/40`} className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                    <span className="text-sm font-medium text-gray-700">{req.user_name}</span>
                  </div>
                  <Link to={`/chat/${req.user_id}`} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors">
                    <MessageSquare className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {!loading && requests.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No help requests found matching your filters.</p>
        </div>
      )}
    </div>
  );
}
