/**
 * Security Rules Specification Tests ("Dirty Dozen" Payloads)
 * Verifies all 12 adversarial payloads against CLC Imobiliária Firestore rules invariants.
 */

export interface SecurityTestCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    collection: '/admins/{ownUid}',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin attempts self-assignment into /admins collection.',
    payload: { uid: 'attacker_uid', email: 'attacker@example.com', name: 'Attacker', role: 'admin' },
  },
  {
    id: 'DD-02',
    collection: '/properties/prop-1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Unverified email token spoofing admin email is rejected by email_verified == true.',
  },
  {
    id: 'DD-03',
    collection: '/leads/lead-1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Authenticated non-admin attempts to read customer PII in /leads.',
  },
  {
    id: 'DD-04',
    collection: '/leads',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated or non-admin client attempts to scrape /leads.',
  },
  {
    id: 'DD-05',
    collection: '/properties/draft-1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Public visitor attempts to read unpublished draft property.',
  },
  {
    id: 'DD-06',
    collection: '/leads/lead-2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Public lead submission injects shadow field adminNotes or isVerified.',
    payload: { source: 'contact_page', name: 'Test', phone: '11999999999', subject: 'Hi', status: 'novo', isVerified: true },
  },
  {
    id: 'DD-07',
    collection: '/leads/lead-3',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Public lead submission attempts status forgery (status != novo).',
    payload: { source: 'contact_page', name: 'Test', phone: '11999999999', subject: 'Hi', status: 'concluido' },
  },
  {
    id: 'DD-08',
    collection: '/properties/prop-2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Client supplies forged timestamp != request.time.',
  },
  {
    id: 'DD-09',
    collection: '/properties/prop-1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Update attempts to mutate immutable createdBy or createdAt.',
  },
  {
    id: 'DD-10',
    collection: '/leads/invalid$id@poison',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'ID poisoning rejected by isValidId(leadId) regex & length guard.',
  },
  {
    id: 'DD-11',
    collection: '/leads/lead-4',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Value poisoning with boolean phone or >2000 char message.',
    payload: { source: 'contact_page', name: 'Test', phone: true, subject: 'Hi', status: 'novo' },
  },
  {
    id: 'DD-12',
    collection: '/properties/prop-3',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Array exhaustion with >10 imageUrls or non-string features[0].',
  },
];
