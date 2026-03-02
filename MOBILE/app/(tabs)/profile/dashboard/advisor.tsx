import React from 'react';
import { View } from 'react-native';
import BaseDashboard from './baseDashboard';
import { advisorDashboardConfig } from './dashboardConfigs';

export default function AdvisorDashboard() {
  return (
    <View style={{ flex: 1, marginTop: 40 }}>
      <BaseDashboard config={advisorDashboardConfig} />
    </View>
  );
}
