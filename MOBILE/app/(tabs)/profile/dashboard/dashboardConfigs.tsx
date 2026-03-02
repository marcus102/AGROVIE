// dashboardConfigs.ts
import { router } from 'expo-router';
import {
  Users,
  Briefcase,
  Star,
  Clock,
  TrendingUp,
  CheckCircle2,
  DollarSign,
  Target,
  Heart,
  Wrench,
  Settings,
} from 'lucide-react-native';
import { Mission } from '@/types/mission';
import { DashboardConfig } from './baseDashboard';

export const workerDashboardConfig: DashboardConfig = {
  title: 'Dashboard Ouvrier',
  subtitle: 'Suivez votre activité professionnelle',
  headerIcon: Users,
  getStats: (missions: Mission[], userAverageRating: number | null) => {
    const completedMissions = missions.filter(
      (mission) => mission.status === 'completed'
    ).length;

    const ratingDisplay =
      typeof userAverageRating === 'number' && !isNaN(userAverageRating)
        ? userAverageRating.toFixed(1)
        : 'N/A';

    return [
      {
        title: 'Note',
        value: ratingDisplay,
        icon: Star,
        color: '#f59e0b',
      },
      {
        title: 'Missions',
        value: missions.length,
        icon: Briefcase,
        color: '#3b82f6',
      },
      {
        title: 'Heures travaillées',
        value: completedMissions * 8,
        icon: Clock,
        color: '#ef4444',
      },
      {
        title: 'Revenu',
        value: `${(completedMissions * 2500).toLocaleString()} FCFA`,
        icon: TrendingUp,
        color: '#06b6d4',
      },
    ];
  },
  filterOptions: [
    'All',
    'in_review',
    'accepted',
    'online',
    'rejected',
    'completed',
    'removed',
  ],
  emptyStateConfig: {
    text: 'Aucune mission trouvée',
    subtext: 'Commencez à postuler pour des missions',
    buttonText: 'Explorer les opportunités',
    buttonAction: () => router.push('/'),
  },
};

export const entrepreneurDashboardConfig: DashboardConfig = {
  title: 'Tableau de bord Entrepreneur',
  subtitle: 'Gérez vos missions et recrutements',
  headerIcon: Target,
  getStats: (missions: Mission[], userAverageRating: number | null) => {
    const totalMissions = missions.length;
    const activeMissions = missions.filter((mission) =>
      ['accepted', 'online', 'in_review'].includes(mission.status)
    ).length;

    const completedMissions = missions.filter(
      (mission) => mission.status === 'completed'
    ).length;

    const totalApplications = missions.reduce(
      (sum, mission) => sum + (mission.applicants?.length || 0),
      0
    );

    const matchRate =
      totalMissions > 0
        ? Math.round(
            (missions.filter((m) => (m.applicants?.length || 0) > 0).length /
              totalMissions) *
              100
          )
        : 0;

    const totalEarnings = completedMissions * 5000;

    const ratingDisplay =
      userAverageRating !== null && userAverageRating !== undefined
        ? userAverageRating.toFixed(1)
        : 'N/A';

    return [
      {
        title: 'Missions actives',
        value: activeMissions,
        icon: Briefcase,
        color: '#3b82f6',
      },
      {
        title: 'Candidatures',
        value: totalApplications,
        icon: Users,
        color: '#10b981',
      },
      {
        title: 'Taux de match',
        value: `${matchRate}%`,
        icon: Heart,
        color: '#f59e0b',
      },
      {
        title: 'Missions terminées',
        value: completedMissions,
        icon: CheckCircle2,
        color: '#8b5cf6',
      },
      {
        title: 'Note',
        value: ratingDisplay,
        icon: Star,
        color: '#ef4444',
      },
      {
        title: 'Recrutements',
        value: completedMissions,
        icon: TrendingUp,
        color: '#ef4444',
      },
      {
        title: 'Revenu généré',
        value: `${totalEarnings.toLocaleString()} FCFA`,
        icon: DollarSign,
        color: '#06b6d4',
      },
    ];
  },
  filterOptions: [
    'All',
    'draft',
    'in_review',
    'accepted',
    'online',
    'rejected',
    'completed',
    'removed',
  ],
  emptyStateConfig: {
    text: 'Aucune mission trouvée',
    subtext: 'Créez votre première mission pour commencer',
    buttonText: 'Créer une mission',
    buttonAction: () => router.push('/new'),
  },
};

export const advisorDashboardConfig: DashboardConfig = {
  title: 'Tableau de bord Conseiller Agricole',
  subtitle: 'Suivez vos projets et performances',
  headerIcon: Settings,
  getStats: (missions: Mission[], userAverageRating: number | null) => {
    const completedMissions = missions.filter(
      (mission) => mission.status === 'completed'
    ).length;

    const activeMissions = missions.filter((mission) =>
      ['accepted', 'online', 'in_review'].includes(mission.status)
    ).length;

    const totalEarnings = completedMissions * 5000;

    const ratingDisplay =
      userAverageRating !== null && userAverageRating !== undefined
        ? userAverageRating.toFixed(1)
        : 'N/A';

    return [
      {
        title: 'Projets actifs',
        value: activeMissions,
        icon: Wrench,
        color: '#3b82f6',
      },
      {
        title: 'Projets terminés',
        value: completedMissions,
        icon: CheckCircle2,
        color: '#10b981',
      },
      {
        title: 'Note moyenne',
        value: ratingDisplay,
        icon: Star,
        color: '#f59e0b',
      },
      {
        title: 'Revenu total',
        value: `${totalEarnings.toLocaleString()} FCFA`,
        icon: TrendingUp,
        color: '#8b5cf6',
      },
      {
        title: 'Heures travaillées',
        value: completedMissions * 8,
        icon: Clock,
        color: '#ef4444',
      },
      {
        title: 'Taux de réussite',
        value: `${
          missions.length
            ? Math.round((completedMissions / missions.length) * 100)
            : 0
        }%`,
        icon: Briefcase,
        color: '#06b6d4',
      },
    ];
  },
  filterOptions: [
    'All',
    'in_review',
    'accepted',
    'online',
    'rejected',
    'completed',
    'removed',
  ],
  emptyStateConfig: {
    text: 'Aucune mission trouvée',
    subtext: 'Explorez les opportunités disponibles',
    buttonText: 'Explorer les missions',
    buttonAction: () => router.push('../../index'),
  },
};