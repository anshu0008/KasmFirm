export const queryKeys = {
  insights: {
    all: ['insights'],
    lists: () => [...queryKeys.insights.all, 'list'],
    list: (publishedOnly = false) => [...queryKeys.insights.lists(), { publishedOnly }],
    details: () => [...queryKeys.insights.all, 'detail'],
    detail: (slug) => [...queryKeys.insights.details(), slug],
  },
  newsletters: {
    all: ['newsletters'],
    list: () => [...queryKeys.newsletters.all, 'list'],
    detail: (id) => [...queryKeys.newsletters.all, 'detail', id],
  },
  subscribers: {
    all: ['subscribers'],
    list: () => [...queryKeys.subscribers.all, 'list'],
  },
  consultations: {
    all: ['consultations'],
    list: () => [...queryKeys.consultations.all, 'list'],
  },
  media: {
    all: ['media'],
    list: () => [...queryKeys.media.all, 'list'],
  },
  staff: {
    all: ['staff'],
    list: () => [...queryKeys.staff.all, 'list'],
    assignees: () => [...queryKeys.staff.all, 'assignees'],
  },
  calendar: {
    all: ['calendar'],
    status: () => [...queryKeys.calendar.all, 'status'],
  },
};
