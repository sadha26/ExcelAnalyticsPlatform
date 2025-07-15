import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, BarChart3, TrendingUp, LogOut, User, Settings } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { ChartBuilder } from './components/ChartBuilder/ChartBuilder';
import { UploadHistory } from './components/UploadHistory/UploadHistory';
import { AIInsights } from './components/AIInsights/AIInsights';
import { AdminPanel } from './components/AdminPanel/AdminPanel';
import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';
import { ExcelData, User as UserType, UploadHistory as UploadHistoryType } from './types';

function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string>('');
  const [data, setData] = useState<ExcelData | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'dashboard' | 'charts' | 'history' | 'insights' | 'admin'>('upload');
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryType[]>([]);
  const [users, setUsers] = useState<UserType[]>([
    {
      id: '1',
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'admin',
      createdAt: new Date('2024-01-01')
    },
    {
      id: '2',
      email: 'user@example.com',
      name: 'Regular User',
      role: 'user',
      createdAt: new Date('2024-01-15')
    }
  ]);

  // Load users from localStorage on app start
  useEffect(() => {
    const savedUsers = localStorage.getItem('allUsers');
    if (savedUsers) {
      try {
        const parsedUsers = JSON.parse(savedUsers);
        setUsers(parsedUsers);
      } catch (error) {
        console.error('Error loading users:', error);
      }
    }
  }, []);

  // Save users to localStorage whenever users change
  useEffect(() => {
    localStorage.setItem('allUsers', JSON.stringify(users));
  }, [users]);
  // Mock authentication functions
  const handleLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError('');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    
    try {
      // Check if user exists in our mock database
      const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!existingUser) {
        throw new Error('No account found with this email. Please create an account first.');
      }
      
      // In a real app, you'd verify the password here
      // For demo purposes, we'll accept any password for existing users
      setUser(existingUser);
      setAuthError('');
      
      // Store user session in localStorage for persistence
      localStorage.setItem('currentUser', JSON.stringify(existingUser));
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Login failed');
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    setAuthLoading(true);
    setAuthError('');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    
    try {
      // Check if user already exists
      const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        throw new Error('An account with this email already exists. Please use a different email or sign in.');
      }
      
      const newUser: UserType = {
        id: Date.now().toString(),
        email,
        name,
        role: 'user',
        createdAt: new Date()
      };
      
      setUsers(prev => [...prev, newUser]);
      setUser(newUser);
      setAuthError('');
      
      // Store user session in localStorage for persistence
      localStorage.setItem('currentUser', JSON.stringify(newUser));
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Registration failed');
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    // Clear user session
    setUser(null);
    setData(null);
    setActiveTab('upload');
    setAuthError('');
    
    // Clear localStorage
    localStorage.removeItem('currentUser');
  };
  
  // Check for existing session on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        // Verify user still exists in our users array
        const existingUser = users.find(u => u.id === parsedUser.id);
        if (existingUser) {
          setUser(existingUser);
        } else {
          // User no longer exists, clear session
          localStorage.removeItem('currentUser');
        }
      } catch (error) {
        // Invalid session data, clear it
        localStorage.removeItem('currentUser');
      }
    }
  }, [users]);

  const handleDataLoaded = (excelData: ExcelData) => {
    const dataWithId = { ...excelData, id: Date.now().toString(), uploadDate: new Date() };
    setData(dataWithId);
    setActiveTab('dashboard');
    
    // Add to upload history
    const historyItem: UploadHistoryType = {
      id: dataWithId.id!,
      fileName: excelData.fileName,
      uploadDate: new Date(),
      fileSize: 1024 * 1024, // Mock file size
      recordCount: excelData.rows.length,
      userId: user!.id,
      analysisData: dataWithId
    };
    
    setUploadHistory(prev => [historyItem, ...prev]);
  };

  const handleViewAnalysis = (historyItem: UploadHistoryType) => {
    if (historyItem.analysisData) {
      setData(historyItem.analysisData);
      setActiveTab('dashboard');
    }
  };

  const handleDeleteHistory = (id: string) => {
    setUploadHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(prev => prev.filter(user => user.id !== userId));
  };

  const handleUpdateUserRole = (userId: string, role: 'user' | 'admin') => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, role } : user
    ));
  };

  // Show authentication forms if not logged in
  if (!user) {
    return authMode === 'login' ? (
      <LoginForm
        onLogin={handleLogin}
        onToggleMode={() => setAuthMode('register')}
        loading={authLoading}
      />
    ) : (
      <RegisterForm
        onRegister={handleRegister}
        onToggleMode={() => setAuthMode('login')}
        loading={authLoading}
      />
    );
  }

  const navigationTabs = [
    { id: 'upload' as const, label: 'Upload', icon: FileSpreadsheet },
    { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3, disabled: !data },
    { id: 'charts' as const, label: 'Chart Builder', icon: TrendingUp, disabled: !data },
    { id: 'history' as const, label: 'History', icon: FileSpreadsheet },
    { id: 'insights' as const, label: 'AI Insights', icon: TrendingUp, disabled: !data },
    ...(user.role === 'admin' ? [{ id: 'admin' as const, label: 'Admin', icon: Settings }] : [])
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl">
              <FileSpreadsheet className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Excel Analytics Platform
              </h1>
              <p className="text-gray-600">Advanced data analysis and visualization</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-700">
              <User className="h-5 w-5" />
              <span className="font-medium">{user.name}</span>
              {user.role === 'admin' && (
                <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-medium">
                  Admin
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Navigation */}
        <nav className="mb-8">
          <div className="flex space-x-1 bg-white rounded-2xl p-2 border border-gray-200">
            {navigationTabs.map(({ id, label, icon: Icon, disabled }) => (
              <button
                key={id}
                onClick={() => !disabled && setActiveTab(id)}
                disabled={disabled}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : disabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Main Content */}
        <main>
          {activeTab === 'upload' && (
            <div>
              {/* Features Section */}
              <div className="mb-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 text-center">
                    <div className="p-3 bg-blue-50 rounded-xl w-fit mx-auto mb-4">
                      <FileSpreadsheet className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart File Parsing</h3>
                    <p className="text-sm text-gray-600">
                      Automatically parse and validate Excel files with advanced error handling
                    </p>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 text-center">
                    <div className="p-3 bg-purple-50 rounded-xl w-fit mx-auto mb-4">
                      <BarChart3 className="h-6 w-6 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Interactive Charts</h3>
                    <p className="text-sm text-gray-600">
                      Generate beautiful 2D and 3D charts with customizable axes
                    </p>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 text-center">
                    <div className="p-3 bg-green-50 rounded-xl w-fit mx-auto mb-4">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Insights</h3>
                    <p className="text-sm text-gray-600">
                      Get intelligent insights and recommendations from your data
                    </p>
                  </div>
                </div>
              </div>
              
              <FileUpload onDataLoaded={handleDataLoaded} />
            </div>
          )}

          {activeTab === 'dashboard' && data && (
            <Dashboard data={data} />
          )}

          {activeTab === 'charts' && data && (
            <ChartBuilder data={data} />
          )}

          {activeTab === 'history' && (
            <UploadHistory
              history={uploadHistory}
              onViewAnalysis={handleViewAnalysis}
              onDeleteHistory={handleDeleteHistory}
            />
          )}

          {activeTab === 'insights' && data && (
            <AIInsights data={data} />
          )}

          {activeTab === 'admin' && user.role === 'admin' && (
            <AdminPanel
              users={users}
              onDeleteUser={handleDeleteUser}
              onUpdateUserRole={handleUpdateUserRole}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>© 2025 Excel Analytics Platform. Built with React, TypeScript, and advanced analytics.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;