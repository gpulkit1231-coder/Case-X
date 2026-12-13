const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^\+?[\d\s().-]{7,20}$/;
const safeDate = value => Boolean(value) && !Number.isNaN(Date.parse(value));

export const validateEmail = value => {
  const email = String(value || '').trim().toLowerCase();
  return emailPattern.test(email) ? '' : 'Enter a valid email address.';
};

export const validatePassword = value => {
  const password = String(value || '');
  const errors = [];
  if (password.length < 8 || password.length > 64) errors.push('Use 8–64 characters.');
  if (!/[A-Z]/.test(password)) errors.push('Add an uppercase letter.');
  if (!/[a-z]/.test(password)) errors.push('Add a lowercase letter.');
  if (!/\d/.test(password)) errors.push('Add a number.');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('Add a special character.');
  return errors;
};

export const validateOtp = value => /^\d{6}$/.test(String(value || '').trim()) ? '' : 'Enter the six-digit numeric verification code.';

export const validateForm = (kind, values, { cases = [], caseId, editingId, evidence = [] } = {}) => {
  const errors = {};
  const text = key => String(values?.[key] ?? '').trim();
  const requireText = (key, label, min, max) => {
    const value = text(key);
    if (!value) errors[key] = `${label} is required.`;
    else if (value.length < min) errors[key] = `${label} must be at least ${min} characters.`;
    else if (value.length > max) errors[key] = `${label} must be ${max} characters or fewer.`;
  };
  const validCase = id => cases.some(record => record.id === id);

  if (kind === 'case') {
    requireText('title', 'Case title', 5, 100);
    requireText('location', 'Location', 2, 200);
    requireText('description', 'Case description', 20, 1000);
    if (!text('id')) errors.id = 'Case ID is required.';
    else if (!editingId && cases.some(record => record.id.toLowerCase() === text('id').toLowerCase())) errors.id = 'This case ID is already in use.';
    if (!text('category')) errors.category = 'Crime category is required.';
    if (!text('priority')) errors.priority = 'Priority is required.';
    if (!safeDate(values?.incidentDate)) errors.incidentDate = 'Enter a valid incident date and time.';
    if (values?.assignedTo !== undefined && !text('assignedTo')) errors.assignedTo = 'Assigned investigator is required.';
  }
  if (kind === 'evidence') {
    requireText('title', 'Evidence name', 3, 100);
    requireText('code', 'Evidence ID', 1, 50);
    requireText('description', 'Description', 10, 1000);
    requireText('locationFound', 'Collection location', 2, 200);
    if (!text('category')) errors.category = 'Evidence category is required.';
    if (!validCase(caseId)) errors.caseId = 'Choose an existing case.';
    if (!safeDate(values?.timestamp)) errors.timestamp = 'Enter a valid collection date.';
    const duplicate = evidence.some(item => String(item.code || '').toLowerCase() === text('code').toLowerCase() && item.id !== editingId);
    if (duplicate) errors.code = 'This evidence ID is already in use.';
  }
  if (kind === 'suspect' || kind === 'witness') {
    requireText('name', 'Full name', 3, 60);
    if (!validCase(caseId)) errors.caseId = 'Choose an existing case.';
    if (text('email') && validateEmail(text('email'))) errors.email = 'Enter a valid email address.';
    if (text('phone') && !phonePattern.test(text('phone'))) errors.phone = 'Enter a valid phone number.';
    if (kind === 'suspect' && values?.age !== undefined && values.age !== '' && (!Number.isInteger(Number(values.age)) || Number(values.age) < 1 || Number(values.age) > 120)) errors.age = 'Age must be between 1 and 120.';
    if (kind === 'witness' && values?.interviewDate && !safeDate(values.interviewDate)) errors.interviewDate = 'Enter a valid interview date.';
    if (kind === 'witness' && values?.statement !== undefined && text('statement').length < 10) errors.statement = 'A statement must be at least 10 characters.';
  }
  if (kind === 'task') {
    requireText('title', 'Task title', 3, 120);
    if (!text('priority')) errors.priority = 'Priority is required.';
    if (values?.dueDate && !safeDate(values.dueDate)) errors.dueDate = 'Enter a valid due date.';
    if (values?.caseId && !validCase(values.caseId)) errors.caseId = 'Choose an existing case.';
  }
  if (kind === 'note') {
    requireText('title', 'Note title', 3, 100);
    requireText('content', 'Note content', 10, 5000);
    if (values?.caseId && !validCase(values.caseId)) errors.caseId = 'Choose an existing case.';
  }
  return errors;
};

export const validateUpload = (file, { maxBytes = 25 * 1024 * 1024, acceptedTypes = [] } = {}) => {
  if (!file) return 'Choose a file first.';
  if (file.size > maxBytes) return `File is too large. Maximum size is ${Math.round(maxBytes / 1024 / 1024)} MB.`;
  if (acceptedTypes.length && !acceptedTypes.includes(file.type)) return 'This file type is not supported.';
  return '';
};
