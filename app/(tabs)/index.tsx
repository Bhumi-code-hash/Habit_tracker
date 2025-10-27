import { Link } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Surface, Text } from "react-native-paper";
import { useAuth } from "@/lib/auth-context";
import { databases, DATABASEID, HABITSCOLLECTIONID, COMPLETIONSCOLLECTIONID, client } from "@/lib/appwrite";
import { RealTimeResponese } from "@/lib/appwrite";
import { Client, ID, Query } from "react-native-appwrite";
import { useEffect, useState, useRef } from "react";
import { Habit, HabitCompletion } from "@/types/database.type";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Swipeable } from "react-native-gesture-handler";

export default function Index() {
  const { signOut, user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>();
  const [completedHabit, setCompletedHabit] = useState<string[]>();
  const swipeableRef = useRef<{ [key: string]: Swipeable | null }>({});

  useEffect(() => {
    if (user) {
      const habitchannel = 'databases.' + DATABASEID + '.collections.' + HABITSCOLLECTIONID + '.documents';
      const habitSubscription = client.subscribe(
        habitchannel,
        (response: RealTimeResponese) => {
          if (response.events.includes("databases.*.collections.*.documents.*.create")) {
            fetchHabits();
          } else if (response.events.includes("databases.*.collections.*.documents.*.delete")) {
            fetchHabits();
          } else if (response.events.includes("databases.*.collections.*.documents.*.update")) {
            fetchHabits();
          }
        }
      );

      const completionchannel = 'databases.' + DATABASEID + '.collections.' + COMPLETIONSCOLLECTIONID + '.documents';
      const completionSubscription = client.subscribe(
        completionchannel,
        (response: RealTimeResponese) => {
          if (response.events.includes("databases.*.collections.*.documents.*.create")) {
            fetchTodayCompletions();
          }
        }
      );


      fetchHabits();
      fetchTodayCompletions();
      return () => {
        (habitSubscription);
        (completionSubscription);
      }
    }
  }, [user])

  const fetchHabits = async () => {
    // Fetch habits from Appwrite database
    try {
      const response = await databases.listDocuments(
        DATABASEID,
        HABITSCOLLECTIONID,
        [Query.equal("userId", user?.$id ?? "")]
      );
      const habits = response.documents as unknown as Habit[];
      setHabits(habits);
      console.log("User ID:", user?.$id);
    } catch (error) {
      console.log("Error fetching habits:", error);
    }
  }

  const fetchTodayCompletions = async () => {
    // Fetch habits from Appwrite database
    try {
      const Today = new Date();
      Today.setHours(0, 0, 0, 0);
      // console.log("Today's Date:", Today.toISOString());
      const response = await databases.listDocuments(
        DATABASEID,
        COMPLETIONSCOLLECTIONID,
        //[Query.equal("$userId", user?.$id ?? "")]
        [
          Query.equal("userId", user?.$id ?? ""),
          Query.greaterThanEqual("completionDate", Today.toISOString())
        ]
        // Assuming habits are linked to user_id
      );
      //console.log("Fetch Habits Response:", response);
      // const habits = response.documents as unknown as HabitCompletion[];
      // setCompletedHabit(habits);

      const completions = response.documents as unknown as HabitCompletion[]
      setCompletedHabit(completions.map((c) => c.habitId));
      //console.log("Habits:", habits);
      console.log("User ID:", user?.$id);
    } catch (error) {
      console.log("Error fetching Completedhabits:", error);
    }
  }

  const isHabitCompleted = (habitId: string) => completedHabit?.includes(habitId);

  const renderRightActions = (habitId: string) => (
    <View style={styles.swipeActionRight}>
      {isHabitCompleted(habitId) ?
        (
          <Text style={{ color: "#fff" }}> Completed !</Text>
        ) :
        (
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={32}
            color={"#fff"} />
        )
      }

    </View>
  )

  const renderLeftActions = () => (
    <View style={styles.swipeActionLeft}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={32}
        color={"#fff"} />
    </View>
  )

  const handleDeleteHabit = async (habitId: string) => {
    try {
      await databases.deleteDocument(
        DATABASEID,
        HABITSCOLLECTIONID,
        habitId
      );
      // Refresh the habits list after deletion
      fetchHabits();
    } catch (error) {
      console.log("Error deleting habit:", error);
      console.error(error);
    }
  }

  const handleCompleteHabit = async (id: string) => {
    if (!user || completedHabit?.includes(id)) return;
    console.log("Completing habit with ID:", id);
    const current = new Date().toISOString();
    try {
      console.log("-------------", COMPLETIONSCOLLECTIONID)
      await databases.createDocument(
        DATABASEID,
        COMPLETIONSCOLLECTIONID,
        ID.unique(),
        {
          habitId: id,
          userId: user.$id,
          completionDate: current,
          success: true
        }
      );
      const habit = habits?.find(habit => habit.$id === id);
      console.log("Habit to update:-----------------", habit);
      if (!habit) return;

      await databases.updateDocument(
        DATABASEID,
        HABITSCOLLECTIONID,
        id,
        {
          streakCount: habit.streakCount + 1,
          last_completed: current,

        }
      )
      console.log("Habit marked as complete:", id);
    } catch (error) {
      console.error("Error completing habit:", error);
    }
  }

  return (

    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title} variant="headlineSmall"> Today's habits</Text>
        <Button mode="text" onPress={signOut} icon={"logout"}> Sign out</Button>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {habits?.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No habits found. Add a habit to get started!</Text>
          </View>
        ) : (
          <View>

            {habits?.map((habit, key) =>
              <Swipeable
                ref={(ref) => { swipeableRef.current[habit.$id] = ref }}
                key={key}
                overshootLeft={false}
                overshootRight={false}
                renderLeftActions={renderLeftActions}
                renderRightActions={() => renderRightActions(habit.$id)}
                onSwipeableOpen={(direction) => {
                  if (direction === "left") {
                    handleDeleteHabit(habit.$id);
                  } else if (direction === "right") {
                    handleCompleteHabit(habit.$id);
                  }
                  swipeableRef.current[habit.$id]?.close();

                }}
              >
                <Surface key={key} style={[
                  styles.card,
                  isHabitCompleted(habit.$id) && styles.completedCard,
                ]}
                  elevation={0}>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}> {habit.habitName}</Text>
                    <Text style={styles.cardDescription}> {habit.description}</Text>
                    <View style={styles.cardFooter}>
                      <View style={styles.streakBadge}>
                        <MaterialCommunityIcons name="fire"
                          size={18}
                          color={"#ff9800"} />
                        <Text style={styles.streakCountText}>  {habit.streakCount} day streak</Text>
                      </View>


                      <View style={styles.frequencyBadge}>
                        <Text style={styles.frequencyText}>{habit.frequency.charAt(0).toUpperCase() + habit.frequency.slice(1)}</Text>
                      </View>

                    </View>

                  </View>
                </Surface>
              </Swipeable>
            )}

          </View>
        )}
      </ScrollView>
    </View>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
    //backgroundColor: 'pink',
    // alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  title: {
    fontWeight: "bold",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    color: "#666666",
  },
  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#f7f2fa",
    //backgroundColor:'red',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    //width:"100%"
  },
  completedCard: {
    opacity: 0.6
  },
  cardContent: {
    padding: 20,

  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    color: "#22223b"
  },
  cardDescription: {
    fontFamily: "15",
    marginBottom: 16,
    color: "#6c6c80"
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakCountText: {
    marginLeft: 6,
    color: "#ff9800",
    fontWeight: "bold",
    fontSize: 14,
  },
  frequencyBadge: {

    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  frequencyText: {
    textTransform: "uppercase",
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 14,
  },
  link: {
    marginTop: 20,
    fontSize: 20,
    color: "blue",
    textAlign: 'center',
    backgroundColor: 'lightgrey',
    padding: 10,
    borderRadius: 5
  },
  swipeActionRight: {
    backgroundColor: "#4caf50",
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16
  },
  swipeActionLeft: {
    justifyContent: "center",
    alignItems: "flex-start",
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16

  }

})