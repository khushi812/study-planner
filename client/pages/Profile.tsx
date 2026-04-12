import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import { subscribeToTasks } from "@/lib/demoData";
import type { DemoTask } from "@/lib/demoData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Layout } from "@/components/Layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CheckCircle2, AlertCircle, LogOut, Settings, Moon, Bell, Lock, Trash2, History } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.displayName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Notification settings
  const [notifications, setNotifications] = useState({
    taskReminders: true,
    weeklyReport: true,
    dueSoonAlerts: true,
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profilePublic: false,
    showStats: true,
  });

  // Activity history
  const [activityHistory, setActivityHistory] = useState<Array<{
    id: string;
    action: string;
    timestamp: string;
  }>>([]);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToTasks(user.uid, (tasks: DemoTask[]) => {
      setStats({
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === "completed").length,
        pendingTasks: tasks.filter((t) => t.status === "pending").length,
      });

      // Generate activity history from tasks
      const history = tasks
        .sort((a, b) => {
          const aTime = new Date(b.updatedAt).getTime();
          const bTime = new Date(a.updatedAt).getTime();
          return aTime - bTime;
        })
        .slice(0, 10)
        .map((task) => {
          const timestamp = new Date(task.updatedAt);
          return {
            id: task.id,
            action: `${task.status === "completed" ? "✓ Completed" : "+ Created"} task: ${task.title}`,
            timestamp: timestamp.toLocaleDateString() + " " + timestamp.toLocaleTimeString(),
          };
        });

      if (history.length === 0 && tasks.length > 0) {
        // Fallback: create activity from task creation time
        const fallbackHistory = tasks
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 10)
          .map((task) => {
            const timestamp = new Date(task.createdAt);
            return {
              id: task.id,
              action: `+ Created task: ${task.title}`,
              timestamp: timestamp.toLocaleDateString() + " " + timestamp.toLocaleTimeString(),
            };
          });
        setActivityHistory(fallbackHistory);
      } else {
        setActivityHistory(history);
      }
    });

    return unsubscribe;
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      // Save settings to localStorage
      localStorage.setItem("userNotifications", JSON.stringify(notifications));
      localStorage.setItem("userPrivacy", JSON.stringify(privacy));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      // In a real app, this would delete the user account and data
      // For now, we'll just log out
      localStorage.clear();
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Error deleting account:", error);
    }
  };

  const handleNotificationChange = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handlePrivacyChange = (key: keyof typeof privacy) => {
    setPrivacy((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile & Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account and preferences</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-blue-600 font-medium">Total Tasks</p>
                <p className="text-4xl font-bold text-blue-900 mt-2">
                  {stats.totalTasks}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-green-600 font-medium">Completed</p>
                <p className="text-4xl font-bold text-green-900 mt-2">
                  {stats.completedTasks}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-orange-600 font-medium">Pending</p>
                <p className="text-4xl font-bold text-orange-900 mt-2">
                  {stats.pendingTasks}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Settings */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Account Settings
            </CardTitle>
            <CardDescription>Update your account information</CardDescription>
          </CardHeader>
          <CardContent>
            {success && (
              <Alert className="mb-6 border-green-200 bg-green-50">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  Profile updated successfully!
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11"
                  disabled
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Email cannot be changed from this page
                </p>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium"
              >
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Account Type</p>
                <p className="font-semibold text-gray-900 mt-1">Student</p>
              </div>
              <div>
                <p className="text-gray-600">Member Since</p>
                <p className="font-semibold text-gray-900 mt-1">
                  {user?.metadata?.creationTime
                    ? new Date(user.metadata.creationTime).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Theme Preferences */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="w-5 h-5" />
              Theme Preferences
            </CardTitle>
            <CardDescription>Customize your app appearance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Dark Mode</p>
                <p className="text-sm text-gray-600">Currently using {theme} mode</p>
              </div>
              <Button
                onClick={toggleTheme}
                variant="outline"
                className="gap-2"
              >
                {theme === "light" ? "Enable Dark" : "Enable Light"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>Control how you receive updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Task Reminders</p>
                  <p className="text-sm text-gray-600">Get reminders for upcoming tasks</p>
                </div>
                <Checkbox
                  checked={notifications.taskReminders}
                  onCheckedChange={() => handleNotificationChange("taskReminders")}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Weekly Report</p>
                  <p className="text-sm text-gray-600">Receive a weekly summary of your progress</p>
                </div>
                <Checkbox
                  checked={notifications.weeklyReport}
                  onCheckedChange={() => handleNotificationChange("weeklyReport")}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Due Soon Alerts</p>
                  <p className="text-sm text-gray-600">Alert when tasks are due soon</p>
                </div>
                <Checkbox
                  checked={notifications.dueSoonAlerts}
                  onCheckedChange={() => handleNotificationChange("dueSoonAlerts")}
                />
              </div>
            </div>
            <Button
              onClick={handleSaveProfile}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Save Notification Settings
            </Button>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Privacy Settings
            </CardTitle>
            <CardDescription>Manage your privacy preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Public Profile</p>
                  <p className="text-sm text-gray-600">Make your profile visible to others</p>
                </div>
                <Checkbox
                  checked={privacy.profilePublic}
                  onCheckedChange={() => handlePrivacyChange("profilePublic")}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Show Statistics</p>
                  <p className="text-sm text-gray-600">Allow others to see your task completion stats</p>
                </div>
                <Checkbox
                  checked={privacy.showStats}
                  onCheckedChange={() => handlePrivacyChange("showStats")}
                />
              </div>
            </div>
            <Button
              onClick={handleSaveProfile}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Save Privacy Settings
            </Button>
          </CardContent>
        </Card>

        {/* Activity History */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Activity History
            </CardTitle>
            <CardDescription>Your recent activities</CardDescription>
          </CardHeader>
          <CardContent>
            {activityHistory.length > 0 ? (
              <div className="space-y-3">
                {activityHistory.map((activity, index) => (
                  <div
                    key={`${activity.id}-${index}`}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                  >
                    <p className="text-sm font-medium text-gray-900">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-500">No recent activities yet</p>
                <p className="text-xs text-gray-400 mt-2">Activities will appear here as you create and complete tasks</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Help & Support */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
            <CardDescription>We're here to support you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700">
              StudyPlanner is designed to help you manage your academic tasks efficiently.
              If you need any assistance, our support team is ready to help.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline">View FAQ</Button>
              <Button variant="outline">Contact Support</Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-orange-50">
          <CardHeader>
            <CardTitle className="text-red-600">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Button
                onClick={handleLogout}
                variant="destructive"
                className="w-full gap-2 h-11"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
              <Button
                onClick={() => setShowDeleteDialog(true)}
                className="w-full gap-2 h-11 bg-red-700 hover:bg-red-800"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account Permanently
              </Button>
            </div>
            <Alert className="border-red-300 bg-red-100/50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-700">
                Account deletion is permanent and cannot be undone. All your data will be lost.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      {/* Delete Account Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your account and all associated data, including all your tasks and settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Account
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
