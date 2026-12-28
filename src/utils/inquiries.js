// The API stores a single `status` (unread, read, replied, archived) and a lowercase `inquiry_type`.
export function isUnread(inquiry) {
  return inquiry.status === 'unread'
}

export function inquiryTypeLabel(inquiry) {
  const type = inquiry.inquiry_type || ''
  return type.charAt(0).toUpperCase() + type.slice(1)
}
