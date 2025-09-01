'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function SetupPage() {
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setStatus('Testing Supabase connection...');
    
    try {
      // First, test basic connection
      const { error: testError } = await supabase
        .from('tasks')
        .select('count')
        .limit(1);
      
      if (testError) {
        setStatus(`❌ Connection failed: ${testError.message}

This usually means the 'tasks' table doesn't exist yet.

Click "Create Tasks Table" below to get the SQL code to create it.`);
        setLoading(false);
        return;
      }

      // Test if description column exists by trying to select it
      const { error: columnError } = await supabase
        .from('tasks')
        .select('id, title, description, due_date, completed, priority, created_at')
        .limit(1);

      if (columnError && columnError.message.includes('description')) {
        setStatus(`⚠️ Connection successful, but the 'description' column is missing!

Please run this SQL to add the missing column:

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS description TEXT;

Then test the connection again.`);
      } else if (columnError) {
        setStatus(`❌ Table structure issue: ${columnError.message}

Please run the full table creation SQL below.`);
      } else {
        setStatus('✅ Supabase connection successful! Your tasks table exists with all required columns and is ready to use.');
      }
    } catch (error) {
      setStatus(`❌ Error: ${error}`);
    }
    
    setLoading(false);
  };

  const createTable = async () => {
    setLoading(true);
    setStatus('Creating tasks table...');
    
    setStatus(`
📋 Please run this SQL in your Supabase SQL Editor:

CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Allow all operations (you can make this more restrictive later)
CREATE POLICY "Allow all operations on tasks" ON tasks FOR ALL USING (true);

-- If you already have the table without description, add the column:
-- ALTER TABLE tasks ADD COLUMN IF NOT EXISTS description TEXT;

🔗 Steps:
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the SQL above
4. Click "Run" to execute
5. Return here and click "Test Connection"
    `);
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
            Supabase Setup
          </h1>
          
          <div className="space-y-4">
            <button
              onClick={testConnection}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Supabase Connection'}
            </button>
            
            <button
              onClick={createTable}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 ml-4"
            >
              {loading ? 'Creating...' : 'Create Tasks Table'}
            </button>
          </div>
          
          {status && (
            <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-white">
                {status}
              </pre>
            </div>
          )}
          
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h2 className="text-lg font-semibold mb-2 text-blue-900 dark:text-blue-100">
              Manual Setup Instructions:
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>Go to your Supabase project dashboard</li>
              <li>Navigate to the SQL Editor</li>
              <li>Click &quot;Test Connection&quot; above to verify your credentials</li>
              <li>If the connection fails, click &quot;Create Tasks Table&quot; to get the SQL</li>
              <li>Copy and run the SQL in your Supabase SQL Editor</li>
              <li>Return to <Link href="/" className="underline hover:text-blue-600">your task manager</Link></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
