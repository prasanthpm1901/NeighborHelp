import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../authContext';
import { HelpRequest, Service } from '../types';
import { motion } from 'motion/react';
import { 
  PlusCircle, 
  HandHelping, 
  Briefcase, 
  Clock, 
  MapPin, 
  ChevronRight,
  TrendingUp,
  MessageSquare
} from 'lucide-react';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqRes, servRes] = await Promise.all([
          fetch('/api/requests'),
          fetch('/api/services')
        ]);
        setRequests(await reqRes.json());
        setServices(await servRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}! 👋</h1>
          <p className="text-gray-500">Here's what's happening in your neighborhood.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/post-request" className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-all shadow-sm">
            <PlusCircle className="h-5 w-5" /> Post Request
          </Link>
          <Link to="/offer-service" className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg font-medium hover:bg-gray-50 transition-all">
            <Briefcase className="h-5 w-5" /> Offer Service
          </Link>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Active Requests', value: requests.length, icon: <HandHelping className="text-emerald-600" />, bg: 'bg-emerald-50' },
          { label: 'Services Offered', value: services.length, icon: <Briefcase className="text-blue-600" />, bg: 'bg-blue-50' },
          { label: 'Community Growth', value: '+12%', icon: <TrendingUp className="text-purple-600" />, bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`${stat.bg} p-3 rounded-xl`}>{stat.icon}</div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Requests */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <HandHelping className="h-5 w-5 text-emerald-600" /> Recent Help Requests
            </h2>
            <Link to="/browse-requests" className="text-sm text-emerald-600 font-semibold hover:underline flex items-center">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm animate-pulse">
                  <div className="h-4 w-20 bg-gray-100 rounded mb-4"></div>
                  <div className="h-6 w-3/4 bg-gray-100 rounded mb-2"></div>
                  <div className="h-4 w-full bg-gray-100 rounded mb-4"></div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div className="h-6 w-24 bg-gray-100 rounded"></div>
                    <div className="h-6 w-6 bg-gray-100 rounded"></div>
                  </div>
                </div>
              ))
            ) : requests.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center text-gray-500">
                No recent requests.
              </div>
            ) : (
              requests.slice(0, 3).map(req => (
                <motion.div 
                  key={req.id}
                  whileHover={{ x: 4 }}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex flex-col gap-1">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider w-fit ${
                        req.urgency === 'High' ? 'bg-red-50 text-red-600' : 
                        req.urgency === 'Medium' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {req.urgency} Priority
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider w-fit ${
                        req.status === 'open' ? 'bg-emerald-50 text-emerald-600' : 
                        req.status === 'accepted' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {new Date(req.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors">{req.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">{req.description}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                      <img src={`https://picsum.photos/seed/${req.user_id}/40/40`} className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                      <span className="text-xs font-medium text-gray-700">{req.user_name}</span>
                    </div>
                    <Link to={`/chat/${req.user_id}`} className="p-2 text-gray-400 hover:text-emerald-600 transition-colors">
                      <MessageSquare className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* Recent Services */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" /> Top Services
            </h2>
            <Link to="/browse-services" className="text-sm text-blue-600 font-semibold hover:underline flex items-center">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm animate-pulse">
                  <div className="h-4 w-20 bg-gray-100 rounded mb-4"></div>
                  <div className="h-6 w-3/4 bg-gray-100 rounded mb-2"></div>
                  <div className="h-4 w-full bg-gray-100 rounded mb-4"></div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div className="h-6 w-24 bg-gray-100 rounded"></div>
                    <div className="h-6 w-6 bg-gray-100 rounded"></div>
                  </div>
                </div>
              ))
            ) : services.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center text-gray-500">
                No services offered yet.
              </div>
            ) : (
              services.slice(0, 3).map(service => (
                <motion.div 
                  key={service.id}
                  whileHover={{ x: 4 }}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                      {service.category}
                    </span>
                    <span className="text-sm font-bold text-emerald-600">
                      {service.price ? `$${service.price}` : 'Free'}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{service.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">{service.description}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" /> {service.location}
                    </div>
                    <Link to={`/chat/${service.user_id}`} className="text-xs font-bold text-blue-600 hover:underline">
                      Contact Provider
                    </Link>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
