import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, Users, Clock, UserCheck } from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
        let token =
            localStorage.getItem('token') ||
            sessionStorage.getItem('token') ||
            localStorage.getItem('access_token') ||
            sessionStorage.getItem('access_token');

        if (token) {
            token = token.replace(/^"(.*)"$/, '$1').trim();
        }

        axios
            .get('http://127.0.0.1:8000/api/admin/dashboard', {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            })
            .then((res) => {
            setData(res.data);
            setLoading(false);
            })
            .catch((err) => {
            console.error('Error fetching dashboard data:', err);
            setLoading(false);
            });
    }, []);

  if (loading) return <div className="p-6">Loading dashboard...</div>;
  if (!data) return <div className="p-6">Failed to load data from backend.</div>;

  const { stats, upcoming_events, registrations_by_type } = data;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome back, Admin! Here's what's happening with your events.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Events */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Total Events</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{stats.total_events}</h3>
            <span className="text-xs text-emerald-600 font-medium">{stats.events_change}</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <Calendar size={22} />
          </div>
        </div>

        {/* Total Participants */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Total Participants</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{stats.total_participants}</h3>
            <span className="text-xs text-emerald-600 font-medium">{stats.participants_change}</span>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Users size={22} />
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Upcoming Events</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{stats.upcoming_events_count}</h3>
            <span className="text-xs text-gray-400 font-medium">{stats.upcoming_period}</span>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <Clock size={22} />
          </div>
        </div>

        {/* Total Registrations */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Total Registrations</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-1">{stats.total_registrations}</h3>
            <span className="text-xs text-emerald-600 font-medium">{stats.registrations_change}</span>
          </div>
          <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
            <UserCheck size={22} />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events List */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-800">Upcoming Events</h2>
            <button className="text-xs font-semibold text-emerald-600 hover:underline">View All →</button>
          </div>

          <div className="space-y-4">
            {upcoming_events.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-50 hover:bg-slate-50 transition">
                <div className="flex items-center gap-4">
                  <img src={event.image} alt={event.title} className="w-14 h-14 rounded-lg object-cover" />
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">{event.title}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{event.datetime}</p>
                    <p className="text-xs text-gray-400">{event.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="bg-emerald-50 text-emerald-600 text-xs px-2.5 py-1 rounded-full font-medium">
                    {event.status}
                  </span>
                  <p className="text-xs font-medium text-gray-500 mt-2">{event.registered_count} registered</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Registrations Chart/Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <h2 className="font-bold text-gray-800 mb-4">Registrations by Event Type</h2>
          
          <div className="flex justify-center items-center py-4">
            <div className="w-36 h-36 rounded-full border-[14px] border-emerald-600 border-t-amber-400 border-r-blue-400 flex items-center justify-center">
              <div className="text-center">
                <span className="text-2xl font-bold text-gray-800">{stats.total_registrations}</span>
                <p className="text-xs text-gray-400">Total</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            {registrations_by_type.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-gray-600 font-medium">{item.label}</span>
                </div>
                <span className="font-bold text-gray-700">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;