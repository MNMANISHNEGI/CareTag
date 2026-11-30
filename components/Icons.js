const Icon = ({ children, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    width="1.25em"
    height="1.25em"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

export const Paw = () => (
  <Icon fill="currentColor" stroke="none">
    <ellipse cx="5" cy="10" rx="2.2" ry="2.8" />
    <ellipse cx="9.5" cy="5.5" rx="2.2" ry="2.8" />
    <ellipse cx="14.5" cy="5.5" rx="2.2" ry="2.8" />
    <ellipse cx="19" cy="10" rx="2.2" ry="2.8" />
    <path d="M12 11c-3.2 0-6.3 4-6.3 6.6 0 3.4 3.6 2.4 6.3 2.4s6.3 1 6.3-2.4C18.3 15 15.2 11 12 11z" />
  </Icon>
);

export const Phone = () => (
  <Icon>
    <path d="M22 17v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 17z" />
  </Icon>
);

export const Chat = () => (
  <Icon>
    <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.5A8.5 8.5 0 1 1 21 11.5z" />
  </Icon>
);

export const Pin = () => (
  <Icon>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
);
