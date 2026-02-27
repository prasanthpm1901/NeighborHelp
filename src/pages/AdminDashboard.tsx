import { useState, useEffect } from 'react';
import { useAuth } from '../authContext';
import { motion } from 'motion/react';
import { Users, HandHelping, Briefcase, Trash2, ShieldAlert, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({ users: 0, requests: 0, services: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      });
  }, [token]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Command Center</h1>
          <p className="text-gray-500">Monitor and manage your neighborhood community.</p>
        </div>
        <div className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" /> Admin Mode
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-6 animate-pulse">
              <div className="bg-gray-100 p-4 rounded-2xl w-14 h-14"></div>
              <div className="space-y-2">
                <div className="h-4 w-24 bg-gray-100 rounded"></div>
                <div className="h-8 w-16 bg-gray-100 rounded"></div>
              </div>
            </div>
          ))
        ) : (
          [
            { label: 'Total Users', value: stats.users, icon: <Users className="text-blue-600" />, bg: 'bg-blue-50' },
            { label: 'Total Requests', value: stats.requests, icon: <HandHelping className="text-emerald-600" />, bg: 'bg-emerald-50' },
            { label: 'Active Services', value: stats.services, icon: <Briefcase className="text-purple-600" />, bg: 'bg-purple-50' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-6"
            >
              <div className={`${stat.bg} p-4 rounded-2xl`}>{stat.icon}</div>
              <div>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{stat.label}</p>
                <p className="text-4xl font-black text-gray-900">{stat.value}</p>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Recent Users</h2>
            <button className="text-sm text-blue-600 font-bold hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            <p className="text-gray-500 text-center py-12 italic">User management interface coming soon...</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Community Health</h2>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <p className="text-emerald-800 font-bold">Community Sentiment</p>
              <p className="text-emerald-600 text-sm">Positive engagement is up 15% this week.</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <p className="text-blue-800 font-bold">Response Rate</p>
              <p className="text-blue-600 text-sm">Neighbors are responding to requests within 2 hours on average.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
