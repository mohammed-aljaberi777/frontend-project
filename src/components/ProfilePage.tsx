// src/components/ProfilePage.tsx
import { useState, useRef, useEffect } from 'react';
import { LogOut, User, Mail, Save, MapPin, Calendar as CalendarIcon, Settings, Shield, Bell, Book, Building, Camera, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { toast } from 'sonner';
import { useUser } from '../contexts/UserContext';
import { departmentsService } from '../services/departments';

interface ProfilePageProps {
  user: {
    name: string;
    email: string;
    department: string;
  };
  onLogout: () => void;
  isDarkMode: boolean;
  userType: 'admin' | 'dean' | 'director';
  onNavigateToAuditLogs?: () => void;
}

export function ProfilePage({ user, onLogout, isDarkMode, userType, onNavigateToAuditLogs }: ProfilePageProps) {
  const { userProfile, updateProfile, uploadProfileImage, deleteProfileImage, changePassword, refreshProfile } = useUser();
  const [formData, setFormData] = useState({
    address: '',
    university: 'final',
    academicDepartment: 'none',
    administrativeDepartment: 'none',
    first_name: '',
    last_name: '',
    email: '',
  });
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [titles, setTitles] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize and update form data from userProfile
  useEffect(() => {
    if (userProfile) {
      console.log('ProfilePage: userProfile changed, updating form data:', userProfile);
      setFormData({
        address: userProfile.address || '',
        university: userProfile.university || 'final',
        academicDepartment: userProfile.academicDepartment || 'none',
        administrativeDepartment: userProfile.administrativeDepartment || 'none',
        first_name: userProfile.first_name || '',
        last_name: userProfile.last_name || '',
        email: userProfile.email || '',
      });
    }
  }, [userProfile]); // This will run every time userProfile changes

  // Load departments and titles
  useEffect(() => {
    loadDepartmentsAndTitles();
  }, []);

  const loadDepartmentsAndTitles = async () => {
    try {
      const [facultiesResponse, titlesResponse] = await Promise.all([
        departmentsService.getFaculties(),
        departmentsService.getTitles(),
      ]);

      console.log('Departments response:', facultiesResponse);
      console.log('Titles response:', titlesResponse);

      // Handle both wrapped and unwrapped responses
      const faculties = facultiesResponse.data || facultiesResponse;
      const titlesData = titlesResponse.data || titlesResponse;

      if (Array.isArray(faculties)) {
        setDepartments(faculties);
      }
      if (Array.isArray(titlesData)) {
        setTitles(titlesData);
      }
    } catch (error) {
      console.error('Failed to load departments:', error);
      toast.error('Failed to load departments');
    }
  };

  const initials = userProfile?.name
    ? userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'U';

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    try {
      setIsLoading(true);
      await uploadProfileImage(file);
      toast.success('Profile picture updated successfully');
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error('Failed to upload profile picture');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteImage = async () => {
    try {
      setIsLoading(true);
      await deleteProfileImage();
      toast.success('Profile picture deleted successfully');
    } catch (error) {
      console.error('Failed to delete image:', error);
      toast.error('Failed to delete profile picture');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      console.log('Saving profile changes:', formData);
      
      // Track what changed
      const changedFields: string[] = [];
      
      // Prepare updates
      const updates: any = {};
      
      // Check each field (EXCLUDE email)
      if (formData.address !== userProfile?.address) {
        updates.address = formData.address;
        changedFields.push('Address');
      }
      if (formData.first_name !== userProfile?.first_name) {
        updates.first_name = formData.first_name;
        changedFields.push('First Name');
      }
      if (formData.last_name !== userProfile?.last_name) {
        updates.last_name = formData.last_name;
        changedFields.push('Last Name');
      }
      if (formData.university !== userProfile?.university) {
        updates.university = formData.university;
        changedFields.push('University');
      }
      if (formData.academicDepartment !== userProfile?.academicDepartment) {
        updates.academicDepartment = formData.academicDepartment === 'none' ? null : formData.academicDepartment;
        changedFields.push('Academic Department');
      }
      if (formData.administrativeDepartment !== userProfile?.administrativeDepartment) {
        updates.administrativeDepartment = formData.administrativeDepartment === 'none' ? null : formData.administrativeDepartment;
        changedFields.push('Administrative Department');
      }
      
      console.log('Changed fields:', changedFields);
      console.log('Updates to send:', updates);
      
      if (changedFields.length > 0) {
        const result = await updateProfile(updates);
        console.log('Update result:', result);
        
        // Refresh profile to ensure we have the latest data
        await refreshProfile();
        
        // Show what was updated
        toast.success(
          <div>
            <p className="font-semibold">✅ Profile Updated Successfully!</p>
            <p className="text-sm mt-1">Updated fields: {changedFields.join(', ')}</p>
          </div>,
          { duration: 4000 }
        );
        
      } else {
        toast.info('No changes to save');
      }
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
      toast.error(`Update failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setIsLoading(true);
      const success = await changePassword(oldPassword, newPassword);
      if (success) {
        toast.success('Password changed successfully');
        setIsPasswordDialogOpen(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error('Failed to change password');
      }
    } catch (error: any) {
      console.error('Failed to change password:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to change password';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Get full name from first and last name
  const fullName = `${formData.first_name || ''} ${formData.last_name || ''}`.trim() || userProfile?.name || 'User';

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl">
        {/* Left Profile Card */}
        <div className={`rounded-lg p-6 border h-fit ${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        }`}>
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative group">
              {userProfile?.profileImage ? (
                <img 
                  src={userProfile.profileImage} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 bg-[#2463eb] rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl">{initials}</span>
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="absolute inset-0 w-24 h-24 rounded-full bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Camera className="w-6 h-6 text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isLoading}
                className="hidden"
              />
            </div>
            <h3 className={`text-center mb-1 mt-4 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
              {fullName}
            </h3>
            <p className={`text-center text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
              {formData.email}
            </p>
            <span className="mt-2 px-3 py-1 bg-[#6366f1] text-white text-xs rounded-full capitalize">
              {userType}
            </span>
          </div>

          <Separator className={`my-4 ${isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'}`} />

          {/* University */}
          <div className={`p-3 rounded-lg mb-4 ${isDarkMode ? 'bg-[#0f1621]' : 'bg-[#f8f9fa]'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Building className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
              <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>University</span>
            </div>
            <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>{formData.university}</span>
          </div>

          {/* Academic Department */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Book className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
              <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Academic Department</span>
            </div>
            <Select 
              value={formData.academicDepartment} 
              onValueChange={(value) => handleFormChange('academicDepartment', value)}
              disabled={isLoading}
            >
              <SelectTrigger className={isDarkMode 
                ? 'bg-[#0f1621] border-[#2a3544] text-white'
                : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
              }>
                <SelectValue placeholder="-- Select Academic Department --" />
              </SelectTrigger>
              <SelectContent className={isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'}>
                <SelectItem value="none" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>-- Select Academic Department --</SelectItem>
                <SelectItem value="computer-eng" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Computer Engineering</SelectItem>
                <SelectItem value="cs" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Computer Science</SelectItem>
                <SelectItem value="software-eng" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Software Engineering</SelectItem>
                {/* Add backend departments if they exist */}
                {Array.isArray(departments) && departments.map((dept) => (
                  <SelectItem 
                    key={dept.id} 
                    value={dept.name.toLowerCase().replace(/\s+/g, '-')} 
                    className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}
                  >
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Administrative Department */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Building className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
              <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Administrative Department</span>
            </div>
            <Select 
              value={formData.administrativeDepartment} 
              onValueChange={(value) => handleFormChange('administrativeDepartment', value)}
              disabled={isLoading}
            >
              <SelectTrigger className={isDarkMode 
                ? 'bg-[#0f1621] border-[#2a3544] text-white'
                : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
              }>
                <SelectValue placeholder="-- Select Administrative Department --" />
              </SelectTrigger>
              <SelectContent className={isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'}>
                <SelectItem value="none" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>-- Select Administrative Department --</SelectItem>
                <SelectItem value="admin" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Administration</SelectItem>
                <SelectItem value="hr" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Human Resources</SelectItem>
                <SelectItem value="finance" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Finance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Address */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
              <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Address</span>
            </div>
            <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
              {formData.address || 'Not specified'}
            </p>
          </div>

          {/* Member Since */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CalendarIcon className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
              <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Member Since</span>
            </div>
            <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Oct 2025</p>
          </div>

          <Separator className={`my-4 ${isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'}`} />

          {/* Delete Picture Button */}
          {userProfile?.profileImage && (
            <Button
              onClick={handleDeleteImage}
              variant="outline"
              disabled={isLoading}
              className={`w-full mb-2 ${
                isDarkMode 
                  ? 'border-[#dc2626] text-[#dc2626] hover:bg-[#dc2626] hover:text-white' 
                  : 'border-[#dc2626] text-[#dc2626] hover:bg-[#dc2626] hover:text-white'
              }`}
            >
              {isLoading ? (
                <div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete Picture
            </Button>
          )}

          {/* Sign Out Button */}
          <Button
            onClick={onLogout}
            disabled={isLoading}
            className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        {/* Right Account Settings Card */}
        <div className={`lg:col-span-2 rounded-lg p-6 border ${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        }`}>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <Settings className={`w-5 h-5 ${isDarkMode ? 'text-[#2463eb]' : 'text-[#2463eb]'}`} />
              <h2 className={`${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Account Settings</h2>
            </div>
            <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
              Update your personal information and preferences
            </p>
          </div>

          <div className="space-y-6">
            {/* Personal Information Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <User className={`w-4 h-4 ${isDarkMode ? 'text-[#2463eb]' : 'text-[#2463eb]'}`} />
                <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Personal Information</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className={`text-sm mb-2 block ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    FIRST NAME
                  </label>
                  <Input
                    value={formData.first_name}
                    onChange={(e) => handleFormChange('first_name', e.target.value)}
                    disabled={isLoading}
                    className={isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-white'
                      : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                    }
                  />
                </div>
                <div>
                  <label className={`text-sm mb-2 block ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    LAST NAME
                  </label>
                  <Input
                    value={formData.last_name}
                    onChange={(e) => handleFormChange('last_name', e.target.value)}
                    disabled={isLoading}
                    className={isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-white'
                      : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                    }
                  />
                </div>
              </div>

              {/* Email Field - READ ONLY */}
              <div>
                <label className={`text-sm mb-2 block ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                  EMAIL ADDRESS
                  <span className="text-xs text-yellow-500 ml-2"> </span>
                </label>
                <div className="flex items-center">
                  <Input
                    value={formData.email}
                    readOnly
                    disabled
                    className={`flex-1 ${isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-gray-400'
                      : 'bg-gray-100 border-gray-300 text-gray-500'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm mb-2 block ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    ADDRESS
                  </label>
                  <Input
                    placeholder="Enter your address"
                    value={formData.address}
                    onChange={(e) => handleFormChange('address', e.target.value)}
                    disabled={isLoading}
                    className={isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-white placeholder:text-[#4a5568]'
                      : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a] placeholder:text-[#999999]'
                    }
                  />
                </div>
                <div>
                  <label className={`text-sm mb-2 block ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    UNIVERSITY
                  </label>
                  <Input
                    value={formData.university}
                    onChange={(e) => handleFormChange('university', e.target.value)}
                    disabled={isLoading}
                    className={isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-white'
                      : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                    }
                  />
                </div>
              </div>
            </div>

            <Separator className={isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'} />

            {/* Admin Only - Audit Logs */}
            {userType === 'admin' && onNavigateToAuditLogs && (
              <>
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className={`w-4 h-4 ${isDarkMode ? 'text-[#da3633]' : 'text-[#da3633]'}`} />
                    <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Admin Tools</h3>
                  </div>
                  
                  <div className={`p-4 rounded-lg flex items-center justify-between ${
                    isDarkMode ? 'bg-[#0f1621]' : 'bg-[#f8f9fa]'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#da3633] rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Audit Logs</p>
                        <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                          View complete system activity history
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm"
                      onClick={onNavigateToAuditLogs}
                      disabled={isLoading}
                      className="bg-[#da3633] hover:bg-[#b62324] text-white"
                    >
                      View Logs
                    </Button>
                  </div>
                </div>

                <Separator className={isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'} />
              </>
            )}

            {/* Security Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className={`w-4 h-4 ${isDarkMode ? 'text-[#2463eb]' : 'text-[#2463eb]'}`} />
                <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Security</h3>
              </div>
              
              <div className={`p-4 rounded-lg flex items-center justify-between ${
                isDarkMode ? 'bg-[#0f1621]' : 'bg-[#f8f9fa]'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#2463eb] rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Password</p>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      Last changed Nov 24, 2025
                    </p>
                  </div>
                </div>
                <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm"
                      disabled={isLoading}
                      className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white"
                    >
                      Change Password
                    </Button>
                  </DialogTrigger>
                  <DialogContent className={isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'}>
                    <DialogHeader>
                      <DialogTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Change Password</DialogTitle>
                      <DialogDescription className={isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}>
                        Enter your current password and a new password
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Current Password</Label>
                        <Input
                          type="password"
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          disabled={isLoading}
                          className={`mt-2 ${isDarkMode
                            ? 'bg-[#0f1621] border-[#2a3544] text-white'
                            : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                          }`}
                        />
                      </div>
                      <div>
                        <Label className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>New Password</Label>
                        <Input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          disabled={isLoading}
                          className={`mt-2 ${isDarkMode
                            ? 'bg-[#0f1621] border-[#2a3544] text-white'
                            : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                          }`}
                        />
                      </div>
                      <div>
                        <Label className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Confirm New Password</Label>
                        <Input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          disabled={isLoading}
                          className={`mt-2 ${isDarkMode
                            ? 'bg-[#0f1621] border-[#2a3544] text-white'
                            : 'bg-[#f8f9fa] border-[#e5e7eb] text-[#1a1a1a]'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsPasswordDialogOpen(false)}
                        disabled={isLoading}
                        className={isDarkMode ? 'border-[#2a3544] text-white' : ''}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleChangePassword}
                        disabled={isLoading}
                        className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white"
                      >
                        {isLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          'Change Password'
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <Separator className={isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'} />

            {/* Notifications Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Bell className={`w-4 h-4 ${isDarkMode ? 'text-[#2463eb]' : 'text-[#2463eb]'}`} />
                <h3 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Notifications</h3>
              </div>
              
              <div className="space-y-4">
                <div className={`p-4 rounded-lg flex items-center justify-between ${
                  isDarkMode ? 'bg-[#0f1621]' : 'bg-[#f8f9fa]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#2463eb] rounded-lg flex items-center justify-center">
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Push Notifications</p>
                      <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                        Receive push notifications on your device
                      </p>
                    </div>
                  </div>
                  <Switch defaultChecked disabled={isLoading} />
                </div>

                <div className={`p-4 rounded-lg flex items-center justify-between ${
                  isDarkMode ? 'bg-[#0f1621]' : 'bg-[#f8f9fa]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#10b981] rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>Daily Email Digest</p>
                      <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                        Get a daily summary of activity via email
                      </p>
                    </div>
                  </div>
                  <Switch defaultChecked disabled={isLoading} />
                </div>
              </div>
            </div>

            <Separator className={isDarkMode ? 'bg-[#2a3544]' : 'bg-[#e5e7eb]'} />

            {/* Save Button */}
            <div className="flex justify-end">
              <Button 
                onClick={handleSaveChanges} 
                disabled={isLoading}
                className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}