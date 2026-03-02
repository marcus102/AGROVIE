import React from 'react';
import BaseDashboard from './baseDashboard';
import { workerDashboardConfig } from './dashboardConfigs';

export default function WorkerDashboard() {
  return <BaseDashboard config={workerDashboardConfig} />;
}