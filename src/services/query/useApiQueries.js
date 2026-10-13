import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { queryKeys } from './queryKeys';

export function useNewsletters() {
  return useQuery({ queryKey: queryKeys.newsletters.list(), queryFn: api.newsletters.getAll });
}

export function useNewsletter(id) {
  return useQuery({
    queryKey: queryKeys.newsletters.detail(id),
    queryFn: async () => (await api.newsletters.getById(id)) ?? null,
    enabled: Boolean(id),
  });
}

export function useSubscribers() {
  return useQuery({ queryKey: queryKeys.subscribers.list(), queryFn: api.subscribers.getAll });
}

export function useConsultations() {
  return useQuery({ queryKey: queryKeys.consultations.list(), queryFn: api.consultations.getAll });
}

export function useMedia() {
  return useQuery({ queryKey: queryKeys.media.list(), queryFn: api.media.getAll });
}

export function useStaff() {
  return useQuery({ queryKey: queryKeys.staff.list(), queryFn: api.staff.getAll });
}

export function useApiMutation({ mutationFn, invalidateKey }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invalidateKey }),
  });
}

export const domainMutations = {
  newsletters: {
    create: api.newsletters.create,
    update: ({ id, updates }) => api.newsletters.update(id, updates),
    remove: api.newsletters.delete,
    sendNow: api.newsletters.sendNow,
    invalidateKey: queryKeys.newsletters.all,
  },
  subscribers: {
    subscribe: ({ email, source }) => api.subscribers.subscribe(email, source),
    toggleStatus: api.subscribers.toggleStatus,
    remove: api.subscribers.delete,
    invalidateKey: queryKeys.subscribers.all,
  },
  consultations: {
    submit: api.consultations.submit,
    updateStatus: ({ id, status, notes }) => api.consultations.updateStatus(id, status, notes),
    remove: api.consultations.delete,
    invalidateKey: queryKeys.consultations.all,
  },
  media: {
    upload: ({ title, url, category }) => api.media.upload(title, url, category),
    uploadFile: ({ file, title, category }) => api.media.uploadFile(file, title, category),
    remove: api.media.delete,
    invalidateKey: queryKeys.media.all,
  },
  staff: {
    create: api.staff.create,
    remove: api.staff.delete,
    invalidateKey: queryKeys.staff.all,
  },
};

function useDomainAction(domain, action) {
  const spec = domainMutations[domain];
  return useApiMutation({ mutationFn: spec[action], invalidateKey: spec.invalidateKey });
}

export function useCreateNewsletter() {
  return useDomainAction('newsletters', 'create');
}

export function useUpdateNewsletter() {
  return useDomainAction('newsletters', 'update');
}

export function useDeleteNewsletter() {
  return useDomainAction('newsletters', 'remove');
}

export function useSendNewsletter() {
  return useDomainAction('newsletters', 'sendNow');
}

export function useAddSubscriber() {
  return useDomainAction('subscribers', 'subscribe');
}

export function useToggleSubscriberStatus() {
  return useDomainAction('subscribers', 'toggleStatus');
}

export function useDeleteSubscriber() {
  return useDomainAction('subscribers', 'remove');
}

export function useUpdateConsultationStatus() {
  return useDomainAction('consultations', 'updateStatus');
}

export function useUploadMedia() {
  return useDomainAction('media', 'upload');
}

export function useUploadMediaFile() {
  return useDomainAction('media', 'uploadFile');
}

export function useDeleteMedia() {
  return useDomainAction('media', 'remove');
}
