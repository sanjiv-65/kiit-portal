import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  FileText,
  BookOpen,
  Video,
  Users,
  HelpCircle,
  Crown,
  ArrowRight,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const Dashboard = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({ notes: 0, pyqs: 0, videos: 0, users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API}/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  const quickLinks = [
    { path: "/notes", label: "Notes", icon: FileText, color: "bg-blue-500", description: "Access study materials" },
    { path: "/pyqs", label: "PYQs", icon: BookOpen, color: "bg-purple-500", description: "Previous year questions" },
    { path: "/videos", label: "Videos", icon: Video, color: "bg-red-500", description: "Video lectures" },
    { path: "/helpdesk", label: "Helpdesk", icon: HelpCircle, color: "bg-[#1FC166]", description: "Get help now", live: true },
  ];

  return (
    <div className="space-y-8 animate-fade-in" data-testid="dashboard">
      {/* Welcome Section */}
      <div className="hero-glow rounded-3xl p-8 bg-gradient-to-br from-[#1FC166]/10 to-transparent border border-[#1FC166]/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-[#1FC166]" />
              <span className="text-sm font-medium text-[#1FC166]">Welcome back</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2">
              Hello, {user?.name?.split(" ")[0]}!
            </h1>
            <p className="text-muted-foreground text-lg">
              Ready to continue your academic journey?
            </p>
          </div>
          
          {!user?.is_premium && (
            <Card className="glass border-yellow-500/30 w-full md:w-auto">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">Upgrade to Premium</h3>
                  <p className="text-sm text-muted-foreground">Unlock all PYQ solutions</p>
                </div>
                <Button className="premium-badge text-white border-0" data-testid="upgrade-premium">
                  Upgrade
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.notes}</p>
                <p className="text-sm text-muted-foreground">Notes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.pyqs}</p>
                <p className="text-sm text-muted-foreground">PYQs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center">
                <Video className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.videos}</p>
                <p className="text-sm text-muted-foreground">Videos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1FC166]/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-[#1FC166]" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.users}</p>
                <p className="text-sm text-muted-foreground">Students</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links Bento Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-[#1FC166]" />
          Quick Access
        </h2>
        <div className="bento-grid">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link 
                key={link.path} 
                to={link.path}
                data-testid={`quick-link-${link.path.slice(1)}`}
                className="bento-item"
              >
                <Card className="h-full card-hover border-2 hover:border-[#1FC166]/50">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className={`w-14 h-14 rounded-2xl ${link.color} flex items-center justify-center mb-4`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{link.label}</h3>
                        {link.live && (
                          <Badge variant="secondary" className="bg-[#1FC166]/10 text-[#1FC166] flex items-center gap-1">
                            <span className="live-indicator w-2 h-2 bg-[#1FC166] rounded-full" />
                            Live
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{link.description}</p>
                    </div>
                    <div className="mt-4 flex items-center text-[#1FC166] font-medium text-sm">
                      Explore <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* More Tools Section */}
      <div>
        <h2 className="text-2xl font-bold mb-6">More Tools</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { path: "/faculty", label: "Faculty", icon: "👨‍🏫" },
            { path: "/class-groups", label: "Class Groups", icon: "💬" },
            { path: "/blogs", label: "Blogs", icon: "✍️" },
            { path: "/section-swap", label: "Section Swap", icon: "🔄" },
            { path: "/placement", label: "Placement", icon: "💼" },
            { path: "/social-links", label: "Social", icon: "🌐" },
          ].map((item) => (
            <Link key={item.path} to={item.path} data-testid={`tool-${item.path.slice(1)}`}>
              <Card className="card-hover text-center p-6">
                <div className="text-3xl mb-2">{item.icon}</div>
                <p className="font-medium text-sm">{item.label}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
