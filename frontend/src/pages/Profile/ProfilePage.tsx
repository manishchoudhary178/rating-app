import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import { Shield, Eye, EyeOff, Check, X, MapPin, Mail, User } from 'lucide-react';
import { userService, type ChangePasswordInput } from '../../services/userService';
import { ApiResponse } from '../../lib/apiResponse';

// ... (keep your existing User interface and imports)

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: user?.address || '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordData, setPasswordData] = useState<ChangePasswordInput>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        address: user.address || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      // You'd implement an update profile API endpoint
      // const result = await userModel.updateProfile(user.id, formData);
      setMessage('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.log(error);
      setMessage('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    // Clear error when user starts typing
    if (passwordErrors[e.target.name]) {
      setPasswordErrors((prev) => ({
        ...prev,
        [e.target.name]: '',
      }));
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordErrors({});

    try {
      const result: ApiResponse = await userService.changePassword(passwordData);

      if (result.success) {
        setPasswordMessage('Password changed successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setTimeout(() => {
          setIsPasswordDialogOpen(false);
        }, 1500);
      } else {
        if (result.errors) {
          setPasswordErrors(result.errors);
        }
        setPasswordMessage(result.message);
      }
    } catch (error) {
      console.log(error);
      setPasswordMessage('something went wrong');
    }
  };

  const validatePasswordStrength = (password: string) => {
    const requirements = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^a-zA-Z0-9]/.test(password),
    };

    return requirements;
  };

  const passwordRequirements = validatePasswordStrength(passwordData.newPassword);
  const isPasswordStrong = Object.values(passwordRequirements).every(Boolean);

  return (
    <div className='min-h-screen bg-gray-100'>
      <header className='bg-white shadow-sm'>
        <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <h1 className='text-2xl font-bold text-gray-900'>Your Profile</h1>
        </div>
      </header>

      <main className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Profile Info */}
          <div className='lg:col-span-2'>
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Manage your personal information and account settings</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className='space-y-6'>
                  {message && (
                    <div
                      className={`p-3 rounded-md ${
                        message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {message}
                    </div>
                  )}

                  {/* ... (keep existing form fields) */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div className='space-y-2'>
                      <Label htmlFor='name'>Full Name</Label>
                      <div className='relative'>
                        <User className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                        <Input
                          id='name'
                          name='name'
                          value={formData.name}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className='pl-10'
                          minLength={2}
                          maxLength={60}
                        />
                      </div>
                    </div>

                    <div className='space-y-2'>
                      <Label htmlFor='email'>Email Address</Label>
                      <div className='relative'>
                        <Mail className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                        <Input
                          id='email'
                          name='email'
                          type='email'
                          value={formData.email}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className='pl-10'
                        />
                      </div>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='address'>Address</Label>
                    <div className='relative'>
                      <MapPin className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                      <Input
                        id='address'
                        name='address'
                        value={formData.address}
                        onChange={handleChange}
                        disabled={!isEditing}
                        className='pl-10'
                        maxLength={400}
                        placeholder='Enter your complete address'
                      />
                    </div>
                  </div>

                  <div className='flex space-x-4'>
                    {isEditing ? (
                      <>
                        <Button type='submit' disabled={isLoading}>
                          {isLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                        <Button type='button' variant='outline' onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button type='button' onClick={() => setIsEditing(true)}>
                        Edit Profile
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Account Info */}
          <div className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-gray-600'>User ID</span>
                  <span className='text-sm font-mono'>{user?.id}</span>
                </div>

                <div className='flex items-center justify-between'>
                  <span className='text-sm text-gray-600'>Account Role</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      user?.role === 'admin'
                        ? 'bg-purple-100 text-purple-800'
                        : user?.role === 'store_owner'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {user?.role}
                  </span>
                </div>

                <div className='flex items-center justify-between'>
                  <span className='text-sm text-gray-600'>Member Since</span>
                  <span className='text-sm'>
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>Manage your account security</CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant='outline' className='w-full'>
                      <Shield className='h-4 w-4 mr-2' />
                      Change Password
                    </Button>
                  </DialogTrigger>
                  <DialogContent className='sm:max-w-[500px]'>
                    <DialogHeader>
                      <DialogTitle>Change Password</DialogTitle>
                      <DialogDescription>Enter your current password and set a new one.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handlePasswordSubmit} className='space-y-4'>
                      {passwordMessage && (
                        <div
                          className={`p-3 rounded-md ${
                            passwordMessage.includes('success')
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {passwordMessage}
                        </div>
                      )}

                      <div className='space-y-2'>
                        <Label htmlFor='currentPassword'>Current Password</Label>
                        <div className='relative'>
                          <Input
                            id='currentPassword'
                            name='currentPassword'
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            className='pr-10'
                            required
                          />
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          >
                            {showCurrentPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                          </Button>
                        </div>
                        {passwordErrors.currentPassword && (
                          <p className='text-sm text-red-600'>{passwordErrors.currentPassword}</p>
                        )}
                      </div>

                      <div className='space-y-2'>
                        <Label htmlFor='newPassword'>New Password</Label>
                        <div className='relative'>
                          <Input
                            id='newPassword'
                            name='newPassword'
                            type={showNewPassword ? 'text' : 'password'}
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            className='pr-10'
                            required
                          />
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                            onClick={() => setShowNewPassword(!showNewPassword)}
                          >
                            {showNewPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                          </Button>
                        </div>

                        {/* Password strength indicator */}
                        {passwordData.newPassword && (
                          <div className='space-y-2 text-sm'>
                            <div className='flex items-center'>
                              {passwordRequirements.length ? (
                                <Check className='h-4 w-4 text-green-500 mr-2' />
                              ) : (
                                <X className='h-4 w-4 text-red-500 mr-2' />
                              )}
                              <span>At least 8 characters</span>
                            </div>
                            <div className='flex items-center'>
                              {passwordRequirements.lowercase ? (
                                <Check className='h-4 w-4 text-green-500 mr-2' />
                              ) : (
                                <X className='h-4 w-4 text-red-500 mr-2' />
                              )}
                              <span>Lowercase letter</span>
                            </div>
                            <div className='flex items-center'>
                              {passwordRequirements.uppercase ? (
                                <Check className='h-4 w-4 text-green-500 mr-2' />
                              ) : (
                                <X className='h-4 w-4 text-red-500 mr-2' />
                              )}
                              <span>Uppercase letter</span>
                            </div>
                            <div className='flex items-center'>
                              {passwordRequirements.number ? (
                                <Check className='h-4 w-4 text-green-500 mr-2' />
                              ) : (
                                <X className='h-4 w-4 text-red-500 mr-2' />
                              )}
                              <span>Number</span>
                            </div>
                            <div className='flex items-center'>
                              {passwordRequirements.special ? (
                                <Check className='h-4 w-4 text-green-500 mr-2' />
                              ) : (
                                <X className='h-4 w-4 text-red-500 mr-2' />
                              )}
                              <span>Special character</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className='space-y-2'>
                        <Label htmlFor='confirmPassword'>Confirm New Password</Label>
                        <div className='relative'>
                          <Input
                            id='confirmPassword'
                            name='confirmPassword'
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            className='pr-10'
                            required
                          />
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                          </Button>
                        </div>
                        {passwordErrors.confirmPassword && (
                          <p className='text-sm text-red-600'>{passwordErrors.confirmPassword}</p>
                        )}
                        {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                          <p className='text-sm text-red-600'>Passwords do not match</p>
                        )}
                      </div>

                      <div className='flex space-x-4 pt-4'>
                        <Button
                          type='submit'
                          disabled={!isPasswordStrong || passwordData.newPassword !== passwordData.confirmPassword}
                          className='flex-1'
                        >
                          Change Password
                        </Button>
                        <Button type='button' variant='outline' onClick={() => setIsPasswordDialogOpen(false)}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};
