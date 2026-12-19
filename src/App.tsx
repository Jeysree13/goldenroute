import { AppShell } from './components/AppShell';
import { useApp } from './context/AppContext';
import { AuthScreen } from './screens/AuthScreen';
import { ConfirmationScreen } from './screens/ConfirmationScreen';
import { FirstAidScreen } from './screens/FirstAidScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { HospitalHomeScreen } from './screens/HospitalHomeScreen';
import { HospitalResultScreen } from './screens/HospitalResultScreen';
import { LanguageSelectScreen } from './screens/LanguageSelectScreen';
import { LocationPhotoScreen } from './screens/LocationPhotoScreen';
import { QuestionsScreen } from './screens/QuestionsScreen';
import { ReportSummaryScreen } from './screens/ReportSummaryScreen';
import { ResponderHomeScreen } from './screens/ResponderHomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';

export default function App() {
  const { screen } = useApp();

  const hideBottomNav =
    screen === 'language_select' ||
    screen === 'questions' ||
    screen === 'first_aid' ||
    screen === 'location_photo' ||
    screen === 'report_summary' ||
    screen === 'auth';

  const renderScreen = () => {
    switch (screen) {
      case 'language_select':
        return <LanguageSelectScreen />;
      case 'home':
        return <HomeScreen />;
      case 'questions':
        return <QuestionsScreen />;
      case 'first_aid':
        return <FirstAidScreen />;
      case 'location_photo':
        return <LocationPhotoScreen />;
      case 'report_summary':
        return <ReportSummaryScreen />;
      case 'hospital_result':
        return <HospitalResultScreen />;
      case 'confirmation':
        return <ConfirmationScreen />;
      case 'history':
        return <HistoryScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'auth':
        return <AuthScreen />;
      case 'responder_home':
      case 'responder_detail':
        return <ResponderHomeScreen />;
      case 'hospital_home':
        return <HospitalHomeScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return <AppShell hideBottomNav={hideBottomNav}>{renderScreen()}</AppShell>;
}
