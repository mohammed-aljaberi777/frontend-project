import { LayoutDashboard, Calendar, CalendarClock, Bell, User, Moon, Sun, FileText, CalendarCheck, Users, LogOut, ClipboardList } from 'lucide-react';
import { PageType } from './Dashboard';
import { Button } from './ui/button';
import logoImage from 'figma:asset/c952cd336289d7ec6ef85488f901bc0fec86b798.png';

interface SidebarProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
  userType: 'admin' | 'dean' | 'director';
  onLogout: () => void;
}

export function Sidebar({ currentPage, onPageChange, isDarkMode, setIsDarkMode, userType, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as PageType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'meetings' as PageType, label: 'Meetings', icon: Calendar },
    { id: 'manage-schedule' as PageType, label: 'Manage Schedule', icon: CalendarCheck },
    { id: 'meeting-reports' as PageType, label: 'Meeting Reports', icon: ClipboardList },
    { id: 'calendar' as PageType, label: 'Calendar Sync', icon: CalendarClock },
    { id: 'notifications' as PageType, label: 'Notifications', icon: Bell },
    ...(userType === 'admin' ? [{ id: 'user-management' as PageType, label: 'User Management', icon: Users }] : []),
    { id: 'notes' as PageType, label: 'Notes', icon: FileText },
    { id: 'profile' as PageType, label: 'Profile', icon: User },
  ];

  return (
    <div className={`w-64 h-screen fixed left-0 top-0 ${isDarkMode ? 'bg-[#0d1117] border-[#30363d]' : 'bg-white border-[#e5e7eb]'} border-r flex flex-col overflow-y-auto`}>
      <div className={`p-4 border-b ${isDarkMode ? 'border-[#30363d]' : 'border-[#e5e7eb]'}`}>
        <div className="flex items-center gap-3">
          {/* Logo with rounded corners */}
          <div className="w-12 h-12 flex items-center justify-center">
            <img src={logoImage} alt="AMS Logo" className="w-full h-full object-contain rounded-lg" />
          </div>
          <div>
            <h2 className={`${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>AMS</h2>
            <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#6b7280]'}`}>University System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                isActive
                  ? 'bg-[#2463eb] text-white'
                  : isDarkMode 
                    ? 'text-[#c9d1d9] hover:bg-[#161b22] hover:text-white'
                    : 'text-[#57606a] hover:bg-[#f6f8fa] hover:text-[#1a1a1a]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className={`p-3 border-t ${isDarkMode ? 'border-[#30363d]' : 'border-[#e5e7eb]'} space-y-2`}>
        <Button
          onClick={() => setIsDarkMode(!isDarkMode)}
          variant="outline"
          className={`w-full ${
            isDarkMode 
              ? 'border-[#30363d] bg-[#161b22] text-[#c9d1d9] hover:bg-[#1a2332] hover:text-white hover:border-[#30363d]' 
              : 'border-[#d0d7de] bg-[#f6f8fa] text-[#57606a] hover:bg-[#eaeef2] hover:text-[#1a1a1a] hover:border-[#d0d7de]'
          }`}
        >
          {isDarkMode ? (
            <>
              <Sun className="w-4 h-4 mr-2" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 mr-2" />
              Dark Mode
            </>
          )}
        </Button>
        
        <Button
          onClick={onLogout}
          variant="outline"
          className={`w-full ${
            isDarkMode 
              ? 'border-[#30363d] bg-[#161b22] text-[#f85149] hover:bg-[#1a2332] hover:text-[#ff7b72] hover:border-[#30363d]' 
              : 'border-[#d0d7de] bg-[#f6f8fa] text-[#cf222e] hover:bg-[#fef2f2] hover:text-[#a40e26] hover:border-[#d0d7de]'
          }`}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}