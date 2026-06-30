import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customersApi } from '@/api/customers.api';

export function useCustomers(params) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: () => customersApi.getAll(params).then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer added');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => customersApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer updated');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}
