import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { HandHelping, Heart, ShieldCheck, Users, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 space-y-8"
          >
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 leading-[1.1]">
              Help your neighbors, <br />
              <span className="text-emerald-600">strengthen your community.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">
              NeighborHelp is a community platform where you can request assistance, 
              offer your skills, and connect with the people living right next door.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 flex items-center gap-2">
                Join the Community <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/browse-requests" className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-all">
                Browse Requests
              </Link>
            </div>
            <div className="flex items-center gap-8 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <img key={i} src={`https://picsum.photos/seed/${i+10}/100/100`} className="w-12 h-12 rounded-full border-4 border-white object-cover" referrerPolicy="no-referrer" />
                ))}
              </div>
              <p className="text-sm text-gray-500 font-medium">
                Joined by <span className="text-gray-900 font-bold">500+</span> neighbors in your area
              </p>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 relative"
          >
            <div className="absolute -inset-4 bg-emerald-100 rounded-[2rem] blur-3xl opacity-30 -z-10"></div>
            <img 
              src="https://picsum.photos/seed/community/800/600" 
              alt="Community" 
              className="rounded-[2rem] shadow-2xl object-cover w-full aspect-[4/3]"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8">
        {[
          {
            icon: <HandHelping className="h-8 w-8 text-emerald-600" />,
            title: "Request Help",
            desc: "Need a hand with groceries, repairs, or pet care? Just post a request."
          },
          {
            icon: <Users className="h-8 w-8 text-emerald-600" />,
            title: "Offer Services",
            desc: "Share your skills and time with neighbors who need them most."
          },
          {
            icon: <ShieldCheck className="h-8 w-8 text-emerald-600" />,
            title: "Safe & Trusted",
            desc: "Verified community members and a transparent rating system."
          }
        ].map((feature, idx) => (
          <motion.div 
            key={idx}
            whileHover={{ y: -5 }}
            className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
          >
            <div className="bg-emerald-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Stats / Social Proof */}
      <section className="bg-emerald-900 rounded-[3rem] p-12 lg:p-20 text-white text-center space-y-12">
        <h2 className="text-3xl lg:text-5xl font-bold">Making neighborhoods better, together.</h2>
        <div className="grid md:grid-cols-3 gap-12">
          <div>
            <div className="text-4xl lg:text-6xl font-bold mb-2">1.2k+</div>
            <div className="text-emerald-200 font-medium">Requests Fulfilled</div>
          </div>
          <div>
            <div className="text-4xl lg:text-6xl font-bold mb-2">850+</div>
            <div className="text-emerald-200 font-medium">Active Helpers</div>
          </div>
          <div>
            <div className="text-4xl lg:text-6xl font-bold mb-2">4.9/5</div>
            <div className="text-emerald-200 font-medium">Average Rating</div>
          </div>
        </div>
      </section>
    </div>
  );
}
