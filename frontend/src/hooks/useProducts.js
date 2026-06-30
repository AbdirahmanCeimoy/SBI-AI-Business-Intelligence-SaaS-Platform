import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productsApi } from '@/api/products.api';

const KEYS = {
  all:    (p) => ['products', p],
  detail: (id) => ['product', id],
};

export function useProducts(params) {
  return useQuery({
    queryKey: KEYS.all(params),
    queryFn: () => productsApi.getAll(params).then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product added');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => productsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product updated');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useRestockProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => productsApi.restock(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Stock updated');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message ?? 'Failed'),
  });
}
