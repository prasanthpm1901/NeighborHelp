import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Service, CATEGORIES } from '../types';
import { motion } from 'motion/react';
import { Search, Filter, MapPin, MessageSquare, Star, Briefcase } from 'lucide-react';

export default function BrowseServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', area: '' });

  const fetchServices = async () => {
    setLoading(true);
    const params = new URLSearchParams(filters);
    try {
      const res = await fetch(`/api/services?${params}`);
      setServices(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [filters]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Neighborhood Services</h1>
          <p className="text-gray-500">Discover skills and services offered by your neighbors.</p>
        </div>
        <Link to="/offer-service" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-100">
          Offer a Service
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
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
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Filter by area..."
            value={filters.area}
            onChange={e => setFilters({...filters, area: e.target.value})}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  {service.category}
                </span>
                <span className="text-sm font-bold text-emerald-600">
                  {service.price ? `$${service.price}` : 'Free'}
                </span>
              </div>
              <h3 className="text-lg font-bold mb-2">{service.title}</h3>
              <p className="text-gray-600 text-sm line-clamp-3 mb-6 flex-grow">{service.description}</p>
              
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <MapPin className="h-3 w-3" /> {service.location}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" /> 4.8 (12 reviews)
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <img src={`https://picsum.photos/seed/${service.user_id}/40/40`} className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                    <span className="text-sm font-medium text-gray-700">{service.user_name}</span>
                  </div>
                  <Link to={`/chat/${service.user_id}`} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                    <MessageSquare className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {!loading && services.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No services found matching your filters.</p>
        </div>
      )}
    </div>
  );
}
