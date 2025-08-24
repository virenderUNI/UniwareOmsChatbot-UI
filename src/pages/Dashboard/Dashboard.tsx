import React from 'react';
import { useAuth } from '../../components/AuthContext';

const Dashboard: React.FC = () => {
  const { displayName } = useAuth();

  return (
    <div className="h-full w-full p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
            Dashboard
          </h1>
          <p className="text-slate-600">
            Welcome back, {displayName}! Here's an overview of your order processing activities.
          </p>
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Pending Orders</h3>
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-sm font-medium">📦</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800 mb-2">1,234</p>
            <p className="text-sm text-slate-500">+12% from yesterday</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Completed Today</h3>
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-sm font-medium">✅</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800 mb-2">567</p>
            <p className="text-sm text-slate-500">+8% from yesterday</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Revenue</h3>
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-sm font-medium">💰</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800 mb-2">$45,678</p>
            <p className="text-sm text-slate-500">+15% from yesterday</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="bg-white rounded-xl p-4 shadow-md border border-slate-200 hover:shadow-lg transition-all duration-200 text-left">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-blue-600">📄</span>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Generate Invoice</h3>
              <p className="text-sm text-slate-500">Create invoices for orders</p>
            </button>

            <button className="bg-white rounded-xl p-4 shadow-md border border-slate-200 hover:shadow-lg transition-all duration-200 text-left">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-green-600">🚚</span>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Shipping Labels</h3>
              <p className="text-sm text-slate-500">Create shipping labels</p>
            </button>

            <button className="bg-white rounded-xl p-4 shadow-md border border-slate-200 hover:shadow-lg transition-all duration-200 text-left">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-orange-600">📊</span>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Reports</h3>
              <p className="text-sm text-slate-500">View order reports</p>
            </button>

            <button className="bg-white rounded-xl p-4 shadow-md border border-slate-200 hover:shadow-lg transition-all duration-200 text-left">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-purple-600">⚙️</span>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Settings</h3>
              <p className="text-sm text-slate-500">Configure preferences</p>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Recent Activity</h2>
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">Order #12345 processed successfully</p>
                    <p className="text-xs text-slate-500">2 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">Invoice generated for Order #12344</p>
                    <p className="text-xs text-slate-500">5 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">Shipping label created for Order #12343</p>
                    <p className="text-xs text-slate-500">10 minutes ago</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
