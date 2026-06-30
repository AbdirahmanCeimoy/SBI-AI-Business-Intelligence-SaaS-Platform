import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ data }) => {
      const { token, ...user } = data;
      setAuth(token, user);
      navigate('/dashboard');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message ?? 'Login failed');
    },
  });
}

export function useUpdateProfile() {
  const updateUser = useAuthStore((s) => s.updateUser);

  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: ({ data }) => {
      updateUser(data);
      toast.success('Profile updated');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message ?? 'Update failed');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => toast.success('Password changed'),
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useResetPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: ({ token, password }) => authApi.resetPassword(token, { password }),
    onSuccess: () => {
      toast.success('Password reset — please sign in');
      navigate('/login');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Reset link invalid or expired'),
  });
}
