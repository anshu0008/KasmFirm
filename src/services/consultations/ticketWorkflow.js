export const COMPLETION_MIN_LENGTH = 20;

export function missingCompletionFields(input = {}) {
  const missing = [];
  if (String(input.reviewNotes || '').trim().length < COMPLETION_MIN_LENGTH) {
    missing.push(`Meeting review (at least ${COMPLETION_MIN_LENGTH} characters)`);
  }
  if (String(input.followUpNotes || '').trim().length < COMPLETION_MIN_LENGTH) {
    missing.push(`Follow-up actions (at least ${COMPLETION_MIN_LENGTH} characters)`);
  }
  return missing;
}

export function applyTicketAction(ticket, action, input = {}) {
  const note = String(input.note || '').trim();
  const assigneeStaffId = input.assigneeStaffId || '';
  const actorStaffId = input.actorStaffId || '';

  if (action === 'assign') {
    if (ticket.status !== 'Open') {
      throw new Error('Only an open ticket can be taken or assigned.');
    }
    if (!assigneeStaffId) {
      throw new Error('Choose an employee for this ticket.');
    }
    return {
      status: 'Assigned',
      assigneeStaffId,
      rejectionNote: '',
      rejectedByStaffId: null,
    };
  }

  if (action === 'claim') {
    if (ticket.status !== 'Assigned') {
      throw new Error('Only an assigned ticket can be claimed.');
    }
    if (ticket.assigneeStaffId !== actorStaffId) {
      throw new Error('This ticket is waiting on another employee.');
    }
    const confirmedDate = String(input.confirmedDate || '').trim();
    const confirmedTime = String(input.confirmedTime || '').trim();
    if (!confirmedDate || !confirmedTime) {
      throw new Error('Enter the agreed date and time before claiming.');
    }
    return {
      status: 'Pending',
      assigneeStaffId: ticket.assigneeStaffId,
      confirmedDate,
      confirmedTime,
    };
  }

  if (action === 'reject') {
    if (ticket.status !== 'Assigned') {
      throw new Error('Only an assigned ticket can be sent back.');
    }
    if (note.length < 8) {
      throw new Error('Write a rejection note of at least 8 characters.');
    }
    return {
      status: 'Open',
      assigneeStaffId: null,
      rejectionNote: note,
      rejectedByStaffId: actorStaffId || null,
      confirmedDate: null,
      confirmedTime: null,
    };
  }

  if (action === 'complete') {
    if (ticket.status !== 'Pending') {
      throw new Error('Only a claimed ticket can be completed.');
    }
    if (ticket.assigneeStaffId !== actorStaffId) {
      throw new Error('This ticket belongs to another employee.');
    }
    const missing = missingCompletionFields(input);
    if (missing.length) {
      throw new Error(`Still needed: ${missing.join(', ')}.`);
    }
    return {
      status: 'Completed',
      reviewNotes: String(input.reviewNotes).trim(),
      followUpNotes: String(input.followUpNotes).trim(),
      completedAt: new Date().toISOString(),
    };
  }

  throw new Error('Unknown ticket action.');
}
