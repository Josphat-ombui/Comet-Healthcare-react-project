// Original wording of the sign-in pages. Edits made in the website editor are stored
// in the database and win over these values.

export const account = {
  login: {
    title: 'Welcome back',
    lead: 'Access your consultations, inquiries and bookings.',
    email: { label: 'Email address', placeholder: 'you@company.com' },
    password: { label: 'Password' },
    forgotLabel: 'Forgot password?',
    sendLabel: 'Sign in',
    otherText: 'New partner?',
    otherLabel: 'Create an account',
  },
  register: {
    title: 'Create a client account',
    lead: 'Track consultations and inquiries in one place — free for partners.',
    firstName: { label: 'First name', placeholder: 'Jane' },
    lastName: { label: 'Last name', placeholder: 'Doe' },
    company: { label: 'Company / organisation', placeholder: 'Acme Pharma Ltd' },
    email: { label: 'Email address', placeholder: 'you@company.com' },
    phone: { label: 'Phone', placeholder: '+254 7xx xxx xxx' },
    password: { label: 'Password' },
    confirm: { label: 'Confirm password', placeholder: 'Repeat password' },
    sendLabel: 'Create account',
    otherText: 'Already registered?',
    otherLabel: 'Sign in',
  },
  forgot: {
    title: 'Reset your password',
    lead: 'Enter the email on your Comet Healthcare account.',
    email: { label: 'Email address', placeholder: 'you@company.com' },
    sendLabel: 'Send reset link',
    backLabel: 'Back to sign in',
    done: 'If that email is registered, a reset link is on its way.',
  },
  reset: {
    title: 'Choose a new password',
    password: { label: 'New password' },
    confirm: { label: 'Confirm password', placeholder: 'Repeat password' },
    sendLabel: 'Set new password',
    done: 'Password updated. You can now sign in.',
    signInLabel: 'Go to sign in',
  },
  look: { art: 'plan', art2: 'filling' },
}
