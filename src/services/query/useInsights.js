import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { queryKeys } from './queryKeys';

export function useInsights({ publishedOnly = false } = {}) {
  return useQuery({
    queryKey: queryKeys.insights.list(publishedOnly),
    queryFn: () => api.insights.getAll(publishedOnly),
  });
}

export function useInsight(slug) {
  return useQuery({
    queryKey: queryKeys.insights.detail(slug),
    queryFn: () => api.insights.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateInsight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.insights.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.insights.all }),
  });
}

export function useUpdateInsight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }) => api.insights.update(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.insights.all }),
  });
}

export function useDeleteInsight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.insights.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.insights.all }),
  });
}
