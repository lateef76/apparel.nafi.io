// src/pages/Account.tsx
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  FiUser,
  FiLock,
  FiMapPin,
  FiShoppingBag,
  FiCamera,
  FiEdit2,
  FiTrash2,
  FiSave,
  FiX,
  FiPlus,
  FiCheck,
  FiAlertCircle,
} from 'react-icons/fi';
import {
  getUserProfile,
  updateUserProfile,
  updateDisplayName,
  changePassword,
  uploadProfilePicture,
  saveAddress,
  deleteAddress,
  getUserOrders,
  type UserProfile,
} from '../services/profileService';
import type { Address, Order } from '../types';
import { Link } from 'react-router-dom';

type TabType = 'profile' | 'security' | 'addresses' | 'orders';

export default function Account() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Profile form state
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Address form state
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState<Address>({
    fullName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  useEffect(() => {
    loadUserData();
  }, [user]);

  async function loadUserData() {
    if (!user) return;

    try {
      setLoading(true);
      const [profileData, ordersData] = await Promise.all([
        getUserProfile(user.uid),
        getUserOrders(user.uid, 5),
      ]);

      if (profileData) {
        setUserProfile(profileData);
        setFullName(profileData.full_name || '');
        setPhone(profileData.phone || '');
      }

      if (ordersData.success) {
        setOrders(ordersData.orders);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProfile() {
    if (!user || !userProfile) return;

    setSaving(true);
    setMessage(null);

    try {
      // Update display name in Firebase Auth
      if (fullName !== userProfile.full_name) {
        await updateDisplayName(fullName);
      }

      // Update profile in Firestore
      const result = await updateUserProfile(user.uid, {
        full_name: fullName,
        phone,
      });

      if (result.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setEditingProfile(false);
        await loadUserData();
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!user || !e.target.files || !e.target.files[0]) return;

    const file = e.target.files[0];
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 2MB' });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please upload an image file' });
      return;
    }

    setUploadingPhoto(true);
    setMessage(null);

    try {
      const result = await uploadProfilePicture(user.uid, file);
      if (result.success) {
        setMessage({ type: 'success', text: 'Photo updated successfully!' });
        await loadUserData();
      } else {
        setMessage({ type: 'error', text: 'Failed to upload photo' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const result = await changePassword(currentPassword, newPassword);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setMessage({ type: 'error', text: result.error?.message || 'Failed to change password' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setMessage(null);

    try {
      const result = await saveAddress(
        user.uid,
        addressForm,
        editingAddressIndex !== null ? editingAddressIndex : undefined
      );

      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: editingAddressIndex !== null ? 'Address updated!' : 'Address added!' 
        });
        setShowAddressForm(false);
        setEditingAddressIndex(null);
        resetAddressForm();
        await loadUserData();
      } else {
        setMessage({ type: 'error', text: 'Failed to save address' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAddress(index: number) {
    if (!user || !confirm('Are you sure you want to delete this address?')) return;

    setSaving(true);
    setMessage(null);

    try {
      const result = await deleteAddress(user.uid, index);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Address deleted successfully!' });
        await loadUserData();
      } else {
        setMessage({ type: 'error', text: 'Failed to delete address' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setSaving(false);
    }
  }

  function startEditAddress(index: number) {
    if (!userProfile?.addresses) return;
    setAddressForm(userProfile.addresses[index]);
    setEditingAddressIndex(index);
    setShowAddressForm(true);
  }

  function resetAddressForm() {
    setAddressForm({
      fullName: '',
      email: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States',
    });
  }

  const tabs = [
    { id: 'profile' as TabType, label: 'Profile', icon: FiUser },
    { id: 'security' as TabType, label: 'Security', icon: FiLock },
    { id: 'addresses' as TabType, label: 'Addresses', icon: FiMapPin },
    { id: 'orders' as TabType, label: 'Orders', icon: FiShoppingBag },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-1">Manage your profile and preferences</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center justify-between ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <div className="flex items-center">
              {message.type === 'success' ? (
                <FiCheck className="mr-2" />
              ) : (
                <FiAlertCircle className="mr-2" />
              )}
              <span>{message.text}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-gray-500 hover:text-gray-700">
              <FiX />
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:gap-8">
          {/* Sidebar / Tabs */}
          <div className="lg:w-1/4 mb-6 lg:mb-0">
            <nav className="flex lg:flex-col p-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto no-scrollbar lg:overflow-visible sticky top-16 z-20 lg:static gap-2 py-2 px-2 sm:px-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-shrink-0 lg:w-full flex items-center justify-center lg:justify-start px-4 sm:px-6 py-3.5 text-sm font-bold rounded-xl transition-all duration-300 border-2 ${
                      activeTab === tab.id
                        ? "bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-200 scale-[1.02]"
                        : "text-gray-500 bg-white border-transparent hover:border-primary-100 hover:bg-primary-50 hover:text-primary-700"
                    }`}
                  >
                    <Icon className="lg:mr-3 h-5 w-5" />
                    <span className="ml-2 lg:ml-0 whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 min-h-[500px]">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
                    {!editingProfile && (
                      <button
                        onClick={() => setEditingProfile(true)}
                        className="flex items-center text-primary-600 hover:text-primary-700"
                      >
                        <FiEdit2 className="mr-1" />
                        Edit
                      </button>
                    )}
                  </div>

                  {/* Profile Photo */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-start mb-8 text-center sm:text-left">
                    <div className="relative mb-4 sm:mb-0">
                      {userProfile?.photoURL ? (
                        <img
                          src={userProfile.photoURL}
                          alt="Profile"
                          className="w-24 h-24 rounded-full object-cover ring-4 ring-primary-50"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center ring-4 ring-primary-50">
                          <FiUser className="w-12 h-12 text-primary-600" />
                        </div>
                      )}
                      <label
                        htmlFor="photo-upload"
                        className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg cursor-pointer hover:bg-gray-50 border border-gray-200 transition-transform active:scale-95"
                      >
                        {uploadingPhoto ? (
                          <div className="animate-spin h-4 w-4 border-2 border-primary-600 border-t-transparent rounded-full" />
                        ) : (
                          <FiCamera className="w-4 h-4 text-gray-600" />
                        )}
                      </label>
                      <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploadingPhoto}
                      />
                    </div>
                    <div className="sm:ml-6">
                      <h3 className="text-xl font-bold text-gray-900">
                        {userProfile?.full_name || 'User'}
                      </h3>
                      <p className="text-sm font-medium text-gray-600">{userProfile?.email}</p>
                      <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">
                        Member since {new Date(userProfile?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  {/* Profile Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      {editingProfile ? (
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                        />
                      ) : (
                        <p className="text-gray-900">{userProfile?.full_name || 'Not set'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <p className="text-gray-900">{userProfile?.email}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      {editingProfile ? (
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(555) 123-4567"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                        />
                      ) : (
                        <p className="text-gray-900">{userProfile?.phone || 'Not set'}</p>
                      )}
                    </div>

                    {editingProfile && (
                      <div className="flex space-x-3 pt-4">
                        <button
                          onClick={handleUpdateProfile}
                          disabled={saving}
                          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                        >
                          <FiSave className="mr-2" />
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          onClick={() => {
                            setEditingProfile(false);
                            setFullName(userProfile?.full_name || '');
                            setPhone(userProfile?.phone || '');
                          }}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Security Settings</h2>

                  <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                    >
                      <FiLock className="mr-2" />
                      {saving ? 'Updating...' : 'Change Password'}
                    </button>
                  </form>
                </div>
              )}

              {/* Addresses Tab */}
              {activeTab === 'addresses' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Saved Addresses</h2>
                    {!showAddressForm && (
                      <button
                        onClick={() => {
                          resetAddressForm();
                          setShowAddressForm(true);
                          setEditingAddressIndex(null);
                        }}
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                      >
                        <FiPlus className="mr-2" />
                        Add Address
                      </button>
                    )}
                  </div>

                  {showAddressForm ? (
                    <form onSubmit={handleSaveAddress} className="space-y-4 mb-6 border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            value={addressForm.fullName}
                            onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone *
                          </label>
                          <input
                            type="tel"
                            value={addressForm.phone}
                            onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Address Line 1 *
                        </label>
                        <input
                          type="text"
                          value={addressForm.addressLine1}
                          onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Address Line 2
                        </label>
                        <input
                          type="text"
                          value={addressForm.addressLine2}
                          onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            City *
                          </label>
                          <input
                            type="text"
                            value={addressForm.city}
                            onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            State *
                          </label>
                          <input
                            type="text"
                            value={addressForm.state}
                            onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            ZIP Code *
                          </label>
                          <input
                            type="text"
                            value={addressForm.zipCode}
                            onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-400"
                          />
                        </div>
                      </div>

                      <div className="flex space-x-3 pt-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                        >
                          <FiSave className="mr-2" />
                          {saving ? 'Saving...' : 'Save Address'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddressForm(false);
                            setEditingAddressIndex(null);
                            resetAddressForm();
                          }}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : null}

                  {/* Address List */}
                  {userProfile?.addresses && userProfile.addresses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {userProfile.addresses.map((address, index) => (
                        <div
                          key={index}
                          className="group relative bg-white border border-gray-200 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all duration-300"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="font-bold text-gray-900 group-hover:text-primary-700 transition-colors uppercase text-xs tracking-widest">{address.fullName}</h3>
                              <p className="text-[10px] text-gray-400 font-medium">SHIPPING ADDRESS</p>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => startEditAddress(index)}
                                className="text-primary-600 hover:text-primary-700"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteAddress(index)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{address.addressLine1}</p>
                          {address.addressLine2 && (
                            <p className="text-sm text-gray-600">{address.addressLine2}</p>
                          )}
                          <p className="text-sm text-gray-600">
                            {address.city}, {address.state} {address.zipCode}
                          </p>
                          <p className="text-sm text-gray-600 mt-2">{address.phone}</p>
                        </div>
                      ))}
                    </div>
                  ) : !showAddressForm ? (
                    <div className="text-center py-12">
                      <FiMapPin className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No addresses</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Add an address to make checkout faster
                      </p>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Orders</h2>

                  {orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <Link
                          key={order.id}
                          to={`/order/${order.id}`}
                          className="group block bg-white border border-gray-100 rounded-xl p-5 hover:border-primary-300 hover:shadow-soft transition-all duration-300 mb-4"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-medium text-gray-900">Order #{order.id?.slice(0, 8) || 'N/A'}</p>
                              <p className="text-sm text-gray-600">
                                {order.created_at ? (
                                  order.created_at.toDate 
                                    ? new Date(order.created_at.toDate()).toLocaleDateString()
                                    : new Date(order.created_at).toLocaleDateString()
                                ) : 'N/A'}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                order.status === 'delivered'
                                  ? 'bg-green-100 text-green-800'
                                  : order.status === 'shipped'
                                  ? 'bg-primary-100 text-primary-600'
                                  : order.status === 'processing'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-600">
                              {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                            </p>
                            <p className="font-semibold text-gray-900">GH₵{(Number(order.total_amount) || 0).toFixed(2)}</p>
                          </div>
                        </Link>
                      ))}
                      <Link
                        to="/orders"
                        className="block w-full text-center py-4 text-sm font-bold text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-all duration-300 border-2 border-dashed border-primary-200"
                      >
                        View All Order History
                      </Link>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FiShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Start shopping to see your orders here
                      </p>
                      <Link
                        to="/shop"
                        className="mt-4 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
