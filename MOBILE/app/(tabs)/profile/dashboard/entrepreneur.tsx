import React from 'react';
import BaseDashboard from './baseDashboard';
import { entrepreneurDashboardConfig } from './dashboardConfigs';

export default function EntrepreneurDashboard() {
  return <BaseDashboard config={entrepreneurDashboardConfig} />;
}
