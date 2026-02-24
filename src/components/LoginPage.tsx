import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useUser } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';
import logoImage from 'figma:asset/c952cd336289d7ec6ef85488f901bc0fec86b798.png';
import illustrationImage from 'figma:asset/cb35cfead8eab274716fce22e95596cf8ee6d775.png';

interface LoginPageProps {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
}

export function LoginPage({ isDarkMode, setIsDarkMode }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(username, password);
      console.log('Login successful, redirecting to dashboard');
      navigate('/dashboard');
    } catch (err: any) {
      const errorMsg = err.response?.data?.msg || 
                      err.response?.data?.message || 
                      err.response?.data?.error ||
                      err.message || 
                      'Login failed. Please check your credentials.';
      setError(errorMsg);
      console.error('Login error:', err.response?.data || err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${
      isDarkMode ? 'bg-[#0f1419]' : 'bg-[#f0f2f5]'
    }`}>
      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className={`fixed top-6 right-6 p-3 rounded-full z-50 ${
          isDarkMode ? 'bg-[#1a2332] border border-[#2a3544] text-white' : 'bg-white border border-gray-200 text-gray-800'
        } hover:scale-110 transition-transform shadow-lg`}
      >
        {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className={`w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl ${
        isDarkMode ? 'bg-[#0d1117]' : 'bg-white'
      }`} style={{ minHeight: '600px' }}>
        
        <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden">
          <img 
            src={illustrationImage} 
            alt="Login Illustration" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
          <div className="absolute bottom-28 left-8 right-8 text-white">
            <p className="text-xl leading-relaxed max-w-sm">
              "Simply all the tools that<br />you need are Here."
            </p>
          </div>
        </div>

        <div className="w-full lg:w-[55%] flex items-center justify-center p-12">
          <div className="w-full max-w-md">
            <div className="flex justify-center mb-8">
              <img src={logoImage} alt="AMS Logo" className="w-20 h-20 object-contain rounded-xl" />
            </div>

            <div className="mb-10 text-center">
              <h1 className={`text-3xl mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Welcome back to AMS
              </h1>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Here you can create your meetings and keep your notes organized
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label 
                  htmlFor="username" 
                  className={`block mb-2 text-sm text-left ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  Sign in to continue
                </label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`h-12 ${
                    isDarkMode 
                      ? 'bg-[#161b22] border-[#30363d] text-white placeholder:text-gray-500'
                      : 'bg-[#f6f8fa] border-gray-300 text-gray-900 placeholder:text-gray-500'
                  }`}
                  disabled={isLoading}
                  required
                />
              </div>

              <div>
                <Input
                  id="password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`h-12 ${
                    isDarkMode 
                      ? 'bg-[#161b22] border-[#30363d] text-white placeholder:text-gray-500'
                      : 'bg-[#f6f8fa] border-gray-300 text-gray-900 placeholder:text-gray-500'
                  }`}
                  disabled={isLoading}
                  required
                />
              </div>

              {error && (
                <div className={`text-sm p-2 rounded ${
                  isDarkMode ? 'text-red-400 bg-red-900/30' : 'text-red-600 bg-red-50'
                }`}>
                  <strong>Error:</strong> {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-[#2463eb] hover:bg-[#1d4ed8] text-white mt-4"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Log in'}
              </Button>
            </form>

            <div className={`text-sm mt-6 p-3 rounded ${
              isDarkMode ? 'text-gray-400 bg-gray-800/30' : 'text-gray-600 bg-gray-100'
            }`}>
              <p className="font-semibold mb-1">Demo Credentials:</p>
              <p>Username: <strong>admin</strong></p>
              <p>Password: <strong>admin123</strong></p>
            </div>
          </div>
        </div>
      </div>

      <div className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 text-xs ${
        isDarkMode ? 'text-gray-500' : 'text-gray-400'
      } opacity-60`}>
        This project was developed by the RSDD team.
      </div>
    </div>
  );
}