import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import LoginForm from './LoginForm';
import ForgotPasswordForm from './ForgotPasswordForm';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [loginError, setLoginError] = useState<string>('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    setLoginError('');
    const success = await login(email, password);
    if (!success) {
      setLoginError('Invalid email or password');
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setLoginError('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (showForgotPassword) {
      return <ForgotPasswordForm onBackToLogin={handleBackToLogin} />;
    }
    
    return (
      <LoginForm 
        onLogin={handleLogin} 
        onForgotPassword={handleForgotPassword}
        error={loginError} 
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;


