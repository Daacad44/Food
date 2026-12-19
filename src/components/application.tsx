'use client';
import { LoginPage, Loading } from './shared';
import { HomePage } from './home';
import { OrderEntry } from './order-entry';
import { OrderDetail, OrdersBoard } from './orders-board';
import { AccountPage, UserDetail, UsersPage } from './users';
import {
  StaffShell,
  Dashboard,
  ResourcePage,
  Rider,
  Reports,
  Payments,
  Purchases,
  Delivery,
  SettingsPage,
  SimpleList,
} from './admin';
// Public landing page at /, then the staff application behind /login.
export function Application({ path }: { path: string }) {
  if (path === '/') return <HomePage />;
  if (path === '/login') return <LoginPage />;
  const part = path.split('/').filter(Boolean);
  let content: React.ReactNode;
  if (part[0] === 'rider') content = <Rider section={part[1] || 'assigned'} />;
  else if (part[0] === 'account') content = <AccountPage />;
  else if (part[0] !== 'admin') content = <div className="empty">Boggan lama helin.</div>;
  else if (path === '/admin') content = <Dashboard />;
  else if ((part[1] === 'users' || part[1] === 'staff') && !part[2]) content = <UsersPage />;
  else if (part[1] === 'users') content = <UserDetail id={part[2]} />;
  else if (part[1] === 'orders' && part[2] === 'new') content = <OrderEntry />;
  else if (part[1] === 'orders' && part[2]) content = <OrderDetail id={part[2]} />;
  else if (part[1] === 'orders') content = <OrdersBoard />;
  else if (part[1] === 'reports' || part[1] === 'finance') content = <Reports />;
  else if (part[1] === 'payments') content = <Payments />;
  else if (part[1] === 'purchases') content = <Purchases />;
  else if (part[1] === 'delivery' && !part[2]) content = <Delivery />;
  else if (part[1] === 'delivery' && part[2] === 'zones')
    content = <ResourcePage resource="zones" />;
  else if (
    ['menu', 'categories', 'modifiers', 'inventory', 'suppliers', 'expenses'].includes(part[1])
  )
    content = <ResourcePage resource={part[1]} />;
  else if (['audit', 'audit-logs', 'notifications'].includes(part[1]))
    content = <SimpleList kind={part[1] === 'notifications' ? 'notifications' : 'audit'} />;
  else if (part[1] === 'settings') content = <SettingsPage />;
  else content = <div className="empty">Boggan lama helin.</div>;
  return <StaffShell path={path}>{content ?? <Loading />}</StaffShell>;
}
