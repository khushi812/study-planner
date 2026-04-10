import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToTasks, updateTask } from "@/lib/demoData";
import type { DemoTask } from "@/lib/demoData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Layout } from "@/components/Layout";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CheckCircle2, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

export default function Completed() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DemoTask[]>([]);
  const [stats, setStats] = useState({ week: 0, month: 0, total: 0 });

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToTasks(user.uid, (allTasks) => {
      const completed = allTasks
        .filter((task) => task.status === "completed")
        .sort((a, b) => b.dueDate.getTime() - a.dueDate.getTime());

      setTasks(completed);

      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const weekCount = completed.filter((t) => t.dueDate >= weekAgo).length;
      const monthCount = completed.filter((t) => t.dueDate >= monthAgo).length;

      setStats({ week: weekCount, month: monthCount, total: completed.length });
    });

    return unsubscribe;
  }, [user]);

  const handleToggleIncomplete = async (task: DemoTask) => {
    try {
      updateTask(task.id, {
        status: "pending",
      });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const chartData = [
    { name: "This Week", value: stats.week },
    { name: "This Month", value: stats.month },
    { name: "Total", value: stats.total },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Completed Tasks</h1>
          <p className="text-gray-600 mt-2">Track your academic progress and achievements</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-green-600 font-medium">This Week</p>
                <p className="text-4xl font-bold text-green-900 mt-2">{stats.week}</p>
                <p className="text-xs text-green-600 mt-1">tasks completed</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-cyan-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-blue-600 font-medium">This Month</p>
                <p className="text-4xl font-bold text-blue-900 mt-2">{stats.month}</p>
                <p className="text-xs text-blue-600 mt-1">tasks completed</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-50 to-violet-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-purple-600 font-medium">Total</p>
                <p className="text-4xl font-bold text-purple-900 mt-2">{stats.total}</p>
                <p className="text-xs text-purple-600 mt-1">all-time completed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        {stats.total > 0 && (
          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Completion Stats</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#f3f4f6",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Completed Tasks List */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Achievements</h2>
          {tasks.length > 0 ? (
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card key={task.id} className="border-0 shadow-md bg-gradient-to-r from-green-50 to-emerald-50">
                  <CardContent className="pt-6">
                    <div className="flex gap-4 items-start">
                      <Checkbox
                        checked={true}
                        onCheckedChange={() => handleToggleIncomplete(task)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg line-through text-gray-500">
                          {task.title}
                        </h3>
                        <p className="text-sm mt-1 text-gray-500">{task.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2 items-center">
                          <Badge className="flex items-center gap-1 bg-green-100 text-green-800 border-0">
                            <CheckCircle2 className="w-3 h-3" />
                            Completed
                          </Badge>
                          <Badge
                            variant="outline"
                            className="flex items-center gap-1 bg-gray-50 text-gray-700 border-gray-300"
                          >
                            <Calendar className="w-3 h-3" />
                            {formatDistanceToNow(task.dueDate, {
                              addSuffix: true,
                            })}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6">
                <p className="text-gray-500 text-center py-12">
                  No completed tasks yet. Start marking tasks as complete to see them here!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
