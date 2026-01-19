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
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useAuth } from "@/contexts/AuthContext";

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
              headerTitle: "Copay Payments",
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
        </>
      )}
    </Stack.Navigator>
  );
}
