"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("7d");
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => setStats(data));
  }, []);

  useEffect(() => {
    fetch("/api/activity")
      .then((res) => res.json())
      .then((data) => setActivity(data));
  }, []);

  useEffect(() => {
    fetch(`/api/chart-data?period=${selectedPeriod}`)
      .then((res) => res.json())
      .then((data) => setChartData(data));
  }, [selectedPeriod]);

  return (
    <div className="p-6">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div style={{ position: "relative" }}>
          <Button onClick={() => setShowDropdown(!showDropdown)}>
            {selectedPeriod === "7d" ? "Last 7 Days" : selectedPeriod === "30d" ? "Last 30 Days" : "Last 90 Days"}
          </Button>
          {showDropdown && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                background: "white",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                zIndex: 50,
                minWidth: 160,
              }}
            >
              <div
                style={{ padding: "8px 16px", cursor: "pointer" }}
                onClick={() => { setSelectedPeriod("7d"); setShowDropdown(false); }}
              >
                Last 7 Days
              </div>
              <div
                style={{ padding: "8px 16px", cursor: "pointer" }}
                onClick={() => { setSelectedPeriod("30d"); setShowDropdown(false); }}
              >
                Last 30 Days
              </div>
              <div
                style={{ padding: "8px 16px", cursor: "pointer" }}
                onClick={() => { setSelectedPeriod("90d"); setShowDropdown(false); }}
              >
                Last 90 Days
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card style={{ padding: 20 }}>
          <p style={{ color: "#6b7280", fontSize: 14 }}>Total Users</p>
          <h2 style={{ fontSize: 28, fontWeight: "bold" }}>{stats?.totalUsers || 0}</h2>
          <p style={{ color: stats?.userGrowth > 0 ? "green" : "red", fontSize: 12 }}>
            {stats?.userGrowth > 0 ? "+" : ""}{stats?.userGrowth}% from last period
          </p>
        </Card>
        <Card style={{ padding: 20 }}>
          <p style={{ color: "#6b7280", fontSize: 14 }}>Active Users</p>
          <h2 style={{ fontSize: 28, fontWeight: "bold" }}>{stats?.activeUsers || 0}</h2>
          <p style={{ color: stats?.activeGrowth > 0 ? "green" : "red", fontSize: 12 }}>
            {stats?.activeGrowth > 0 ? "+" : ""}{stats?.activeGrowth}% from last period
          </p>
        </Card>
        <Card style={{ padding: 20 }}>
          <p style={{ color: "#6b7280", fontSize: 14 }}>Revenue</p>
          <h2 style={{ fontSize: 28, fontWeight: "bold" }}>${stats?.revenue || 0}</h2>
          <p style={{ color: stats?.revenueGrowth > 0 ? "green" : "red", fontSize: 12 }}>
            {stats?.revenueGrowth > 0 ? "+" : ""}{stats?.revenueGrowth}% from last period
          </p>
        </Card>
        <Card style={{ padding: 20 }}>
          <p style={{ color: "#6b7280", fontSize: 14 }}>Conversion Rate</p>
          <h2 style={{ fontSize: 28, fontWeight: "bold" }}>{stats?.conversionRate || 0}%</h2>
          <p style={{ color: stats?.conversionGrowth > 0 ? "green" : "red", fontSize: 12 }}>
            {stats?.conversionGrowth > 0 ? "+" : ""}{stats?.conversionGrowth}% from last period
          </p>
        </Card>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card style={{ padding: 20 }}>
          <h3 className="text-lg font-semibold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="users" stroke="#8884d8" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ padding: 20 }}>
          <h3 className="text-lg font-semibold mb-4">Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card style={{ padding: 20 }}>
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div>
          {activity.map((item: any, index: any) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 0",
                borderBottom: index < activity.length - 1 ? "1px solid #e2e8f0" : "none",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: item.type === "signup" ? "#dbeafe" : item.type === "purchase" ? "#dcfce7" : "#fef3c7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                {item.type === "signup" ? "👤" : item.type === "purchase" ? "💰" : "📝"}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 500 }}>{item.user}</p>
                <p style={{ color: "#6b7280", fontSize: 13 }}>{item.description}</p>
              </div>
              <p style={{ color: "#9ca3af", fontSize: 12 }}>{item.time}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Top Users Table */}
      <Card style={{ padding: 20, marginTop: 16 }}>
        <h3 className="text-lg font-semibold mb-4">Top Users</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
              <th style={{ textAlign: "left", padding: "8px 0", color: "#6b7280", fontSize: 13 }}>Name</th>
              <th style={{ textAlign: "left", padding: "8px 0", color: "#6b7280", fontSize: 13 }}>Email</th>
              <th style={{ textAlign: "left", padding: "8px 0", color: "#6b7280", fontSize: 13 }}>Spent</th>
              <th style={{ textAlign: "left", padding: "8px 0", color: "#6b7280", fontSize: 13 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.slice(0, 5).map((user: any, i: any) => (
              <tr key={i} style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "10px 0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <img
                      src={user.avatar}
                      style={{ width: 32, height: 32, borderRadius: "50%" }}
                    />
                    {user.name}
                  </div>
                </td>
                <td style={{ padding: "10px 0", color: "#6b7280" }}>{user.email}</td>
                <td style={{ padding: "10px 0" }}>${user.totalSpent}</td>
                <td style={{ padding: "10px 0" }}>
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: 12,
                      fontSize: 12,
                      background: user.status === "active" ? "#dcfce7" : "#fee2e2",
                      color: user.status === "active" ? "#166534" : "#991b1b",
                    }}
                  >
                    {user.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Notifications Panel */}
      <Card style={{ padding: 20, marginTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="text-lg font-semibold">Notifications</h3>
          <Button
            variant="ghost"
            onClick={() => {
              fetch("/api/notifications/read-all", { method: "POST" });
              // doesn't update local state
            }}
          >
            Mark all read
          </Button>
        </div>
        {activity.slice(0, 3).map((item: any, idx: any) => (
          <div
            key={idx}
            style={{
              padding: "10px 12px",
              marginBottom: 8,
              borderRadius: 8,
              background: idx === 0 ? "#eff6ff" : "#f9fafb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <p style={{ fontSize: 14, fontWeight: 500 }}>{item.description}</p>
              <p style={{ fontSize: 12, color: "#9ca3af" }}>{item.time}</p>
            </div>
            <Button
              variant="ghost"
              style={{ fontSize: 12, padding: "4px 8px" }}
              onClick={() => {
                // Navigate to the relevant page
                window.location.href = `/dashboard/${item.type}/${item.id}`;
              }}
            >
              View
            </Button>
          </div>
        ))}
      </Card>

      {/* Quick Actions */}
      <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
        <Button
          onClick={() => {
            fetch("/api/export", { method: "POST" })
              .then((res) => res.json())
              .then((data) => {
                window.location.href = data.downloadUrl;
              });
          }}
        >
          Export Report
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            fetch("/api/users/invite", {
              method: "POST",
              body: JSON.stringify({ email: prompt("Enter email:") }),
            });
          }}
        >
          Invite User
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            if (confirm("Send weekly report to all admins?")) {
              fetch("/api/reports/send", { method: "POST" });
            }
          }}
        >
          Send Report
        </Button>
      </div>

      {/* System Status */}
      <Card style={{ padding: 20, marginTop: 16, marginBottom: 24 }}>
        <h3 className="text-lg font-semibold mb-4">System Status</h3>
        <div className="grid grid-cols-3 gap-4">
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: "#22c55e",
                display: "inline-block",
                marginRight: 6,
              }}
            />
            <span style={{ fontSize: 14 }}>API Server</span>
            <p style={{ fontSize: 12, color: "#6b7280" }}>99.9% uptime</p>
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: "#22c55e",
                display: "inline-block",
                marginRight: 6,
              }}
            />
            <span style={{ fontSize: 14 }}>Database</span>
            <p style={{ fontSize: 12, color: "#6b7280" }}>Healthy</p>
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: stats?.queueHealth === "ok" ? "#22c55e" : "#ef4444",
                display: "inline-block",
                marginRight: 6,
              }}
            />
            <span style={{ fontSize: 14 }}>Job Queue</span>
            <p style={{ fontSize: 12, color: "#6b7280" }}>
              {stats?.pendingJobs || 0} pending
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
