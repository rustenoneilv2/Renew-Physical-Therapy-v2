import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import LoginScreen from "@/screens/LoginScreen";
import ExerciseListScreen from "@/screens/ExerciseListScreen";
import ExerciseDetailScreen from "@/screens/ExerciseDetailScreen";
import ThreadDetailScreen from "@/screens/ThreadDetailScreen";
import DocumentsScreen from "@/screens/DocumentsScreen";
import RequestAppointmentScreen from "@/screens/RequestAppointmentScreen";
import PaymentsScreen from "@/screens/PaymentsScreen";
import PlanScreen from "@/screens/PlanScreen";
import PlanItemDetailScreen from "@/screens/PlanItemDetailScreen";
import CreatePlaylistScreen from "@/screens/CreatePlaylistScreen";
import SelectExerciseScreen from "@/screens/SelectExerciseScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import ThemeSettingsScreen from "@/screens/ThemeSettingsScreen";
import PrivacyPolicyScreen from "@/screens/PrivacyPolicyScreen";
import TermsOfServiceScreen from "@/screens/TermsOfServiceScreen";
import HealthAppConnectionScreen from "@/screens/HealthAppConnectionScreen";
import ConsentDisclosuresScreen from "@/screens/ConsentDisclosuresScreen";
import SupportContactScreen from "@/screens/SupportContactScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useAuth } from "@/contexts/AuthContext";

interface PlaylistItem {
  exerciseId: string;
  exerciseTitle: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  notes: string | null;
}

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  ExerciseList: { categoryId: string; categoryName: string };
  ExerciseDetail: { exerciseId: string };
  ThreadDetail: { threadId: string; clinicName: string };
  Documents: undefined;
  RequestAppointment: undefined;
  Payments: undefined;
  Plan: { planId?: string };
  PlanItemDetail: { planId: string; itemId: string };
  CreatePlaylist: { playlistName?: string; items?: PlaylistItem[] };
  SelectExercise: { playlistName?: string; currentItems?: PlaylistItem[] };
  Settings: undefined;
  ThemeSettings: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
  HealthAppConnection: undefined;
  ConsentDisclosures: undefined;
  SupportContact: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {!isAuthenticated ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ExerciseList"
            component={ExerciseListScreen}
            options={({ route }) => ({
              headerTitle: route.params.categoryName,
            })}
          />
          <Stack.Screen
            name="ExerciseDetail"
            component={ExerciseDetailScreen}
            options={{
              headerTitle: "Exercise",
            }}
          />
          <Stack.Screen
            name="ThreadDetail"
            component={ThreadDetailScreen}
            options={({ route }) => ({
              headerTitle: route.params.clinicName,
            })}
          />
          <Stack.Screen
            name="Documents"
            component={DocumentsScreen}
            options={{
              headerTitle: "Documents",
            }}
          />
          <Stack.Screen
            name="RequestAppointment"
            component={RequestAppointmentScreen}
            options={{
              headerTitle: "Request Appointment",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="Payments"
            component={PaymentsScreen}
            options={{
              headerTitle: "Account Balance",
            }}
          />
          <Stack.Screen
            name="Plan"
            component={PlanScreen}
            options={{
              headerTitle: "My Plan",
            }}
          />
          <Stack.Screen
            name="PlanItemDetail"
            component={PlanItemDetailScreen}
            options={{
              headerTitle: "Exercise",
            }}
          />
          <Stack.Screen
            name="CreatePlaylist"
            component={CreatePlaylistScreen}
            options={{
              headerTitle: "Create Playlist",
            }}
          />
          <Stack.Screen
            name="SelectExercise"
            component={SelectExerciseScreen}
            options={{
              headerTitle: "Add Exercise",
            }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              headerTitle: "Settings",
            }}
          />
          <Stack.Screen
            name="ThemeSettings"
            component={ThemeSettingsScreen}
            options={{
              headerTitle: "Theme",
            }}
          />
          <Stack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicyScreen}
            options={{
              headerTitle: "Privacy Policy",
            }}
          />
          <Stack.Screen
            name="TermsOfService"
            component={TermsOfServiceScreen}
            options={{
              headerTitle: "Terms of Service",
            }}
          />
          <Stack.Screen
            name="HealthAppConnection"
            component={HealthAppConnectionScreen}
            options={{
              headerTitle: "Health App",
            }}
          />
          <Stack.Screen
            name="ConsentDisclosures"
            component={ConsentDisclosuresScreen}
            options={{
              headerTitle: "Consent & Disclosures",
            }}
          />
          <Stack.Screen
            name="SupportContact"
            component={SupportContactScreen}
            options={{
              headerTitle: "Contact Clinic",
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
