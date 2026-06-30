import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { companyApi } from '@/api/company.api';

export function useCompany() {
  return useQuery({
    queryKey: ['company'],
    queryFn: () => companyApi.getMine().then((r) => r.data),
    staleTime: 300_000,
  });
}

export function useUpdateCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: companyApi.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company'] });
      toast.success('Company settings updated');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}
