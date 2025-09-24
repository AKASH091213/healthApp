import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export function DebugUsersPage() {
  const { user } = useAuth();

  console.log('DebugUsersPage rendered', { user });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-red-600 mb-4">DEBUG USERS PAGE</h1>
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        This is a debug version to test if the page renders at all.
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Debug Information</h2>
        <p><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'No user'}</p>
        <p><strong>User Role:</strong> {user?.role || 'No role'}</p>
        <p><strong>Is Admin:</strong> {user?.role === 'admin' ? 'Yes' : 'No'}</p>
      </div>
    </div>
  );
}
