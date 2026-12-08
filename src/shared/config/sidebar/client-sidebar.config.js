import {
  LayoutDashboard,
  LayoutGrid,
  Wallet,
  History,
  LifeBuoy,
  Settings,
  User,
  ArrowDownToLine,
  ArrowUpFromLine,
  CreditCard,
  BarChart3,
  Copy,
  Trophy,
  Share2,
  BookOpen,
  ShieldCheck,
  UploadCloud,
  Clock3,
  Inbox,
  MessageCircle,
  Bell,
  Monitor,
  Activity,
  Banknote,
  Landmark,
  Megaphone,
  UserCog,
} from 'lucide-react';

// Grouped by what a client is doing: see the account, trade, move money, manage themselves, get help
export const clientNavigationSections = [
  { id: 'main',    label: 'Overview' },
  { id: 'trading', label: 'Trading' },
  { id: 'funds',   label: 'Funds' },
  { id: 'account', label: 'Account' },
  { id: 'help',    label: 'Help' },
];

export const clientNavigation = [
  /* ── OVERVIEW ── */
  {
    id: 'client-dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/client',
    navSection: 'main',
  },

  /* ── TRADING ── */
  {
    id: 'client-trading',
    label: 'My Trading',
    icon: Activity,
    path: '/client/trading',
    navSection: 'trading',
    subItems: [
      { id: 'client-trading-accounts',  label: 'Accounts',        path: '/client/trading',               icon: LayoutGrid },
      { id: 'client-trading-positions', label: 'Open Positions',  path: '/client/trading/positions',     icon: Activity },
      { id: 'client-trading-pending',   label: 'Pending Orders',  path: '/client/trading/pending',       icon: Clock3 },
      { id: 'client-trading-orders',    label: 'Order History',   path: '/client/trading/orders',        icon: History },
      { id: 'client-trading-history',   label: 'Trade History',   path: '/client/trading/history',       icon: BarChart3 },
    ],
  },
  {
    id: 'client-mt5-accounts',
    label: 'MT5 Accounts',
    icon: Monitor,
    path: '/client/accounts',
    navSection: 'trading',
  },
  {
    id: 'client-copy-trading',
    label: 'Copy Trading',
    icon: Copy,
    path: '/client/copy-trading',
    navSection: 'trading',
    hidden: true,
  },
  {
    id: 'client-prop-trading',
    label: 'Prop Challenge',
    icon: Trophy,
    path: '/client/prop-trading',
    navSection: 'trading',
    hidden: true,
  },

  /* ── FUNDS ── */
  {
    id: 'client-wallet-overview',
    label: 'Wallets',
    icon: Wallet,
    path: '/client/finance/wallets',
    navSection: 'funds',
  },
  {
    id: 'client-deposit',
    label: 'Deposit',
    icon: ArrowDownToLine,
    path: '/client/finance/deposit',
    navSection: 'funds',
  },
  {
    id: 'client-withdraw',
    label: 'Withdraw',
    icon: ArrowUpFromLine,
    path: '/client/finance/withdraw',
    navSection: 'funds',
  },
  {
    id: 'client-transactions',
    label: 'Transactions',
    icon: Banknote,
    path: '/client/finance/transactions',
    navSection: 'funds',
  },
  {
    id: 'client-payment-methods',
    label: 'Bank Accounts',
    icon: Landmark,
    path: '/client/finance/payment-methods',
    navSection: 'funds',
  },

  /* ── ACCOUNT ── */
  {
    id: 'client-kyc',
    label: 'Verify Identity',
    icon: ShieldCheck,
    path: '/client/kyc',
    navSection: 'account',
    subItems: [
      { id: 'client-kyc-upload',   label: 'Upload ID',       path: '/client/kyc/upload',  icon: UploadCloud },
      { id: 'client-kyc-status',   label: 'Status',          path: '/client/kyc/status',  icon: Clock3 },
    ],
  },
  {
    id: 'client-settings',
    label: 'Profile & Preferences',
    icon: UserCog,
    path: '/client/account/profile',
    navSection: 'account',
  },

  /* ── PARTNERSHIP (not live yet) ── */
  {
    id: 'client-ib',
    label: 'IB Affiliate',
    icon: Share2,
    path: '/client/ib-system',
    navSection: 'account',
    hidden: true,
  },

  /* ── HELP ── */
  {
    id: 'client-support',
    label: 'Support',
    icon: LifeBuoy,
    path: '/client/support/tickets',
    navSection: 'help',
    subItems: [
      { id: 'client-support-tickets',       label: 'My Tickets',     path: '/client/support/tickets',       icon: Inbox },
      { id: 'client-support-kb',            label: 'Help Center',    path: '/client/support/kb',            icon: BookOpen },
      { id: 'client-support-announcements', label: 'Announcements',  path: '/client/support/announcements', icon: Megaphone },
    ],
  },
];
