import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KasmBox,
  KasmButton,
  KasmCard,
  KasmChip,
  KasmGrid,
  KasmIcon,
  KasmIconButton,
  KasmNoDataPresent,
  KasmSectionCard,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { CalendarConnection } from '../../components/admin/CalendarConnection';
import { ConsultationWorkflowDialogs, useConsultationWorkflow } from '../../components/admin/ConsultationWorkflow';
import { useAuth } from '../../context/AuthContext';
import { useConsultations, useNewsletters, useSubscribers } from '../../services/query/useApiQueries';
import { consultationStatusColor } from '../../types';
import { useInsights } from '../../services/query/useInsights';
import { DashboardSkeleton, LoadingRegion } from '../../components/ui/Skeleton';

const clamp = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

export const AdminDashboard = () => {
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();
  const workflow = useConsultationWorkflow();
  const insightsQuery = useInsights();
  const newslettersQuery = useNewsletters();
  const subscribersQuery = useSubscribers();
  const consultationsQuery = useConsultations();
  const insights = insightsQuery.data || [];
  const newsletters = newslettersQuery.data || [];
  const subscribers = subscribersQuery.data || [];
  const consultations = consultationsQuery.data || [];
  const loading = [insightsQuery, newslettersQuery, subscribersQuery, consultationsQuery].some((query) => query.isPending);
  const canManage = hasPermission('manage_consultations');

  const mine = consultations.filter((item) => (
    item.assigneeStaffId === user?.staffId && (item.status === 'Assigned' || item.status === 'Pending')
  ));
  const assignedToMe = mine.filter((item) => item.status === 'Assigned').length;
  const pendingMine = mine.filter((item) => item.status === 'Pending').length;
  const openQueue = consultations.filter((item) => item.status === 'Open').length;

  if (loading) {
    return (
      <LoadingRegion label="Loading dashboard">
        <DashboardSkeleton />
      </LoadingRegion>
    );
  }

  const metrics = [
    ['Waiting on you', assignedToMe, 'Assigned tickets to claim or send back', 'users'],
    ['Claimed by you', pendingMine, 'Stay here until the follow-up is saved', 'clock'],
    ['Open queue', openQueue, canManage ? 'Ready to take or assign' : 'Firm-wide open tickets', 'phone'],
    ['Active subscribers', subscribers.filter((item) => item.status === 'Active').length, `${newsletters.filter((item) => item.status === 'Scheduled').length} campaigns scheduled`, 'mail'],
  ];

  return (
    <KasmStack spacing={2} sx={{ pb: 6 }}>
      <KasmBox sx={{ p: { xs: 3, sm: 4 }, borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
        <KasmStack spacing={1} sx={{ minWidth: 0 }}>
          <KasmBox>
            <KasmTypography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.12em' }}>{user?.role || 'Staff portal'}</KasmTypography>
            <KasmTypography variant="h4" component="h1" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>Welcome back, {user?.name}</KasmTypography>
            <KasmBox sx={{ width: 56, height: 3, bgcolor: 'gold.main', borderRadius: 0.5, mt: 1.5 }} />
          </KasmBox>
          <KasmTypography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>Tickets assigned to you stay here until you send them back or finish the follow-up after the meeting.</KasmTypography>
        </KasmStack>
        <KasmStack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {canManage && (
            <KasmButton variant="contained" onClick={() => navigate('/admin/consultations')} startIcon={<KasmIcon name="phone" size={18} />}>Enquiry queue</KasmButton>
          )}
          <KasmButton variant="outlined" onClick={() => navigate('/admin/insights/new')} startIcon={<KasmIcon name="notebook-pen" size={18} />}>New insight</KasmButton>
        </KasmStack>
      </KasmBox>

      <CalendarConnection />

      <KasmGrid container spacing={2}>
        {metrics.map(([label, value, detail, icon]) => (
          <KasmGrid key={label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <KasmCard variant="outlined" elevation={1} disableContentPadding sx={{ borderRadius: 0.5, height: '100%', p: 2.5 }}>
              <KasmBox sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, height: '100%' }}>
                <KasmBox sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  <KasmTypography variant="caption" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1.4 }}>{label}</KasmTypography>
                  <KasmTypography sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>{value}</KasmTypography>
                  <KasmTypography sx={{ fontSize: 12, lineHeight: 1.45, color: 'text.secondary' }}>{detail}</KasmTypography>
                </KasmBox>
                <KasmBox sx={{ width: 44, height: 44, borderRadius: 0.5, bgcolor: 'secondary.light', color: 'primary.main', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <KasmIcon name={icon} size={22} />
                </KasmBox>
              </KasmBox>
            </KasmCard>
          </KasmGrid>
        ))}
      </KasmGrid>

      <KasmGrid container spacing={2}>
        <KasmGrid size={{ xs: 12, lg: 7 }}>
          <KasmSectionCard
            title="Your tickets"
            subtitle={`Assigned and claimed work for ${user?.name}`}
            headerActions={canManage ? (
              <KasmTypography component={Link} to="/admin/consultations" variant="caption" sx={{ fontWeight: 800, color: 'primary.main', textDecoration: 'none' }}>
                Open queue ({openQueue})
              </KasmTypography>
            ) : null}
          >
            <KasmStack spacing={2}>
              {mine.map((item) => (
                <KasmBox key={item.id} sx={{ p: 2, borderRadius: 0.5, border: 1, borderColor: 'divider', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
                  <KasmBox sx={{ minWidth: 0 }}>
                    <KasmTypography sx={{ fontWeight: 800, fontSize: 14 }}>{item.fullName} {item.company ? `(${item.company})` : ''}</KasmTypography>
                    <KasmTypography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>{item.serviceInterestedIn}</KasmTypography>
                    <KasmTypography variant="caption" color="text.secondary">
                      {item.status === 'Pending' && item.confirmedDate
                        ? `Agreed ${item.confirmedDate} · ${item.confirmedTime || ''}`
                        : `Asked for ${item.preferredDate || 'the earliest date'} · ${item.preferredTime || 'business hours'}`}
                    </KasmTypography>
                    <KasmTypography variant="caption" color="text.secondary" sx={clamp}>{item.message}</KasmTypography>
                    {item.meetUrl && (
                      <KasmTypography component="a" href={item.meetUrl} target="_blank" rel="noreferrer" variant="caption" sx={{ fontWeight: 700, color: 'primary.main', textDecoration: 'none' }}>
                        Open Meet
                      </KasmTypography>
                    )}
                  </KasmBox>
                  <KasmStack spacing={1} sx={{ alignItems: { xs: 'stretch', sm: 'flex-end' }, minWidth: { sm: 140 } }}>
                    <KasmChip label={item.status} size="small" color={consultationStatusColor(item.status)} />
                    {item.status === 'Assigned' && (
                      <KasmStack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                        <KasmButton size="small" onClick={() => workflow.openClaim(item)} loading={workflow.busy}>Claim</KasmButton>
                        <KasmButton size="small" variant="outlined" color="error" onClick={() => workflow.openReject(item)}>Send back</KasmButton>
                      </KasmStack>
                    )}
                    {item.status === 'Pending' && (
                      <KasmButton size="small" onClick={() => workflow.openComplete(item)}>Complete follow-up</KasmButton>
                    )}
                  </KasmStack>
                </KasmBox>
              ))}
              {mine.length === 0 && (
                <KasmNoDataPresent
                  title="Nothing is waiting on your dashboard."
                  message={
                    canManage
                      ? 'Take an open ticket from the enquiry queue.'
                      : 'A colleague will assign work to you when it is ready.'
                  }
                  variant="iconWithText"
                  height="auto"
                >
                  {canManage && (
                    <KasmBox sx={{ mt: 1 }}>
                      <KasmButton variant="outlined" onClick={() => navigate('/admin/consultations')}>
                        Open enquiry queue
                      </KasmButton>
                    </KasmBox>
                  )}
                </KasmNoDataPresent>
              )}
            </KasmStack>
          </KasmSectionCard>
        </KasmGrid>
        <KasmGrid size={{ xs: 12, lg: 5 }}>
          <KasmSectionCard
            title="Recent Articles"
            subtitle="Publications on Public Insights Hub"
            headerActions={(
              <KasmTypography component={Link} to="/admin/insights" variant="caption" sx={{ fontWeight: 800, color: 'primary.main', textDecoration: 'none' }}>
                Manage Articles
              </KasmTypography>
            )}
          >
            <KasmStack spacing={2}>
              {insights.length === 0 ? (
                <KasmNoDataPresent
                  message="No articles published yet."
                  variant="iconWithText"
                  height="auto"
                />
              ) : (
                insights.slice(0, 4).map((item) => (
                  <KasmBox key={item.id} sx={{ p: 2, borderRadius: 0.5, border: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <KasmBox sx={{ minWidth: 0 }}>
                      <KasmTypography sx={{ fontSize: 10, fontWeight: 800, color: 'primary.main', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{item.category} • {item.status}</KasmTypography>
                      <KasmTypography variant="caption" sx={{ fontWeight: 800, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.title}</KasmTypography>
                      <KasmTypography sx={{ fontSize: 10, color: 'text.disabled' }}>By {item.author.name} • {item.readTimeMinutes} min</KasmTypography>
                    </KasmBox>
                    <KasmIconButton component={Link} to={`/admin/insights/edit/${item.id}`} aria-label="Edit Article" title="Edit Article">
                      <KasmIcon name="pencil" size={16} />
                    </KasmIconButton>
                  </KasmBox>
                ))
              )}
            </KasmStack>
          </KasmSectionCard>
        </KasmGrid>
      </KasmGrid>
      <ConsultationWorkflowDialogs workflow={workflow} />
    </KasmStack>
  );
};
