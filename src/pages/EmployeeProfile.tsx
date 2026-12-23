import { useState, useRef, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Camera, Save, Key, User, Mail, Bell, Loader2, CheckCircle2, Eye, EyeOff, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import SharedPhoneInput from '../components/shared/SharedPhoneInput';
import MfaSettingsCard from '../components/MfaSettingsCard';
import { useAuth } from '../contexts/AuthContext';
import { useAvatarUrl } from '../hooks/useAvatarUrl';

export default function EmployeeProfile() {
  const { user, refetchUser } = useAuth();
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    employeeCode: '',
    designation: '',
    department: '',
    gender: '',
    bloodGroup: '',
    maritalStatus: '',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profilePhotoId, setProfilePhotoId] = useState<string | null>(null);
  const fetchedAvatarUrl = useAvatarUrl(profilePhotoId || user?.profilePhotoId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [noProfile, setNoProfile] = useState(false);

  useEffect(() => {
    if (fetchedAvatarUrl && !selectedFile) {
      setAvatarUrl(fetchedAvatarUrl);
    }
  }, [fetchedAvatarUrl, selectedFile]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/admin/employees/me', { skipCache: true });
        setProfileData({
          firstName: response.firstName || '',
          lastName: response.lastName || '',
          email: response.workEmail || response.user?.email || user?.email || '',
          phone: response.phone || response.user?.mobile || '',
          alternatePhone: response.alternatePhone || '',
          employeeCode: response.employeeCode || '',
          designation: response.designation?.designationName || 'Not Assigned',
          department: response.department?.departmentName || 'Not Assigned',
          gender: response.gender || 'Not specified',
          bloodGroup: response.bloodGroup || '',
          maritalStatus: response.maritalStatus || '',
        });
        if (response.profilePicture) {
          setProfilePhotoId(response.profilePicture);
        }
      } catch (err: any) {
        if (err?.status === 404 || err?.message?.includes('404') || err?.message?.includes('not found')) {
          setNoProfile(true);
        } else {
          console.error('Failed to fetch profile', err);
          toast.error(err?.message || 'Failed to load profile');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    security: true
  });

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const initials = `${profileData.firstName?.charAt(0) || ''}${profileData.lastName?.charAt(0) || ''}`.toUpperCase()
    || (user?.username || user?.email || 'U').substring(0, 2).toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let uploadedPhotoId = profilePhotoId;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        const uploaded = await api.post('/admin/files/upload?module=avatars', formData);
        uploadedPhotoId = uploaded?.id || uploadedPhotoId;
        setProfilePhotoId(uploadedPhotoId);
      }

      await api.put('/admin/employees/me', {
        phone: profileData.phone,
        alternatePhone: profileData.alternatePhone,
        bloodGroup: profileData.bloodGroup,
        maritalStatus: profileData.maritalStatus,
        profilePicture: uploadedPhotoId || undefined,
      });

      setSelectedFile(null);
      await refetchUser();
      toast.success('Profile updated successfully!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error('Please fill in all password fields.');
      return;
    }
    if (passwords.new.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwords.current,
        newPassword: passwords.new,
      });
      toast.success('Password updated! Please sign in again.');
      setPasswords({ current: '', new: '', confirm: '' });
      setTimeout(() => { window.location.href = '/login'; }, 1200);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout role="employee">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (noProfile) {
    return (
      <DashboardLayout role="employee">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
            <UserX size={36} className="text-gray-400 dark:text-gray-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Employee Profile Found</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            Your account is not linked to an employee record. If you believe this is a mistake, please contact your HR administrator to have your employee profile created.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="employee">
      <div className="max-w-6xl mx-auto space-y-6 relative">
        
        {/* Toast Notification */}
        <div className={`fixed bottom-6 right-6 flex items-center gap-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800/50 text-green-700 dark:text-green-400 px-4 py-3 rounded-sm shadow-lg transition-all duration-300 transform z-50 ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'}`}>
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">Profile updated successfully!</span>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Profile Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your personal information and security preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Profile Information Card */}
            <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/5 rounded-sm shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <User size={18} className="text-primary dark:text-secondary" />
                  Employee Information
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Update your basic profile details and public avatar.</p>
              </div>
              
              <div className="p-6">
                {/* Avatar Section */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-gray-100 dark:bg-black/20 rounded-sm flex items-center justify-center border border-gray-200 dark:border-white/10 overflow-hidden">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="Profile Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl font-bold text-primary dark:text-secondary">{initials}</span>
                      )}
                    </div>
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-sm"
                    >
                      <Camera size={20} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">Profile Picture</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Recommended size is 256x256px. Max file size 2MB.</p>
                    <div className="flex gap-2">
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setSelectedFile(e.target.files[0]);
                            const url = URL.createObjectURL(e.target.files[0]);
                            setAvatarUrl(url);
                          }
                        }}
                      />
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-sm transition-colors border border-gray-200 dark:border-white/5"
                      >
                        Change Photo
                      </button>
                      <button 
                        type="button"
                        onClick={() => { setAvatarUrl(null); setSelectedFile(null); setProfilePhotoId(null); }}
                        className="px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-medium rounded-sm transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <form className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5" onSubmit={handleSave}>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">First Name</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" disabled value={profileData.firstName} className="w-full pl-9 pr-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Last Name</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" disabled value={profileData.lastName} className="w-full pl-9 pr-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" disabled value={profileData.email} className="w-full pl-9 pr-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Phone Number</label>
                    <SharedPhoneInput
                      value={profileData.phone}
                      onChange={(val) => setProfileData({...profileData, phone: val})}
                      defaultCountry="IN"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Employee Code</label>
                    <input type="text" disabled value={profileData.employeeCode} className="w-full px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Department</label>
                    <input type="text" disabled value={profileData.department} className="w-full px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Designation</label>
                    <input type="text" disabled value={profileData.designation} className="w-full px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Gender</label>
                    <input type="text" disabled value={profileData.gender} className="w-full px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-sm text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Alternate Phone</label>
                    <input
                      type="text"
                      value={profileData.alternatePhone}
                      onChange={(e) => setProfileData({...profileData, alternatePhone: e.target.value})}
                      placeholder="Optional alternate phone"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-sm text-sm focus:outline-none focus:border-primary text-gray-900 dark:text-white transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Blood Group</label>
                    <input
                      type="text"
                      value={profileData.bloodGroup}
                      onChange={(e) => setProfileData({...profileData, bloodGroup: e.target.value})}
                      placeholder="e.g. O+"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-sm text-sm focus:outline-none focus:border-primary text-gray-900 dark:text-white transition-colors"
                    />
                  </div>

                  <div className="md:col-span-2 pt-4 flex justify-end border-t border-gray-100 dark:border-white/5 mt-2">
                    <button 
                      type="submit" 
                      disabled={isSaving}
                      className="flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed text-white px-5 py-2 w-44 text-sm font-medium rounded-sm transition-colors shadow-sm"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column - Security & Notifications */}
          <div className="space-y-6">
            
            {/* Password Section */}
            <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/5 rounded-sm shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Key size={18} className="text-primary dark:text-secondary" />
                  Security
                </h2>
              </div>
              <div className="p-6">
                <form className="space-y-4" onSubmit={handlePasswordSubmit}>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Current Password</label>
                    <div className="relative">
                      <input 
                        type={showPasswords.current ? "text" : "password"} 
                        value={passwords.current}
                        onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                        placeholder="••••••••" 
                        className="w-full pl-3 pr-10 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-sm text-sm focus:outline-none focus:border-primary dark:focus:border-primary text-gray-900 dark:text-white transition-colors" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">New Password</label>
                    <div className="relative">
                      <input 
                        type={showPasswords.new ? "text" : "password"} 
                        value={passwords.new}
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                        placeholder="••••••••" 
                        className="w-full pl-3 pr-10 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-sm text-sm focus:outline-none focus:border-primary dark:focus:border-primary text-gray-900 dark:text-white transition-colors" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Confirm New Password</label>
                    <div className="relative">
                      <input 
                        type={showPasswords.confirm ? "text" : "password"} 
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                        placeholder="••••••••" 
                        className={`w-full pl-3 pr-10 py-2 bg-gray-50 dark:bg-black/20 border rounded-sm text-sm focus:outline-none text-gray-900 dark:text-white transition-colors ${
                          passwords.confirm && passwords.new !== passwords.confirm 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-200 dark:border-white/10 focus:border-primary dark:focus:border-primary'
                        }`} 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {passwords.confirm && passwords.new !== passwords.confirm && (
                      <p className="text-xs text-red-500 mt-1">Passwords do not match.</p>
                    )}
                  </div>
                  
                  <div className="pt-2">
                    <button type="submit" disabled={isUpdatingPassword} className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-900 dark:bg-white/10 dark:hover:bg-white/20 disabled:opacity-60 text-white px-4 py-2 text-sm font-medium rounded-sm transition-colors border border-transparent dark:border-white/5">
                      {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <MfaSettingsCard />

            {/* Notification Preferences */}
            <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/5 rounded-sm shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Bell size={18} className="text-primary dark:text-secondary" />
                  Notifications
                </h2>
              </div>
              <div className="p-6 space-y-4">
                {[
                  { key: 'email', title: 'Email Alerts', desc: 'Receive daily summary emails.' },
                  { key: 'push', title: 'Push Notifications', desc: 'Real-time alerts for active sessions.' },
                  { key: 'security', title: 'Security Alerts', desc: 'New logins from unknown devices.' }
                ].map((item, idx) => {
                  const isChecked = notifications[item.key as keyof typeof notifications];
                  return (
                    <div key={idx} className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">{item.title}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                      </div>
                      <button 
                        onClick={() => setNotifications({...notifications, [item.key]: !isChecked})}
                        className={`w-8 h-4 rounded-full relative transition-colors ${isChecked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
                      >
                        <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${isChecked ? 'left-4' : 'left-0.5'}`}></span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
