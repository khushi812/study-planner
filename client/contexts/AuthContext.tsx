import React, { createContext, useContext, useEffect, useState } from "react";

// Demo user type
interface DemoUser {
  uid: string;
  email: string;
  displayName: string;
  metadata: {
    creationTime: string;
  };
}

interface AuthContextType {
  user: DemoUser | null;
  loading: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo mode using localStorage
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem("demoUser");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error parsing saved user:", e);
      }
    }
    setLoading(false);
  }, []);

  const signup = async (email: string, password: string, name: string) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Check if user already exists
    const existingUsers = JSON.parse(
      localStorage.getItem("demoUsers") || "[]"
    );
    if (existingUsers.some((u: any) => u.email === email)) {
      throw new Error("Email already in use");
    }

    const newUser: DemoUser = {
      uid: `user_${Date.now()}`,
      email,
      displayName: name,
      metadata: {
        creationTime: new Date().toISOString(),
      },
    };

    // Save user to localStorage
    existingUsers.push({ email, password, uid: newUser.uid });
    localStorage.setItem("demoUsers", JSON.stringify(existingUsers));
    localStorage.setItem("demoUser", JSON.stringify(newUser));

    setUser(newUser);
  };

  const login = async (email: string, password: string) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const existingUsers = JSON.parse(
      localStorage.getItem("demoUsers") || "[]"
    );
    const foundUser = existingUsers.find(
      (u: any) => u.email === email && u.password === password
    );

    if (!foundUser) {
      throw new Error("Invalid email or password");
    }

    const user: DemoUser = {
      uid: foundUser.uid,
      email,
      displayName: email.split("@")[0],
      metadata: {
        creationTime: new Date().toISOString(),
      },
    };

    localStorage.setItem("demoUser", JSON.stringify(user));
    setUser(user);
  };

  const logout = async () => {
    localStorage.removeItem("demoUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
