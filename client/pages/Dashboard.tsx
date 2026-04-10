import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToTasks } from "@/lib/demoData";
import type { DemoTask } from "@/lib/demoData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/Layout";
import { Plus, Calendar, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DemoTask[]>([]);
  const [todayTasks, setTodayTasks] = useState<DemoTask[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<DemoTask[]>([]);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToTasks(user.uid, (allTasks) => {
      // Sort by due date
      const sorted = allTasks.sort(
        (a, b) => a.dueDate.getTime() - b.dueDate.getTime()
      );

      const now = new Date();
      const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );
      const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

      const today = sorted.filter((task) => {
        const dueDate = task.dueDate;
        return (
          dueDate >= startOfToday &&
          dueDate < endOfToday &&
          task.status === "pending"
        );
      });

      const upcoming = sorted.filter((task) => {
        const dueDate = task.dueDate;
        return dueDate >= endOfToday && task.status === "pending";
      });

      const completed = sorted.filter((task) => task.status === "completed")
        .length;

      setTasks(sorted);
      setTodayTasks(today);
      setUpcomingTasks(upcoming);
      setCompletedCount(completed);
    });

    return unsubscribe;
  }, [user]);

  const pendingCount = tasks.filter((t) => t.status === "pending").length;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.displayName || "Student"}!</h1>
            <p className="text-gray-600 mt-2">Here's your academic task overview</p>
          </div>
          <Link to="/tasks/new">
            <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white gap-2">
              <Plus className="w-4 h-4" />
              Add Task
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Today's Tasks</p>
                  <p className="text-3xl font-bold text-blue-900 mt-2">{todayTasks.length}</p>
                </div>
                <Clock className="w-12 h-12 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Upcoming Tasks</p>
                  <p className="text-3xl font-bold text-purple-900 mt-2">{upcomingTasks.length}</p>
                </div>
                <AlertCircle className="w-12 h-12 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Completed</p>
                  <p className="text-3xl font-bold text-green-900 mt-2">{completedCount}</p>
                </div>
                <CheckCircle2 className="w-12 h-12 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Pending</p>
                  <p className="text-3xl font-bold text-orange-900 mt-2">{pendingCount}</p>
                </div>
                <Calendar className="w-12 h-12 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Tasks */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Tasks</h2>
          {todayTasks.length > 0 ? (
            <div className="grid gap-4">
              {todayTasks.map((task) => (
                <Link key={task.id} to={`/tasks/${task.id}`}>
                  <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-lg">{task.title}</h3>
                          <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                          <div className="mt-3 flex gap-2">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                              Today
                            </Badge>
                          </div>
                        </div>
                        <Clock className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6">
                <p className="text-gray-500 text-center py-8">No tasks for today. Great job!</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Upcoming Tasks */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Tasks</h2>
          {upcomingTasks.length > 0 ? (
            <div className="grid gap-4">
              {upcomingTasks.slice(0, 5).map((task) => (
                <Link key={task.id} to={`/tasks/${task.id}`}>
                  <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-lg">{task.title}</h3>
                          <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                          <div className="mt-3 flex gap-2">
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                            {formatDistanceToNow(task.dueDate, { addSuffix: true })}
                          </Badge>
                          </div>
                        </div>
                        <Calendar className="w-5 h-5 text-purple-500 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {upcomingTasks.length > 5 && (
                <Link to="/tasks">
                  <Button variant="outline" className="w-full">
                    View all upcoming tasks ({upcomingTasks.length})
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6">
                <p className="text-gray-500 text-center py-8">No upcoming tasks</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
