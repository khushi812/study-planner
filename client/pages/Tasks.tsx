import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToTasks, updateTask } from "@/lib/demoData";
import type { DemoTask } from "@/lib/demoData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Layout } from "@/components/Layout";
import { Plus, Trash2, Edit2, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DemoTask[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToTasks(user.uid, (allTasks) => {
      const sorted = allTasks.sort(
        (a, b) => a.dueDate.getTime() - b.dueDate.getTime()
      );
      setTasks(sorted);
    });

    return unsubscribe;
  }, [user]);

  const handleToggleComplete = async (task: DemoTask) => {
    try {
      updateTask(task.id, {
        status: task.status === "pending" ? "completed" : "pending",
      });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return task.status === "pending";
    if (filter === "completed") return task.status === "completed";
    return true;
  });

  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">All Tasks</h1>
            <p className="text-gray-600 mt-2">Manage all your academic tasks in one place</p>
          </div>
          <Link to="/tasks/new">
            <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white gap-2">
              <Plus className="w-4 h-4" />
              Add Task
            </Button>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-3">
          <Button
            onClick={() => setFilter("all")}
            variant={filter === "all" ? "default" : "outline"}
            className={
              filter === "all"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                : ""
            }
          >
            All ({tasks.length})
          </Button>
          <Button
            onClick={() => setFilter("pending")}
            variant={filter === "pending" ? "default" : "outline"}
            className={
              filter === "pending"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                : ""
            }
          >
            Pending ({pendingCount})
          </Button>
          <Button
            onClick={() => setFilter("completed")}
            variant={filter === "completed" ? "default" : "outline"}
            className={
              filter === "completed"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                : ""
            }
          >
            Completed ({completedCount})
          </Button>
        </div>

        {/* Tasks List */}
        {filteredTasks.length > 0 ? (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <Card
                key={task.id}
                className={`border-0 shadow-md hover:shadow-lg transition-shadow ${
                  task.status === "completed"
                    ? "bg-gradient-to-r from-gray-50 to-gray-100"
                    : ""
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex gap-4 items-start">
                    <Checkbox
                      checked={task.status === "completed"}
                      onCheckedChange={() => handleToggleComplete(task)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Link to={`/tasks/${task.id}`}>
                        <h3
                          className={`font-semibold text-lg hover:text-blue-600 transition-colors ${
                            task.status === "completed"
                              ? "line-through text-gray-500"
                              : "text-gray-900"
                          }`}
                        >
                          {task.title}
                        </h3>
                      </Link>
                      {task.description && (
                        <p
                          className={`text-sm mt-1 line-clamp-2 ${
                            task.status === "completed"
                              ? "text-gray-400"
                              : "text-gray-600"
                          }`}
                          title={task.description}
                        >
                          {task.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2 items-center">
                        <Badge
                          variant="outline"
                          className={`flex items-center gap-1 ${
                            task.status === "completed"
                              ? "bg-gray-200 text-gray-700 border-gray-300"
                              : "bg-blue-50 text-blue-700 border-blue-300"
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {formatDistanceToNow(task.dueDate, {
                            addSuffix: true,
                          })}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="bg-purple-50 text-purple-700 border-purple-300"
                        >
                          {task.category}
                        </Badge>
                        <Badge
                          className={`border-0 ${
                            task.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : task.priority === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {task.priority === "high"
                            ? "High Priority"
                            : task.priority === "medium"
                            ? "Medium Priority"
                            : "Low Priority"}
                        </Badge>
                        {task.status === "completed" && (
                          <Badge className="bg-green-100 text-green-800 border-0">
                            Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Link to={`/tasks/${task.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                        >
                          <Edit2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                      </Link>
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
                {filter === "all"
                  ? "No tasks yet. Create one to get started!"
                  : `No ${filter} tasks.`}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
