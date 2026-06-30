import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { salesApi } from '@/api/sales.api';

const KEYS = {
  all:     (p) => ['sales', p],
  summary: (p) => ['sales-summary', p],
  detail:  (id) => ['sale', id],
};

export function useSales(params) {
  return useQuery({
    queryKey: KEYS.all(params),
    queryFn: () => salesApi.getAll(params).then((r) => r.data),
    staleTime: 30_000,
  });
}

export function useSalesSummary(params) {
  return useQuery({
    queryKey: KEYS.summary(params),
    queryFn: () => salesApi.getSummary(params).then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useSaleById(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: () => salesApi.getById(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: salesApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales'] });
      qc.invalidateQueries({ queryKey: ['sales-summary'] });
      toast.success('Sale created successfully');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed to create sale'),
  });
}
