import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToTasks } from "@/lib/demoData";
import type { DemoTask } from "@/lib/demoData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/Layout";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from "date-fns";

export default function CalendarPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DemoTask[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToTasks(user.uid, (allTasks) => {
      setTasks(allTasks);
    });

    return unsubscribe;
  }, [user]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getPaddingDays = () => {
    const firstDay = monthStart.getDay();
    return Array(firstDay).fill(null);
  };

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) =>
      isSameDay(task.dueDate, date)
    );
  };

  const paddingDays = getPaddingDays();

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendar View</h1>
          <p className="text-gray-600 mt-2">View your tasks organized by date</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardContent className="pt-6">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentDate(
                        new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
                      )
                    }
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {format(currentDate, "MMMM yyyy")}
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentDate(
                        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
                      )
                    }
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-2 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div
                      key={day}
                      className="text-center font-semibold text-gray-600 py-2"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2">
                  {paddingDays.map((_, i) => (
                    <div key={`padding-${i}`} className="aspect-square" />
                  ))}

                  {daysInMonth.map((date) => {
                    const dayTasks = getTasksForDate(date);
                    const isSelected =
                      selectedDate && isSameDay(date, selectedDate);

                    return (
                      <button
                        key={date.toString()}
                        onClick={() => setSelectedDate(date)}
                        className={`aspect-square p-2 rounded-lg border-2 transition-colors ${
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        } ${isSameMonth(date, currentDate) ? "" : "opacity-30"}`}
                      >
                        <div className="text-sm font-semibold text-gray-900 mb-1">
                          {date.getDate()}
                        </div>
                        {dayTasks.length > 0 && (
                          <div className="flex flex-wrap gap-0.5">
                            {dayTasks.slice(0, 2).map((task) => (
                              <div
                                key={task.id}
                                className={`w-2 h-2 rounded-full ${
                                  task.status === "completed"
                                    ? "bg-green-500"
                                    : "bg-blue-500"
                                }`}
                              />
                            ))}
                            {dayTasks.length > 2 && (
                              <div className="text-xs text-gray-500">
                                +{dayTasks.length - 2}
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-6 pt-6 border-t flex gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm text-gray-600">Pending</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm text-gray-600">Completed</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Date Tasks */}
          <div>
            <Card className="border-0 shadow-lg sticky top-24">
              <CardContent className="pt-6">
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    {selectedDate
                      ? format(selectedDate, "EEEE, MMMM d, yyyy")
                      : "Select a date"}
                  </h3>
                </div>

                {selectedDate && getTasksForDate(selectedDate).length > 0 ? (
                  <div className="space-y-3">
                    {getTasksForDate(selectedDate).map((task) => (
                      <Link key={task.id} to={`/tasks/${task.id}`}>
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
                          <p className="font-semibold text-sm text-gray-900 line-clamp-2">
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-1">
                            <Badge className="text-xs bg-purple-100 text-purple-800 border-0">
                              {task.category}
                            </Badge>
                            <Badge
                              className={`text-xs border-0 ${
                                task.priority === "high"
                                  ? "bg-red-100 text-red-800"
                                  : task.priority === "medium"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {task.priority === "high" ? "High" : task.priority === "medium" ? "Medium" : "Low"}
                            </Badge>
                            <Badge
                              className={`text-xs border-0 ${
                                task.status === "completed"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {task.status === "completed" ? "Completed" : "Pending"}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : selectedDate ? (
                  <p className="text-gray-500 text-center py-8">
                    No tasks for this date
                  </p>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Select a date to view tasks
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
