import React, { useState } from 'react';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmDropdownInput,
  KasmGrid,
  KasmInput,
  KasmModal,
  KasmNoDataPresent,
  KasmSectionCard,
  KasmSnackbar,
  KasmStack,
  KasmTable,
  KasmTableBody,
  KasmTableCell,
  KasmTableHead,
  KasmTableRow,
  KasmTableRowActions,
  KasmTypography,
} from '../../components/common/package';
import { useAuth } from '../../context/AuthContext';
import {
  useCreateStaff,
  useDeleteStaff,
  useStaff,
  useUpdateStaffRole,
} from '../../services/query/useApiQueries';
import { UserRoles } from '../../types';
import { validateEmailFormat } from '../../utils/emailValidator';
import { friendlyPortalError } from '../../utils/portalErrors';
import { LoadingRegion, StaffDirectorySkeleton } from '../../components/ui/Skeleton';

const roles = Object.values(UserRoles).map((role) => ({ label: role, value: role }));

export const AdminSettings = () => {
  const { user, hasPermission } = useAuth();
  const canManageStaff = hasPermission('manage_staff_roles');
  const staffQuery = useStaff(canManageStaff);
  const createStaff = useCreateStaff();
  const updateRole = useUpdateStaffRole();
  const deleteStaff = useDeleteStaff();

  const [draft, setDraft] = useState({ name: '', email: '', role: UserRoles.STAFF_ASSOCIATE });
  const [formError, setFormError] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [toast, setToast] = useState('');

  const staff = staffQuery.data || [];
  const savingStaff = createStaff.isPending;

  const addStaff = async (event) => {
    event.preventDefault();
    const check = validateEmailFormat(draft.email);
    if (!check.isValid || draft.name.trim().length < 2) {
      setFormError('Enter a name and a valid work email.');
      return;
    }
    setFormError('');
    try {
      await createStaff.mutateAsync({
        name: draft.name.trim(),
        email: check.cleanEmail,
        role: draft.role,
      });
      setToast(`${draft.name.trim()} can now sign in with Google using ${check.cleanEmail}.`);
      setDraft({ name: '', email: '', role: UserRoles.STAFF_ASSOCIATE });
    } catch (error) {
      setFormError(friendlyPortalError(error));
    }
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    try {
      await deleteStaff.mutateAsync(removeTarget.id);
      setToast(`${removeTarget.name} can no longer sign in.`);
      setRemoveTarget(null);
    } catch (error) {
      setFormError(friendlyPortalError(error));
      setRemoveTarget(null);
    }
  };

  return (
    <KasmStack spacing={2} sx={{ width: '100%', minWidth: 0, pb: 6 }}>
      <KasmStack spacing={1} sx={{ minWidth: 0 }}>
        <KasmBox>
          <KasmTypography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.12em' }}>
            Staff portal
          </KasmTypography>
          <KasmTypography component="h1" sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            {canManageStaff ? 'Settings' : 'Staff'}
          </KasmTypography>
        </KasmBox>
        <KasmTypography variant="body2" color="text.secondary" sx={{ maxWidth: 640 }}>
          Add a colleague with the Google email they will use to sign in, then choose their role.
        </KasmTypography>
      </KasmStack>

      {formError && <KasmAlert severity="error" onClose={() => setFormError('')}>{formError}</KasmAlert>}
      {staffQuery.isError && <KasmAlert severity="error">{friendlyPortalError(staffQuery.error)}</KasmAlert>}

      {canManageStaff && (
        <>
          <KasmSectionCard
            component="form"
            onSubmit={addStaff}
            title="Add an employee"
            subtitle="Enter the name and the Google email this person will use to sign in."
          >
            <KasmStack spacing={2}>
              <KasmGrid container spacing={2}>
                <KasmGrid size={{ xs: 12, md: 4 }}>
                  <KasmInput id="staff-name" name="name" label="Name" placeholder="Full name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required fullWidth />
                </KasmGrid>
                <KasmGrid size={{ xs: 12, md: 4 }}>
                  <KasmInput id="staff-email" name="email" label="Work email" type="email" placeholder="name@firm.com" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} required fullWidth />
                </KasmGrid>
                <KasmGrid size={{ xs: 12, md: 4 }}>
                  <KasmDropdownInput id="staff-role" name="role" label="Role" placeholder="Select a role" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} options={roles} />
                </KasmGrid>
              </KasmGrid>
              <KasmBox>
                <KasmButton type="submit" variant="contained" loading={savingStaff} disabled={savingStaff} aria-busy={savingStaff}>
                  Add employee
                </KasmButton>
              </KasmBox>
            </KasmStack>
          </KasmSectionCard>

          <KasmSectionCard
            title="Team members"
            subtitle="Roles control portal access. Colleagues sign in with the Google email listed here."
          >
            <KasmStack spacing={2}>
              {staffQuery.isPending ? (
                <LoadingRegion label="Loading staff">
                  <StaffDirectorySkeleton />
                </LoadingRegion>
              ) : staff.length === 0 ? (
                <KasmNoDataPresent
                  title="No staff profiles yet"
                  message="Add the first employee above."
                  variant="iconWithText"
                  height="auto"
                />
              ) : (
                <KasmTable minWidth={640} ariaLabel="Staff directory">
                  <KasmTableHead>
                    <KasmTableRow>
                      <KasmTableCell header>Name</KasmTableCell>
                      <KasmTableCell header>Email</KasmTableCell>
                      <KasmTableCell header>Role</KasmTableCell>
                      <KasmTableCell header align="right">Access</KasmTableCell>
                    </KasmTableRow>
                  </KasmTableHead>
                  <KasmTableBody>
                    {staff.map((member) => {
                      const isSelf = member.id === user?.id || member.email === user?.email;
                      return (
                        <KasmTableRow key={member.id}>
                          <KasmTableCell sx={{ wordBreak: 'break-word', verticalAlign: 'middle' }}>{member.name}</KasmTableCell>
                          <KasmTableCell sx={{ wordBreak: 'break-word', verticalAlign: 'middle' }}>{member.email}</KasmTableCell>
                          <KasmTableCell sx={{ verticalAlign: 'middle' }}>
                            <KasmDropdownInput
                              id={`staff-role-${member.id}`}
                              name={`staff-role-${member.id}`}
                              label={`Role for ${member.name}`}
                              size="small"
                              placeholder="Select a role"
                              value={member.role}
                              disabled={isSelf || updateRole.isPending}
                              options={roles}
                              onChange={async (event) => {
                                try {
                                  await updateRole.mutateAsync({ id: member.id, role: event.target.value });
                                  setToast(`${member.name} is now ${event.target.value}.`);
                                } catch (error) {
                                  setFormError(friendlyPortalError(error));
                                }
                              }}
                            />
                          </KasmTableCell>
                          <KasmTableCell align="right" sx={{ verticalAlign: 'middle' }}>
                            {!isSelf && (
                              <KasmTableRowActions
                                id={`staff-actions-${member.id}`}
                                items={[
                                  {
                                    id: 'remove',
                                    label: 'Remove access',
                                    color: 'error.main',
                                    onClick: () => setRemoveTarget(member),
                                  },
                                ]}
                              />
                            )}
                          </KasmTableCell>
                        </KasmTableRow>
                      );
                    })}
                  </KasmTableBody>
                </KasmTable>
              )}
            </KasmStack>
          </KasmSectionCard>
        </>
      )}

      <KasmModal
        open={Boolean(removeTarget)}
        handleClose={() => setRemoveTarget(null)}
        title="Remove staff access?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to remove portal access for <strong>{removeTarget?.name || 'this staff member'}</strong>?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                They will lose portal access immediately. Their Google account stays as it is.
              </KasmTypography>
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => setRemoveTarget(null)}>Cancel</KasmButton>
            <KasmButton variant="error" onClick={confirmRemove} loading={deleteStaff.isPending} disabled={deleteStaff.isPending} aria-busy={deleteStaff.isPending}>
              Remove access
            </KasmButton>
          </KasmStack>
        )}
      />

      <KasmSnackbar
        open={Boolean(toast)}
        autoHideDuration={5000}
        message={toast}
        onClose={() => setToast('')}
        color="success"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </KasmStack>
  );
};
